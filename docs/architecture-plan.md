# wonderland.ngo（水月道場・希望之園）改版架構計畫書（Pre-flight Audit）

> 產出階段：Step 0（動工前盤點）  
> 盤點日期：2026-12-17  
> 目標網域：`wonderland.ngo`、`www.wonderland.ngo`  
> 預設工作區：`C:\Users\Leon Wei\.gemini\antigravity\scratch\wonderland-ngo`

---

## 1. 現況盤點（Cloudflare 線上環境 vs. GitHub 儲存庫）

### 1.1 關鍵發現：線上環境與 GitHub 存在嚴重版本落差（Drift）

| 項目 | GitHub（`iplusplanet1965/wonderland_center` `main`） | Cloudflare Production（Worker `wonderlandcenter`） |
| --- | --- | --- |
| **最新版本** | Commit `8c32692`（2026-11-23，v34） | Version `39`（2026-12-14，`wrangler` 本機直推） |
| **網站內容** | 舊版 10 大產品純靜態頁（`AdvanceCare/`…`VeilProof/`、`CTA/`、`index.html`、`style.css`） | 已拆分為雙軌：**水月道場・希望之園（Haven of Hope）** 公益前台 + Workers API + D1 |
| **設定檔** | 無 `wrangler.jsonc` / `package.json` / `src/worker.js` | 已啟用 Workers Static Assets（`ASSETS`）+ `src/worker.js` |
| **自動部署風險** | Cloudflare Workers Builds 已綁定 `main` → `npx wrangler deploy` | **高風險**：若直接 push 舊版或不完整專案至 `main`，會覆寫線上 v39 的 Worker 與 D1/Email 綁定 |

> **結論**：改版必須以 **線上 v39 Worker + D1 實態** 為真實基準（Source of Truth），切勿以目前 GitHub `main` 直接覆蓋部署；建議在重構分支（如 `feat/ngo-platform-v2`）驗證通過並確認 Workers Builds 設定後，再合併至 `main`。

---

### 1.2 Cloudflare 既有資源清單（Account: `d523179d5debd083b8de9b25ea2ef9fc`）

#### DNS 與網域（Zone: `wonderland.ngo` / `c593ef90891553954768654825ea3e68`）
- **Worker Custom Domains（零 DNS 異動即可無縫銜接）**：
  - `wonderland.ngo` → Worker `wonderlandcenter`（`previews_enabled: true`）
  - `www.wonderland.ngo` → Worker `wonderlandcenter`
- **必須 100% 保留之郵件與驗證紀錄（禁止修改）**：
  - `MX`: `wonderland-ngo.mail.protection.outlook.com`
  - `CNAME`: `autodiscover`、`selector1._domainkey`、`selector2._domainkey`（Microsoft 365 DKIM）
  - `TXT`: SPF (`include:spf.protection.outlook.com ~all`)、DMARC (`p=none; rua=mailto:contact@wonderland.ngo`)、Microsoft Entra ID (`MS=ms28236293`)

#### Worker `wonderlandcenter` 既有綁定（Bindings）
| Binding 名稱 | 類型 | 目標／數值 | 用途 |
| --- | --- | --- | --- |
| `ASSETS` | `assets` | Workers Static Assets | 靜態頁面與資源 |
| `DB` | `d1` | `wonderland-ngo-community` (`1886fbea-6b4d-4a37-86fe-20fd63c5eb2a`) | 志工與論壇資料庫 |
| `EMAIL` | `send_email` | Cloudflare Email Service | 志工報名即時通知信 |
| `NOTIFY_FROM` | `plain_text` | `noreply@wonderland.expert` | 寄件人地址 |
| `NOTIFY_TO` | `secret_text` | *(Secret)* | 志工報名通知收件人 |

> **Observability 補齊**：目前 `wonderlandcenter` 尚未開啟 `observability.enabled` 與 `observability.traces.enabled`，且 `compatibility_date` 為 `2026-11-01`；新版 `cloudflare.config.ts`（`vinext 1.4.9` + `cf/config`）已更新至 `2026-12-17` 並開啟 Logs + Traces，同時綁定既有 `DB`、`EMAIL`、`NOTIFY_FROM` 與 `NOTIFY_TO`。

