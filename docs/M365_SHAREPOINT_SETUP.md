# M365 SharePoint × `wonderland.ngo` 打詐蜂群建置與授權手冊

> **架構定位**：M365 SharePoint Lists 作為秘書處的 **Data-Driven 控制面（CMS / 審核看板）**，Cloudflare Workers + D1 作為 **高速執行面（前台讀取、原子名額扣減、`piiSanitizer` 與複式帳本）**。外部義工透過既有的 Google / Microsoft OAuth 登入，**不消耗任何 M365 Seat 授權**。

---

## 1. 在 M365 建立隔離的公益站點

- **Tenant**：`wonderlandexpert.onmicrosoft.com`
- **站點 URL**：建議建立獨立 Team Site `/sites/wonderland-ngo-swarm`（與商業軌資料嚴格隔離，僅將秘書處核心人員加入成員）。

---

## 2. 建立 Entra ID App Registration（最小權限 `Sites.Selected`）

**嚴禁授予全租戶 `Sites.ReadWrite.All`**，只授權單一公益站點：

1. Entra ID Admin Center → **App registrations → New registration**：名稱建議 `wonderland-ngo-swarm-sync`（Single tenant）。
2. **Certificates & secrets → New client secret**：產生後妥善保存於 Cloudflare Worker Secrets（勿貼入聊天室或 GitHub）。
3. **API permissions → Add a permission → Microsoft Graph → Application permissions**：
   - 勾選 **`Sites.Selected`**，並點擊 **Grant admin consent**。
4. 取得 `wonderland-ngo-swarm` 的 Graph **Site ID**，並授予此 App **僅對該站點** 的 `write` 權限：
   ```powershell
   # 使用 Microsoft Graph PowerShell（以租戶管理員執行一次）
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

---

## 3. 一鍵建立 3 張 SharePoint Lists 與首批 6 個蜂群角色

在本機（Node `>= 22.18`）執行 repo 內建的冪等建表腳本 [provision-sharepoint-lists.mjs](file:///home/antigravity/iplusplanet1965/wonderland_center/scripts/provision-sharepoint-lists.mjs)：

```bash
export M365_TENANT_ID="<your-tenant-id>"
export M365_GRAPH_CLIENT_ID="<app-client-id>"
export M365_GRAPH_CLIENT_SECRET="<app-client-secret>"
export M365_SHAREPOINT_SITE_ID="<site-id-from-step-2>"

node scripts/provision-sharepoint-lists.mjs
```

腳本會自動建立以下 3 張清單並印出 3 組 List ID：
1. **`Swarm_Metadata`**：可擴充的蜂群職能分隊 Metadata 表（已自動寫入 `scout`、`analyst`、`creator`、`verifier`、`medic`、`beacon` 6 筆；未來只需在 SharePoint 新增一列如 `legal-shield` 即可擴充，免改程式、免跑 Migration）。
2. **`Swarm_Task_Templates`**：打詐蜂群任務樣板主表（步驟欄每行一步驟、技能欄逗號分隔、`FieldPreset` 選 `swarm_volunteer` 或 `ngo_clinic` 即可自動產生動態表單欄位）。
3. **`Swarm_Volunteer_Claims`**：義工加入／線上交件／審核看板（秘書處將 `ReviewStatus` 改為 `approved` 或 `revision_requested` 後，透過 `/admin` 觸發「拉取審核並入帳」即可自動冪等寫入複式帳本並回寫 `LedgerEntryId`）。

---

## 4. 套用 Shared D1 Migration `006`（手動核准）

至 GitHub Actions → **`D1 Remote Migration (Manual)`**（`d1-migrate.yml`）：
- `migration_file`: `006_sharepoint_sync.sql`
- `confirm`: `APPLY-REMOTE`

> 此 Migration 為 strictly additive & idempotent（只新增 `swarm_metadata`、`external_sync_links`、`external_sync_runs` 與 `new_member_initial_credit = 0` 設定），完全不修改 `001`–`005` 既有表，零影響 `wonderland.expert`。

---

## 5. 寫入 Cloudflare Worker Secrets（不進 GitHub Secrets）

使用 `wrangler secret put` 寫入至 `wonderlandcenter`：

```bash
npx wrangler secret put M365_TENANT_ID --name wonderlandcenter
npx wrangler secret put M365_GRAPH_CLIENT_ID --name wonderlandcenter
npx wrangler secret put M365_GRAPH_CLIENT_SECRET --name wonderlandcenter
npx wrangler secret put M365_SHAREPOINT_SITE_ID --name wonderlandcenter
npx wrangler secret put M365_SP_LIST_METADATA_ID --name wonderlandcenter
npx wrangler secret put M365_SP_LIST_TEMPLATES_ID --name wonderlandcenter
npx wrangler secret put M365_SP_LIST_CLAIMS_ID --name wonderlandcenter
```

設定完成後，進入 `https://wonderland.ngo/admin` → **「樣板・蜂群 Metadata 與 SharePoint 同步」** 分頁，即可看到 5 項燈號全綠並執行「執行完整雙向同步」。

---

## 6. 隱私與資安提醒

- `Swarm_Volunteer_Claims.ClaimSummary` 在同步前會自動遮罩所有 `pii_sensitive` 欄位為 `[PRIVATE-STORED]`；僅 `VerifiedEmail` 欄保留 OAuth 驗證信箱供秘書處聯繫，請務必確認該 SharePoint 站點僅限秘書處授權人員存取。
- 建議於 Microsoft Teams 搭配 **Power Automate**：當 `Swarm_Volunteer_Claims` 新增項目或 `ReviewStatus = submitted` 時，自動推播至打詐蜂群秘書處頻道。
