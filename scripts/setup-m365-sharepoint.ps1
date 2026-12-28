<#
.SYNOPSIS
  One-shot idempotent M365 SharePoint & Entra ID setup for wonderland.ngo Anti-Fraud Swarm.

.DESCRIPTION
  Runs strictly on your local machine (zero secrets pasted into chat or GitHub Secrets):
    1. Connects to Microsoft Graph (automatically uses DeviceCode on Windows PowerShell 5.1
       to avoid WAM browser callback crashes).
    2. Finds or creates Entra ID App Registration ($AppDisplayName) with least-privilege Sites.Selected.
    3. Grants `write` permission ONLY on the specified isolated SharePoint site ($SharePointHost:$SitePath).
    4. Creates a fresh client secret kept strictly in memory (never printed or saved to disk).
    5. Calls `node scripts/provision-sharepoint-lists.mjs --json` to create Swarm_Metadata,
       Swarm_Task_Templates, and Swarm_Volunteer_Claims + seed the 6 initial Swarm roles.
    6. Pipes all 7 M365_* values directly into `npx wrangler secret put --name $WorkerName`.

.EXAMPLE
  .\scripts\setup-m365-sharepoint.ps1
#>

[CmdletBinding()]
param(
  [string]$TenantDomain = "wonderlandexpert.onmicrosoft.com",
  [string]$SharePointHost = "wonderlandexpert.sharepoint.com",
  [string]$SitePath = "/sites/wonderland-ngo-swarm",
  [string]$AppDisplayName = "wonderland-ngo-swarm-sync",
  [string]$WorkerName = "wonderlandcenter",
  [switch]$UseDeviceCode,
  [switch]$SkipWranglerSecrets
)

$ErrorActionPreference = "Stop"

function Write-Step($msg) {
  Write-Host "`n==> $msg" -ForegroundColor Cyan
}

function Invoke-NativeAllowStderr {
  param([scriptblock]$ScriptBlock)
  $prevEap = $ErrorActionPreference
  $ErrorActionPreference = "Continue"
  try {
    & $ScriptBlock
  } finally {
    $ErrorActionPreference = $prevEap
  }
}

