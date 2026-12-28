# wonderland.ngo（水月道場・希望之園）Remote CI/CD 與雲端代理交接手冊

> **文件用途**：將 `wonderland.ngo` 從本機部署模式無縫切換至 **GitHub Actions Remote CI/CD**，並讓任何新接手的雲端 AI 代理或工程師只要閱讀 `AGENTS.md` + 本文件即可立即接管開發、驗證與部署。  
> **更新日期**：`2026-12-28`  
> **狀態**：Production Live（GitHub Actions Workflows、可攜式安全測試、Smoke Check 與交接規格已打包並推上 `main`）。

---

## 1. 目前線上環境與資源清單（不含任何 Secret 明文）

| 項目 | 識別資訊 / 狀態 |
| --- | --- |
| **GitHub Repo** | `https://github.com/iplusplanet1965/wonderland_center.git`（預設分支：`main`） |
| **正式網址** | `https://wonderland.ngo`（EN：`https://wonderland.ngo/?lang=en`） |
| **Cloudflare Account ID** | `d523179d5debd083b8de9b25ea2ef9fc` |
| **Cloudflare Worker 名稱** | `wonderlandcenter`（設定檔：`cloudflare.config.ts`，入口：`vinext/server/fetch-handler`） |
| **Worker `.workers.dev` URL** | `https://wonderlandcenter.iplusplanet.workers.dev` |
| **Workers Compatibility Date** | `2026-12-16`（Observability logs & traces 已啟用） |
| **共用 D1 資料庫** | `wonderland-ngo-community`（ID：`1886fbea-6b4d-4a37-86fe-20fd63c5eb2a`）— **與 `wonderland.expert` 共用** |
| **Email Sending 網域** | `wonderland.ngo`（enabled: yes）、`wonderland.expert`（enabled: yes） |
| **寄件者變數 (`NOTIFY_FROM`)** | `No_Reply@wonderland.ngo`（明文設定於 `cloudflare.config.ts`；頁尾公開備援信箱：`service.contact@wonderland.ngo`） |
| **Google OAuth（External）** | Project：`wonderland-ngo`｜狀態：**In production**｜Client ID：`1004488413406-vg4thljv4fqq8ju69kp11e711fvotaq2.apps.googleusercontent.com`｜Callback：`https://wonderland.ngo/api/v1/auth/oauth/google/callback` |
| **Microsoft Entra ID（common）** | Tenant：`Wonderland NGO`（`c23a2c70-134d-4e82-b5f2-7ff2ec0a300e`）｜App：`wonderland-ngo-portal`｜Client ID：`9df2d082-f675-42e8-9e04-953c3bdfb054`｜Callback：`https://wonderland.ngo/api/v1/auth/oauth/microsoft/callback` |
| **法務頁面** | `/privacy`（含 Google API Limited Use）、`/terms`（`CC BY-SA 4.0`） |
| **秘書處審核工作台** | `/admin`（`noindex`、三頁籤閉環：進件與 NGO 認證 / 12 模板認領與帳本核發 / 議題提案升格） |
| **姐妹商業軌** | `https://wonderland.expert`（獨立 Worker，但共用上述 D1 資料庫） |

---

## 2. Secrets 隔離矩陣（最小爆炸半徑原則）

### A. Cloudflare Worker Runtime Secrets（**7 組，保留於 Cloudflare，禁止複製進 GitHub Secrets**）
`cf deploy --prebuilt` 發布新版本時會**自動保留**以下既有 Secrets：
- `ADMIN_API_TOKEN`（`/admin` 與 `/api/v1/admin/*` Bearer Token；本機備份於 gitignored `.dev.vars`）
- `AUTH_SESSION_SECRET`（HS256 JWT Session Cookie 簽章密鑰）
- `GOOGLE_CLIENT_ID`、`GOOGLE_CLIENT_SECRET`
- `MICROSOFT_CLIENT_ID`、`MICROSOFT_CLIENT_SECRET`
- `NOTIFY_TO`（秘書處進件通知收件信箱，多筆以逗號分隔）

