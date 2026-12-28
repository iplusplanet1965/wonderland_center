# M365 SharePoint × `wonderland.ngo` 打詐蜂群建置與擴充手冊

> **架構定位**：M365 SharePoint Lists 作為秘書處的 **Data-Driven 控制面（CMS / 審核看板）**，Cloudflare Workers + D1 作為 **高速執行面（前台讀取、原子名額扣減、`piiSanitizer` 與複式帳本）**。外部義工透過既有的 Google / Microsoft OAuth 登入，**不消耗任何 M365 Seat 授權**。
>
> **公益站點**：`https://wonderlandexpert.sharepoint.com/sites/wonderland-ngo-swarm`（Communication Site，僅限秘書處核心成員存取，與商業軌隔離）。

---

## 方法一（推薦・Option A）：本機一鍵自動化 PowerShell 腳本

全程在你自己的電腦執行，**不需將任何密碼或 Secret 貼給任何人或寫入 GitHub Secrets**：

```powershell
# 1. 若本機尚未安裝 Microsoft Graph 模組，執行一次即可
Install-Module Microsoft.Graph.Authentication, Microsoft.Graph.Applications, Microsoft.Graph.Sites -Scope CurrentUser -AllowClobber

# 2. 在 repo 根目錄執行一鍵設定（會跳出一次 Microsoft 官方 MFA 瀏覽器登入）
.\scripts\setup-m365-sharepoint.ps1
```

此腳本具冪等性（可重複執行），會自動完成：
1. 建立或沿用 Entra ID App Registration `wonderland-ngo-swarm-sync`。
2. 僅授與最小權限 **`Sites.Selected`**，並**只針對 `/sites/wonderland-ngo-swarm`** 授權 `write`。
3. 產生 2 年期 Client Secret（**僅保留於記憶體變數，不印出、不寫檔**）。
4. 呼叫 [provision-sharepoint-lists.mjs](file:///home/antigravity/iplusplanet1965/wonderland_center/scripts/provision-sharepoint-lists.mjs) 自動建立 3 張清單（`Swarm_Metadata`、`Swarm_Task_Templates`、`Swarm_Volunteer_Claims`）、所有欄位並寫入首批 6 個蜂群角色。
5. 自動將 7 組 `M365_*` 透過 stdin 管道寫入 Cloudflare Worker `wonderlandcenter` Secrets。

---

## 方法二（手動參考）：自行在 Entra ID 建立並執行建表腳本

1. Entra ID Admin Center → **App registrations → New registration**：名稱 `wonderland-ngo-swarm-sync`（Single tenant）。
2. **API permissions → Microsoft Graph → Application permissions → `Sites.Selected`** → **Grant admin consent**。
3. 透過 Microsoft Graph PowerShell 僅授權單一公益站點：
   ```powershell
   Connect-MgGraph -Scopes "Sites.FullControl.All"
   $site = Get-MgSite -SiteId "wonderlandexpert.sharepoint.com:/sites/wonderland-ngo-swarm"
   $site.Id   # 複製作為 M365_SHAREPOINT_SITE_ID

   New-MgSitePermission -SiteId $site.Id -Roles @("write") -GrantedToIdentities @{
     Application = @{
       Id          = "<M365_GRAPH_CLIENT_ID>"
       DisplayName = "wonderland-ngo-swarm-sync"
     }
   }
   ```
4. 執行建表腳本並手動寫入 Worker Secrets：
   ```bash
   M365_TENANT_ID=... M365_GRAPH_CLIENT_ID=... M365_GRAPH_CLIENT_SECRET=... \
   M365_SHAREPOINT_SITE_ID=... node scripts/provision-sharepoint-lists.mjs

   npx wrangler secret put M365_TENANT_ID --name wonderlandcenter
   npx wrangler secret put M365_GRAPH_CLIENT_ID --name wonderlandcenter
   npx wrangler secret put M365_GRAPH_CLIENT_SECRET --name wonderlandcenter
   npx wrangler secret put M365_SHAREPOINT_SITE_ID --name wonderlandcenter
   npx wrangler secret put M365_SP_LIST_METADATA_ID --name wonderlandcenter
   npx wrangler secret put M365_SP_LIST_TEMPLATES_ID --name wonderlandcenter
   npx wrangler secret put M365_SP_LIST_CLAIMS_ID --name wonderlandcenter
   ```

---

## 套用 Shared D1 Migration `006`（手動核准）

至 GitHub Actions → **`D1 Remote Migration (Manual)`**（`d1-migrate.yml`）：
- `migration_file`: `006_sharepoint_sync.sql`
- `confirm`: `APPLY-REMOTE`

> 此 Migration 為 strictly additive & idempotent（只新增 `swarm_metadata`、`external_sync_links`、`external_sync_runs` 與 `new_member_initial_credit = 0` 設定），完全不修改 `001`–`005` 既有表，零影響 `wonderland.expert`。

---

## 日後如何新增第 7、第 8 個蜂群角色？（完全不寫死）

首批 6 個角色（`scout`、`analyst`、`creator`、`verifier`、`medic`、`beacon`）**只是種子資料**，程式碼與 D1 schema 皆無寫死限制。未來擴充只需 30 秒：

1. **從 SharePoint 新增（推薦）**：
   - 打開 `Swarm_Metadata` 清單 → 新增一列（例如：`Category = swarm_role`、`Code = legal-shield`、`LabelZh = 法務盾蜂`、`LabelEn = Legal Shield`、`BadgeTone = sky`、`IconKey = scale`、`SortOrder = 70`、`IsActive = 是`）。
   - 支援的 `IconKey`：`shield-check`、`radar`、`microscope`、`sparkles`、`wrench`、`compass`、`scale`、`users`、`globe`、`megaphone`、`book-open`、`lock`（未列入者自動退回 `shield-check`）。
   - 在 `Swarm_Task_Templates` 把樣板的 `SwarmRole` 填為 `legal-shield`。
   - 到 `https://wonderland.ngo/admin` → **「樣板・蜂群 Metadata 與 SharePoint 同步」** 按 **「執行完整雙向同步」**，前台 `/volunteer` 即刻自動出現新角色篩選膠囊與任務徽章！
2. **或直接從 `/admin` 新增**：在該分頁「可擴充蜂群職能 Metadata」表單直接新增，立刻寫入 D1 生效。

---

## 隱私與資安提醒

- `Swarm_Volunteer_Claims.ClaimSummary` 在同步前會自動遮罩所有 `pii_sensitive` 欄位為 `[PRIVATE-STORED]`；僅 `VerifiedEmail` 欄保留 OAuth 驗證信箱供秘書處聯繫，請確認 Communication Site 權限沒有加入「Everyone except external users」。
- 建議於 Microsoft Teams 搭配 **Power Automate**：當 `Swarm_Volunteer_Claims` 新增項目或 `ReviewStatus = submitted` 時，自動推播至打詐蜂群秘書處頻道。