try {
  # 1. Verify required tools & PowerShell modules
  $requiredModules = @(
    "Microsoft.Graph.Authentication",
    "Microsoft.Graph.Applications",
    "Microsoft.Graph.Sites"
  )
  $missingModules = @()
  foreach ($m in $requiredModules) {
    if (-not (Get-Module -ListAvailable -Name $m)) {
      $missingModules += $m
    }
  }
  if ($missingModules.Count -gt 0) {
    Write-Host "Missing Microsoft Graph PowerShell module(s): $($missingModules -join ', ')" -ForegroundColor Yellow
    Write-Host "Install them once by running:" -ForegroundColor Yellow
    Write-Host "  Install-Module $($missingModules -join ', ') -Scope CurrentUser -AllowClobber" -ForegroundColor White
    return
  }

  # Prefer user-local Node 22 if present (prevents picking up legacy system Node v14 on Windows)
  if ($env:LOCALAPPDATA) {
    $localNode22 = Join-Path $env:LOCALAPPDATA "Programs\nodejs22"
    if (Test-Path (Join-Path $localNode22 "node.exe")) {
      $env:PATH = "$localNode22;$env:PATH"
      Write-Host "Using Node.js from: $localNode22" -ForegroundColor DarkGray
    }
  }

  if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    throw "Node.js >= 22 is required on PATH to run scripts/provision-sharepoint-lists.mjs."
  }
  $nodeVersionRaw = (Invoke-NativeAllowStderr { & node -v } | Out-String).Trim()
  if ($nodeVersionRaw -match '^v(\d+)\.') {
    $nodeMajor = [int]$Matches[1]
    if ($nodeMajor -lt 22) {
      throw "Node.js >= 22 is required (detected $nodeVersionRaw). Ensure nodejs22 is installed and on PATH."
    }
    Write-Host "Detected Node.js $nodeVersionRaw" -ForegroundColor DarkGray
  }

  $repoRoot = Split-Path -Parent $PSScriptRoot
  $provisionScript = Join-Path $PSScriptRoot "provision-sharepoint-lists.mjs"
  if (-not (Test-Path $provisionScript)) {
    throw "Cannot find $provisionScript"
  }

  $normalizedSitePath = if ($SitePath.StartsWith("/")) { $SitePath } else { "/$SitePath" }

  # 2. Authenticate once via Microsoft Graph (standard browser OAuth; pass -UseDeviceCode only if needed)
  $scopes = @("Application.ReadWrite.All", "AppRoleAssignment.ReadWrite.All", "Sites.FullControl.All")
  $shouldUseDeviceCode = $UseDeviceCode.IsPresent

  Write-Step "Connecting to Microsoft Graph ($TenantDomain)..."
  if ($shouldUseDeviceCode) {
    Write-Host "Device Code login enabled. Open https://microsoft.com/devicelogin and enter the displayed code." -ForegroundColor Yellow
    Connect-MgGraph -TenantId $TenantDomain -Scopes $scopes -UseDeviceCode -ContextScope Process -NoWelcome
  } else {
    Write-Host "Opening standard Microsoft browser login (complete MFA in your browser)..." -ForegroundColor Yellow
    Connect-MgGraph -TenantId $TenantDomain -Scopes $scopes -ContextScope Process -NoWelcome
  }

  $ctx = Get-MgContext
  $tenantId = $ctx.TenantId
  if (-not $tenantId) {
    throw "Failed to resolve TenantId from Microsoft Graph context."
  }
  Write-Host "Connected. Tenant ID: $tenantId" -ForegroundColor Green

  # 3. Resolve isolated SharePoint site
  Write-Step "Resolving SharePoint site ${SharePointHost}:${normalizedSitePath} ..."
  $site = Get-MgSite -SiteId "${SharePointHost}:${normalizedSitePath}"
  $siteId = $site.Id
  if (-not $siteId) {
    throw "Could not resolve SharePoint site ID for ${SharePointHost}:${normalizedSitePath}"
  }
  Write-Host "Site resolved: $($site.DisplayName) ($siteId)" -ForegroundColor Green

  # 4. Find or create Entra ID App Registration + Service Principal
  Write-Step "Ensuring Entra ID App Registration '$AppDisplayName' ..."
  $escapedName = $AppDisplayName.Replace("'", "''")
  $app = Get-MgApplication -Filter "displayName eq '$escapedName'" | Select-Object -First 1
  if (-not $app) {
    $app = New-MgApplication -DisplayName $AppDisplayName -SignInAudience "AzureADMyOrg"
    Write-Host "Created App Registration: $($app.AppId)" -ForegroundColor Green
  } else {
    Write-Host "Reusing existing App Registration: $($app.AppId)" -ForegroundColor Yellow
  }

  $sp = Get-MgServicePrincipal -Filter "appId eq '$($app.AppId)'" | Select-Object -First 1
  if (-not $sp) {
    $sp = New-MgServicePrincipal -AppId $app.AppId
    Write-Host "Created Service Principal: $($sp.Id)" -ForegroundColor Green
  }

  # 5. Assign Microsoft Graph application permission: Sites.Selected (least privilege)
  Write-Step "Assigning least-privilege Microsoft Graph permission 'Sites.Selected' ..."
  $graphSp = Get-MgServicePrincipal -Filter "appId eq '00000003-0000-0000-c000-000000000000'" | Select-Object -First 1
  if (-not $graphSp) {
    throw "Could not find Microsoft Graph Service Principal."
  }
  $sitesSelectedRole = $graphSp.AppRoles | Where-Object {
    $_.Value -eq "Sites.Selected" -and ($_.AllowedMemberTypes -contains "Application")
  } | Select-Object -First 1
  if (-not $sitesSelectedRole) {
    throw "Could not locate Sites.Selected AppRole on Microsoft Graph."
  }

  $existingAssignments = Get-MgServicePrincipalAppRoleAssignment -ServicePrincipalId $sp.Id
  $alreadyAssigned = $existingAssignments | Where-Object {
    $_.ResourceId -eq $graphSp.Id -and $_.AppRoleId -eq $sitesSelectedRole.Id
  }
  if (-not $alreadyAssigned) {
    New-MgServicePrincipalAppRoleAssignment `
      -ServicePrincipalId $sp.Id `
      -PrincipalId $sp.Id `
      -ResourceId $graphSp.Id `
      -AppRoleId $sitesSelectedRole.Id | Out-Null
    Write-Host "Assigned Sites.Selected (admin consented)." -ForegroundColor Green
  } else {
    Write-Host "Sites.Selected already assigned." -ForegroundColor Yellow
  }

  # 6. Grant 'write' permission ONLY on the single isolated SharePoint site
  Write-Step "Granting 'write' permission strictly on $normalizedSitePath ..."
  $existingPerms = Get-MgSitePermission -SiteId $siteId
  $alreadyGranted = $existingPerms | Where-Object {
    $_.GrantedToIdentities | Where-Object { $_.Application.Id -eq $app.AppId }
  }
  if (-not $alreadyGranted) {
    New-MgSitePermission -SiteId $siteId -BodyParameter @{
      roles = @("write")
      grantedToIdentities = @(
        @{
          application = @{
            id          = $app.AppId
            displayName = $AppDisplayName
          }
        }
      )
    } | Out-Null
    Write-Host "Site-scoped 'write' permission granted." -ForegroundColor Green
  } else {
    Write-Host "Site-scoped permission already exists for $($app.AppId)." -ForegroundColor Yellow
  }

  # 7. Create a fresh 2-year client secret (kept strictly in memory — never printed or saved to disk)
  Write-Step "Creating fresh client secret (2-year validity, kept in memory only)..."
  $secretResp = Add-MgApplicationPassword -ApplicationId $app.Id -PasswordCredential @{
    displayName = "wonderlandcenter-$(Get-Date -Format 'yyyyMMdd-HHmm')"
    endDateTime = (Get-Date).ToUniversalTime().AddYears(2).ToString("o")
  }
  $clientSecret = $secretResp.SecretText
  if (-not $clientSecret) {
    throw "Failed to generate client secret."
  }

  $metadataListId = $null
  $templatesListId = $null
  $claimsListId = $null

  try {
    # 8. Provision 3 SharePoint Lists + seed initial 6 extensible Swarm_Metadata roles
    Write-Step "Provisioning SharePoint Lists via scripts/provision-sharepoint-lists.mjs ..."
    Write-Host "(Waiting briefly for Entra ID secret & Sites.Selected propagation...)" -ForegroundColor DarkGray
    Start-Sleep -Seconds 6

    $prevTenant = $env:M365_TENANT_ID
    $prevClient = $env:M365_GRAPH_CLIENT_ID
    $prevSecret = $env:M365_GRAPH_CLIENT_SECRET
    $prevSite   = $env:M365_SHAREPOINT_SITE_ID

    $rawNodeLines = @()
    try {
      $env:M365_TENANT_ID = $tenantId
      $env:M365_GRAPH_CLIENT_ID = $app.AppId
      $env:M365_GRAPH_CLIENT_SECRET = $clientSecret
      $env:M365_SHAREPOINT_SITE_ID = $siteId

      Push-Location $repoRoot
      try {
        $rawNodeLines = @(Invoke-NativeAllowStderr { & node $provisionScript --json 2>&1 })
        $nodeExit = $LASTEXITCODE
        foreach ($line in $rawNodeLines) {
          $lineStr = "$line"
          if (-not $lineStr.StartsWith("PROVISION_RESULT_JSON=")) {
            Write-Host "  $lineStr" -ForegroundColor DarkGray
          }
        }
        if ($nodeExit -ne 0) {
          throw "provision-sharepoint-lists.mjs exited with code $nodeExit"
        }
      } finally {
        Pop-Location
      }
    } finally {
      $env:M365_TENANT_ID = $prevTenant
      $env:M365_GRAPH_CLIENT_ID = $prevClient
      $env:M365_GRAPH_CLIENT_SECRET = $prevSecret
      $env:M365_SHAREPOINT_SITE_ID = $prevSite
    }

    $resultLine = $rawNodeLines | ForEach-Object { "$_" } | Where-Object { $_.StartsWith("PROVISION_RESULT_JSON=") } | Select-Object -Last 1
    if (-not $resultLine) {
      throw "Provisioner did not emit PROVISION_RESULT_JSON summary line."
    }
    $parsed = $resultLine.Substring("PROVISION_RESULT_JSON=".Length) | ConvertFrom-Json
    $metadataListId = $parsed.metadataListId
    $templatesListId = $parsed.templatesListId
    $claimsListId = $parsed.claimsListId

    if (-not ($metadataListId -and $templatesListId -and $claimsListId)) {
      throw "Provisioner did not return all 3 List IDs."
    }

    # 9. Pipe all 7 M365_* secrets directly into Cloudflare Worker Secrets
    if (-not $SkipWranglerSecrets) {
      Write-Step "Checking Cloudflare Wrangler login..."
      Push-Location $repoRoot
      try {
        $whoamiLines = @(Invoke-NativeAllowStderr { & npx --yes wrangler@4 whoami 2>&1 })
        if ($LASTEXITCODE -ne 0) {
          Write-Host "Wrangler is not logged in yet. Opening Cloudflare login..." -ForegroundColor Yellow
          Invoke-NativeAllowStderr { & npx --yes wrangler@4 login }
          if ($LASTEXITCODE -ne 0) {
            throw "Cloudflare Wrangler login failed."
          }
        } else {
          Write-Host "Cloudflare Wrangler login verified." -ForegroundColor Green
        }

        Write-Step "Writing 7 M365_* secrets to Cloudflare Worker '$WorkerName' ..."
        $secretMap = [ordered]@{
          "M365_TENANT_ID"             = $tenantId
          "M365_GRAPH_CLIENT_ID"       = $app.AppId
          "M365_GRAPH_CLIENT_SECRET"   = $clientSecret
          "M365_SHAREPOINT_SITE_ID"    = $siteId
          "M365_SP_LIST_METADATA_ID"   = $metadataListId
          "M365_SP_LIST_TEMPLATES_ID"  = $templatesListId
          "M365_SP_LIST_CLAIMS_ID"     = $claimsListId
        }
        foreach ($entry in $secretMap.GetEnumerator()) {
          Write-Host "  Setting Worker secret: $($entry.Key) ..."
          $null = Invoke-NativeAllowStderr { $entry.Value | & npx --yes wrangler@4 secret put $entry.Key --name $WorkerName 2>&1 }
          if ($LASTEXITCODE -ne 0) {
            throw "Failed to set Cloudflare Worker secret: $($entry.Key)"
          }
        }
      } finally {
        Pop-Location
      }
      Write-Host "All 7 Cloudflare Worker secrets updated!" -ForegroundColor Green
    } else {
      Write-Host "Skipped wrangler secret put (-SkipWranglerSecrets was specified)." -ForegroundColor Yellow
    }
  } finally {
    # Clear client secret from memory immediately
    $clientSecret = $null
    $secretResp = $null
  }

  Write-Step "Setup Complete! (Non-secret summary)"
  Write-Host "  Tenant ID              : $tenantId"
  Write-Host "  App Client ID          : $($app.AppId)"
  Write-Host "  SharePoint Site ID     : $siteId"
  Write-Host "  Swarm_Metadata         : $metadataListId"
  Write-Host "  Swarm_Task_Templates   : $templatesListId"
  Write-Host "  Swarm_Volunteer_Claims : $claimsListId"
  Write-Host "`nNext steps:" -ForegroundColor Cyan
  Write-Host "  1. Merge PR #3 to main so GitHub Actions deploys the new routes & UI."
  Write-Host "  2. Run GitHub Actions 'D1 Remote Migration (Manual)' with 006_sharepoint_sync.sql & APPLY-REMOTE."
  Write-Host "  3. Open https://wonderland.ngo/admin -> Tab 4 -> click 'Run Full Sync'."
} catch {
  Write-Host "`nERROR: $($_.Exception.Message)" -ForegroundColor Red
  Write-Host "The script is idempotent — once resolved, you can safely re-run .\scripts\setup-m365-sharepoint.ps1." -ForegroundColor Yellow
  return
}