#### 既有 D1 資料庫實態（`wonderland-ngo-community`）
目前已有 3 張表與 2 筆置頂論壇貼文（改版採 **Additive Migration**，不刪表、不掉資料）：
- `volunteers` (`id, display_name, contact, role, skills_note, consent, created_at`) — 目前 0 筆
- `forum_posts` (`id, board, title, body, author_name, pinned, created_at`) — 目前 2 筆置頂文（`post-welcome-privacy`、`post-welcome-action`）
- `forum_replies` (`id, post_id, author_name, body, created_at`) — 目前 0 筆

#### 既有線上 API 與路由
- `GET /api/health` → `{"ok": true, "posts": <count>}`
- `POST /api/volunteer` → 寫入 `volunteers` + `env.EMAIL.send()` 寄送通知信（含 honeypot 與 5 分鐘 rate limit）
- `GET /api/forum/posts?board=privacy_needs|co_action` → 查詢文章與回覆
- `POST /api/forum/posts` → 新增文章
- `POST /api/forum/replies` → 新增回覆
- 靜態頁：`/` (`index.html`)、`/shared/merit-board-and-bridge.html`（功德榜／點數橋接預告頁）、`/robots.txt`

#### 本機開發環境盤點
- 系統預設 `PATH` 的 `node` 為 `v14.16.1`（不相容 Next.js / Tailwind v4 / Wrangler）。
- 本機已安裝 **`Node v22.24.0` / `npm 10.9.9`** 於 `C:\Users\Leon Wei\AppData\Local\Programs\nodejs22\`；開發與建置時須將該目錄置於 `PATH` 最前方，並於 `package.json` 宣告 `"engines": { "node": ">=22.0.0" }`。

---

## 2. 最小風險架構路徑與技術選型

### 2.1 框架方案比較：保留純靜態 vs. Next.js on Cloudflare Workers

| 方案 | 優點 | 缺點／風險 | 結論 |
| --- | --- | --- | --- |
| A. 保留原生 HTML + `src/worker.js` | 零建置複雜度 | 9+ 頁面、雙受眾切換、多維度篩選、複式記帳與型別安全維護成本極高 | 不推薦 |
| B. **Next.js (App Router) + TypeScript + Tailwind CSS v4 + `vinext`（Cloudflare Workers）** | Cloudflare 目前官方預設 Next.js on Workers 方案；基於 Vite + `workerd` 原生執行，直接存取 `env.DB` / `env.EMAIL`，HMR 與部署極快 | 少數冷門 Next.js API 需確認相容度（本專案用到的 App Router、Route Handlers、RSC、Metadata、Middleware 皆完整支援） | **推薦（首選）** |
| C. Next.js + `@opennextjs/cloudflare` | 完整 Next.js build pipeline | 打包較重、冷啟動與建置時間較長，且需額外維護 `open-next.config.ts` | 備選（若遇 `vinext` 相容性阻塞再切） |

### 2.2 確認後技術棧定案
- **前端框架**：Next.js (App Router) + React 19 + TypeScript（`strict: true`）
- **Workers 執行層**：`vinext` + Cloudflare Workers（部署目標仍為既有 Worker 名稱 `wonderlandcenter`，無縫接管 `wonderland.ngo` 與 `www.wonderland.ngo`）
- **樣式系統**：Tailwind CSS v4 + `src/styles/tokens.css`（WCAG 2.1 AA 變數）+ `Noto Sans TC` & `Inter`（`tabular-nums`）
- **資料與服務層**：
  - Phase 1–2：前端/API 以型別化 Repository 介面封裝，支援 Local Mock + 既有 D1 雙模式（本機無需連遠端即可跑完整互動原型）
  - Phase 3：正式接上既有 Cloudflare D1（`wonderland-ngo-community`）與 `env.EMAIL`，透過 `db/migrations/` 進行漸進式 Schema 升級
- **合規隔離**：`src/config/featureFlags.ts` 預設鎖定 `ENABLE_TAIUS_COIN_BRIDGE = false`，所有台美幣橋接端點回傳 `501 Not Implemented` / `FEATURE_DISABLED`，核心站點絕不觸碰區塊鏈私鑰

---

## 3. 既有網址與資源重導向策略（Zero Broken Links）

在 Next.js Middleware / Worker 入口層（優先於靜態與 App Router 路由）實作以下重導向與相容規則：

| 來源路徑 | 處理方式 | 目標 | 說明 |
| --- | --- | --- | --- |
| `/orbilocale(/*)` 等 10 個舊產品路徑（不分大小寫） | `301 Moved Permanently` | `https://wonderland.expert/<CanonicalProduct>/` | **100% 沿用線上 v39 `PRODUCT_REDIRECTS`**（`OrbiLocale`, `CipherCircle`, `VeilProof`, `HEShell`, `Encrymind`, `Slash123`, `Slash104`, `EternalMemory`, `AdvanceCare`, `SeniorTravel`） |
| `/index.html` | `301` | `/` | 消除舊靜態首頁斷鏈 |
| `/shared/merit-board-and-bridge.html` | `301` | `/points` | 既有「功德榜／橋接預告頁」無縫導流至雙邊共用點數中心 |
| `/CTA`、`/CTA/index.html` | `301` | `/volunteer` | 舊 GitHub 靜態站行動呼籲頁導流至義工招募 |
| `/api/health` | 保留原合約 | `200 { ok: true, posts, db }` | 維持監控相容 |
| `/api/volunteer` | 保留原合約 + 擴充 | 寫入 D1 `volunteers` + 觸發 `env.EMAIL` | 向下相容舊表單欄位，並支援任務認領欄位 |
| `/api/forum/posts`、`/api/forum/replies` | 保留原合約 + 擴充 | 讀寫 D1 `forum_posts` / `forum_replies` | 保留既有 `privacy_needs` / `co_action` 資料，擴充 `post_type`、`issue_slug`、`verified` 等欄位 |
| `/robots.txt` | 保留並補 `/sitemap.xml` | 靜態 / Route Handler | 保留 Cloudflare Content Signals 聲明，新增自動生成 `sitemap.xml` |

---

## 4. 資料庫演進策略（D1 Additive Migration）

不重建資料庫，直接在既有 `wonderland-ngo-community` 執行向後相容遷移：

1. **`db/migrations/001_init_core_and_points_ledger.sql`**（使用 `CREATE TABLE IF NOT EXISTS` 與 `ALTER TABLE ... ADD COLUMN`）：
   - **擴充既有表**：
     - `forum_posts` 新增 `post_type` (`discussion | scam_report | poll | co_edit`)、`issue_slug`、`bounty_points`、`verified` (`0/1`)、`tags_json`
     - `volunteers` 新增 `task_id`、`participation_mode`、`hours_commitment`、`skills_json`
   - **新增核心表**：
     - `scam_reports`：去識別化 AI 詐騙樣本通報（強制經 `piiSanitizer.ts` 檢查與遮罩）
     - `volunteer_tasks` & `volunteer_assignments`：任務牆與義工護照（`VolunteerPassport`）
     - `user_wallet_profile`：雙軌制（`reputation_score` 不可轉讓聲譽值 vs. `points_balance` 雙邊點數 `WonderPoints`），預留 `kyc_level`、`external_wallet_address`、`taius_coin_bridge_enabled`（預設 `0`）
     - `points_ledger_entry`：**不可變複式記帳表（Append-Only）**，嚴禁直接 `UPDATE` 餘額；欄位涵蓋 `side` (`NGO_CORE | PARTNER_ECOSYSTEM | FUTURE_TOKEN_BRIDGE`)、`direction` (`CREDIT | DEBIT`)、`amount`、`source_type`、`reference_id`、`status` (`PENDING | SETTLED | REVERSED`)、`settlement_rail` (`INTERNAL_LEDGER | TAIUS_COIN_BRIDGE`)、`external_tx_hash`、`idempotency_key`（防重複入帳／防刷）

---

## 5. 分階段實作與驗證計畫

### Phase 1：專案初始化、Design Tokens、Layout 與首頁 7 大模組
- 建立新重構分支 `feat/ngo-platform-v2`，封存舊靜態檔（移出根目錄或於新分支清理，保留 Git 完整歷史）。
- 初始化 Next.js (App Router) + TypeScript + Tailwind CSS v4 + `vinext` + `wrangler.jsonc`（綁定既有 `DB` / `EMAIL` / `NOTIFY_FROM` 與 Observability）。
- 實作 `src/styles/tokens.css`、`src/config/featureFlags.ts`、`src/config/navigation.ts`、`src/config/hero-issues.json`（5 大議題，Slide 1 鎖定「AI 資訊安全與 AI 詐騙」）。
- 實作雙層 Header（Top Utility Bar 36px + Sticky Navbar 72px 含 Mega Menu 與雙 CTA）、`AllianceFooter` 與首頁 7 大模組（含無障礙鍵盤／滑動／懸停暫停之 `HeroIssueCarousel`）。
- 實作 Middleware 301 重導向層（10 個產品轉址 + 舊頁轉址）。
- **驗收**：`npm run build` + `tsc --noEmit` 零錯誤；375px / 768px / 1440px 響應式無水平溢位；輪播預設 Slide 1 與 5 議題頁籤切換正常。

### Phase 2：三大核心功能與防詐通報頁
- `/issues`、`/issues/ai-security-anti-fraud`（含 `AudienceSwitcher` 雙受眾切換 + 底部自動聚合關聯論壇與任務）、`/issues/[slug]`。
- `/forum`（三欄佈局、4 種結構化發文類型、Verified 徽章）與 `/forum/groups`（工作小組）。
- `/volunteer`（遠端／工時／專長即時篩選 + `VolunteerPassport` + 報名表單串接 `/api/volunteer`）。
- `/report-scam` + `src/lib/security/piiSanitizer.ts`（前端即時偵測＋API 層二次攔截遮罩台灣身分證字號、手機 `09xx`、市話、銀行帳號、Email）+ `/api/scam-reports`。
- **驗收**：輸入測試手機／身分證觸發 PII 警示與遮罩；三大核心頁面與篩選互動在 375/768/1440px 正常。

### Phase 3：雙邊共用點數複式帳本、D1 遷移與台美幣隔離層
- 完成 `db/migrations/001_init_core_and_points_ledger.sql` 與 `docs/points-ledger-spec.md`。
- 實作 `src/lib/points/ledgerService.ts`（支援 D1 Transaction / Batch 原子寫入與 Local Mock 雙後端）與 `/api/points/ledger`。
- 實作 `src/lib/points/taiusBridgeAdapter.ts` 抽象介面與 Stub + `/api/bridge/taius`（受 `ENABLE_TAIUS_COIN_BRIDGE = false` 嚴格鎖定，回傳 501 / `FEATURE_DISABLED`）。
- 實作 `/points`（可用點數、待審核、不可轉讓聲譽值、Earn / Redeem 分頁、透明帳本明細表、禁用態「連結台美幣錢包（即將推出）」按鈕）。
- **驗收**：所有 Definition of Done 項目通過，含安全檢查（無私鑰邏輯、Flag 關閉時橋接 API 安全攔截）。

---

## 6. 動工前需確認事項

1. **分支與部署保護**：確認在 `feat/ngo-platform-v2` 分支開發，先部署至 Workers Preview URL 驗收，待確認無誤再 merge 到 `main`（避免觸發 Cloudflare Builds 提前覆寫線上 v39）。
2. **框架對接層確認**：預設採 Cloudflare 官方推薦的 **`vinext`**（Next.js App Router on Vite + Cloudflare Workers）；若你明確偏好 `@opennextjs/cloudflare` 請告知。
3. **品牌名稱呈現**：線上 v39 品牌名為「**水月道場・希望之園（Haven of Hope · wonderland.ngo）**」，新版 Header / Footer 預設沿用此品牌識別並升級為國際 NGO 聯盟視覺架構，是否維持此稱謂？