> 若日後需要新增或輪換單一 Secret（`cf` 尚未支援單筆寫入），使用：
> ```bash
> npx wrangler secret put <SECRET_NAME> --name wonderlandcenter
> ```

### B. GitHub Actions CI/CD Secrets（**只需新增這 2 組**）
路徑：GitHub Repo → **Settings → Secrets and variables → Actions → New repository secret**

| Secret 名稱 | 值來源 |
| --- | --- |
| `CLOUDFLARE_ACCOUNT_ID` | `d523179d5debd083b8de9b25ea2ef9fc` |
| `CLOUDFLARE_API_TOKEN` | 至 Cloudflare Dashboard → My Profile → API Tokens → Create Custom Token |

**`CLOUDFLARE_API_TOKEN` 最小必要權限（Least Privilege）**：
1. `Account` → `Workers Scripts` → **Edit**
2. `Account` → `D1` → **Edit**（供手動 `d1-migrate.yml` 使用；若不想讓 CI 跑 migration 可降為 Read 或不勾）
3. `Account` → `Account Settings` → **Read**
4. `Zone` → `Workers Routes` → **Edit**（限定 `wonderland.ngo` Zone）

> **安全提示**：不需要給 `Zone DNS: Edit`、`Billing`、`Email`、`API Tokens: Edit` 等無關權限。

---

## 3. Remote CI/CD Workflows 一覽與啟用步驟

| Workflow 檔案 | 觸發條件 | 行為 |
| --- | --- | --- |
| `.github/workflows/ci-deploy.yml` | `pull_request` / `push` (`main`) / `workflow_dispatch` | `npm ci` → `typecheck` → `test` → `build` → `cf deploy --prebuilt --dry-run` →（僅 `push`/`dispatch` 且已設 Secrets 時）`cf deploy --prebuilt --tag <sha>` → `npm run verify:live` |
| `.github/workflows/preview.yml` | 同 repo `pull_request` / `workflow_dispatch` | 已設 Secrets 時執行 `vinext-cloudflare previews deploy --preview-name <branch>` |
| `.github/workflows/d1-migrate.yml` | **僅 `workflow_dispatch` 手動觸發** | 必須手動輸入檔名與 `APPLY-REMOTE` 確認字串，才對 `wonderland-ngo-community` 執行 `--remote --file` |

### 啟用 Remote CI/CD 的 3 個步驟
1. 依第 2 節在 GitHub Repo 設定 `CLOUDFLARE_API_TOKEN` 與 `CLOUDFLARE_ACCOUNT_ID`。
2. 到 GitHub **Actions** 頁面手動觸發一次 **`CI & Deploy`**（或推一個 commit 到 `main`）。
   - 在尚未設定這 2 個 Secret 之前，Workflow **仍會綠燈通過**所有驗證檢查（`typecheck` / `test` / `build` / `dry-run`），並於 Summary 提示跳過 deploy。
3. （選配）開啟 **Settings → Branches → Branch protection rules (`main`)**，勾選 Require status checks to pass（`verify-and-deploy`），防止未過測試的 PR 直接合入 `main`。

---

## 4. 共用 D1 Migrations 治理與回滾策略

### 已套用於線上 `wonderland-ngo-community` 的 Migrations（`001`–`005`）
| 檔名 | 用途 |
| --- | --- |
| `001_init_core_and_points_ledger.sql` | 基礎表（`volunteers`, `forum_posts`, `forum_replies`, `scam_reports`, `volunteer_tasks`, `user_wallet_profile`, `points_ledger_entry` Trigger） |
| `002_task_templates.sql` | `issue_tracks`（5 軌）、`task_templates`（12 筆）、`task_claims` |
| `003_auth_forms_governance.sql` | `members`, `member_issue_interests`, `form_definitions`, `intake_submissions`, `governance_config`, `issue_proposals`, `proposal_endorsements`, `forum_post_recognitions` |
| `004_forum_persistence.sql` | `forum_post_ext`, `forum_reply_meta` 與查詢索引 |
| `005_wonderland_expert.sql` | 與 `wonderland_expert` 同步的共用資料表（`expert_products`, `partner_workflow_submissions`, `expert_community_posts`, `expert_post_likes`, `impact_ledger_entries`） |

### 重要規範
- **下一支 Migration 必須從 `006_*.sql` 起跳**，嚴禁修改已套用的 `001`–`005`。
- 異動前必須確認不會影響 `wonderland.expert` 的欄位與 Trigger。
- 禁止在 `push` 時自動跑 D1 migration；一律走 PR review → 手動觸發 `d1-migrate.yml`（輸入 `APPLY-REMOTE`）。
- **應用層回滾**：若新版 Worker 異常，直接到 Cloudflare Dashboard → Workers `wonderlandcenter` → **Deployments** 切回前一個 Version ID（或用 `npx cf workers versions list` / rollback），秒級回復。

---

## 5. 標準驗證指令

```bash
npm run typecheck       # tsc --noEmit
npm test                # tests/auth-jwt.test.mjs (9) + tests/intake-email.test.mjs (3)
npm run build           # vite build (產生 .cloudflare/output)
npm run verify:dry-run  # npx cf deploy --prebuilt --dry-run
npm run verify:live     # 實測 https://wonderland.ngo 9 項關鍵安全與功能端點
```

---

## 6. 雲端接手 Prompt（建好雲端環境後直接整段貼給對方）

```markdown
你現在接手 `wonderland.ngo`（水月道場・希望之園 / Haven of Hope）的 Remote開發與 CI/CD 維護。
Repo：`https://github.com/iplusplanet1965/wonderland_center.git`（分支：`main`）。

請在開始任何修改前，依序完成以下啟動檢查並回報狀態：
1. 完整閱讀 repo 根目錄的 `AGENTS.md` 與 `docs/REMOTE_HANDOFF.md`（它們包含所有架構規範、CLI 政策、共用 D1 限制與安全邊界）。
2. 確認環境為 Node `>= 22.18`，執行：
   - `git log -n 5 --oneline`
   - `npm ci`
   - `npm run typecheck && npm test && npm run build && npm run verify:dry-run`
   - `npm run verify:live`（確認目前線上 `https://wonderland.ngo` 9/9 PASS）
3. 檢查 `.github/workflows/ci-deploy.yml`、`preview.yml`、`d1-migrate.yml` 是否已就緒，並向我確認 GitHub Secrets（`CLOUDFLARE_API_TOKEN`、`CLOUDFLARE_ACCOUNT_ID`）是否已完成設定；若未設定，不要嘗試登入或偽造 Secrets，先列出待我完成的動作。
4. 嚴格遵守以下不可破壞邊界：
   - 使用 `cf` CLI（`cloudflare.config.ts`），不要建立 `wrangler.jsonc` / `wrangler.toml`。
   - `wonderland-ngo-community` D1（`1886fbea-6b4d-4a37-86fe-20fd63c5eb2a`）與 `wonderland.expert` 共用；`001`–`005` 已套用，未來新 migration 必須從 `006_*.sql` 開始且僅走手動 `d1-migrate.yml`（需 `APPLY-REMOTE`）。
   - 7 組 runtime secrets 留在 Cloudflare Workers，不要搬進 GitHub Secrets。
   - 保留 HS256 JWT HttpOnly `wonderland_member`、零 `mailto:` 動作連結、`piiSanitizer`、`/admin` `noindex` 與 `ENABLE_TAIUS_COIN_BRIDGE = false`。

完成檢查後，簡短回報目前 CI/CD 與線上健康度，等我指派下一個任務。
```
