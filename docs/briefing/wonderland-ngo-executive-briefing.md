# wonderland.ngo（水月道場・希望之園 / Haven of Hope）v2.5 全站架構、治理閉環與雙軌生態 Briefing

> **定位一句話**：以國際公民社會標準（對標 CIVICUS、InterAction、Access Now）打造的 **AI 資訊安全與防詐 NGO 聯盟平台**——結合全新「**水月道場・希望之園**」深色沉靜視覺、12 套可認領任務模板、雙 OAuth 會員治理、信用加權議題提案、D1 論壇持久化與不可竄改雙邊點數帳本。  
> **開放參與**：我們歡迎理念相同的公益團體與義工夥伴加入，接受申請中（不虛報或強調初期人數，聚焦理念與協作架構）。  
> **正式網址**：`https://wonderland.ngo`（英文直達：`https://wonderland.ngo/?lang=en`）  
> **商業科技夥伴雙軌**：`https://wonderland.expert`  
> **版本更新日期**：`2026-12-19`（v2.5 完整生產環境閉環版）

---

## 1. 為什麼需要 wonderland.ngo？（核心痛點與解方）

1. **生成式 AI 讓詐騙工業化**：語音克隆（5–10 秒公開聲音就能偽冒親友急難借錢）、Deepfake 深偽視訊、假冒公益組織緊急勸募釣魚信激增，傳統單向宣導海報已跟不上手法演進速度。
2. **中小型 NGO 缺乏資安與個資防護資源**：社福、人權與長照團體常在志工交接、外部表單或使用公有 AI 摘要會議紀錄時，面臨案主個資外洩或遭冒名募款風險。
3. **跨領域熱心人才缺乏低摩擦的微任務入口與可稽核激勵**：工程師、律師、設計師、翻譯想貢獻，卻缺乏 30 分鐘即可啟動的任務模板與透明貢獻紀錄。

**wonderland.ngo 的解方**：「**水月入口 → 雙 OAuth 身分 → 12 模板認領 → 信用加權治理 → 複式帳本結算**」五段式正循環。

---

## 2. 品牌視覺升級：Scheme A 雙語識別 × 水月道場首頁

### 2.1 Scheme A 統一雙語 Logo（Header & Footer 一致，移除 Header 網域字串）
- **圖標**：深海軍藍圓角方塊（`#0D3B56`）+ 翡翠綠角飾（`#0F9D8A`）+ 白色粗體 `HH`（Haven of Hope）。
- **中文識別**：`水月道場・希望之園`／副標 `以幻修真・以界為度・以人為本`
- **英文識別**：`Haven of Hope`／副標 `Grounded in Truth · People First`
- **排版紀律**：Header 專注品牌與行動，不再顯示 `wonderland.ngo` 網域字串（網域統一保留於 Footer 版權宣告）。

### 2.2 全新深色「水月道場」首頁架構（`color-scheme: dark`）
- ** atmospheric 背景**：深海夜空漸層（`#07131F → #0A1929 → #103A40`），搭配金琥珀（`#C8B182`）與玉綠（`#0F9D8A`）視覺層次，支援中英文即時切換（`EN` 模式實測 Zero-CJK 零中文殘留）與桌面 `1280px` / 手機 `375px` 零水平溢位（`overflow-x: clip`）。
- **雙欄 Hero 焦點區**：
  - **左側**：5 大焦點議題輪播（`01 / 05` 單行不孤字斷行），第 1 順位鎖定「**AI 資訊安全與 AI 詐騙防禦行動**」，其餘涵蓋`數位隱私與資料主權`、`高齡防詐守護`、`假訊息查核與媒體識讀`、`跨國公民科技與開放協作`。
  - **右側（升級版純圖片動態牆）**：4 排「圓形義工頭像（`v01.jpg`–`v12.jpg`）× 圓角方形 NGO 識別徽章」交錯雙軌跑馬燈，搭配漸層遮罩；滑鼠懸停顯示單行即時狀態，點擊彈出**浮動微名片 Popover**（顯示角色、參與方式與一鍵篩選對應議題模板）。
- **12 套可認領任務模板牆（4 大參與模式 × 視覺差異化標籤）**：
  - `microtask`（30 分鐘遠端微任務）、`ngo`（NGO 團體共創／健檢支持）、`forum`（論壇深度拆解／懸賞）、`group`（常設專題工作小組）。
  - 模板與議題由 Cloudflare D1 `issue_tracks`（5 軌）與 `task_templates`（12 筆）動態驅動（`GET /api/v1/homepage`）。

---

## 3. 雙軌共生架構：wonderland.ngo × wonderland.expert

| 維度 | **wonderland.ngo（公益聯盟前台）** | **wonderland.expert（隱私科技商城）** |
| --- | --- | --- |
| **角色定位** | 水月道場・希望之園（Haven of Hope）國際 NGO 聯盟平台 | 隱私安全科技商業商城與技術支持夥伴 |
| **核心內容** | 水月首頁、12 任務模板牆、AI 防詐雙受眾急救包、D1 論壇與信用加權治理、複式點數帳本、秘書處 `/admin` 審核台 | 承接 10 大隱私／數位守護產品線（`OrbiLocale`, `CipherCircle`, `VeilProof`, `HEShell`, `Encrymind`, `Slash123`, `Slash104`, `EternalMemory`, `AdvanceCare`, `SeniorTravel`） |
| **導流與邊界** | 保留歷史產品路徑 HTTP `301` 導向 `wonderland.expert`；公益內容採 `CC BY-SA 4.0`，點數採鏈下複式記帳且絕不託管區塊鏈私鑰 | 獨立處理商業產品展示、結帳與企業服務交付，與公益資料嚴格分帳與隔離 |

---

## 4. Phase 1 生產級閉環架構（2026-12-19 全面上線）

### 4.1 雙 OAuth 2.0 / OIDC 真實登入 + HS256 JWT HttpOnly Cookie
- **完全隔離內部辦公雲授權**：前台會員登入僅要求最小權限（`openid email profile`），不儲存密碼、不要求採購 Google Workspace 或 M365 授權。
- **Google OAuth（`External / In production`）**：已上線並綁定 `/privacy`（含 Google API **Limited Use** 聲明）與 `/terms`，Data access 驗證 **Not required**，任何外部 Gmail / Google 帳號皆可直接登入。
- **Microsoft Entra ID OAuth（`common`）**：已於 `wonderlandngo.onmicrosoft.com` 建立 `wonderland-ngo-portal`，支援任何個人 Microsoft 帳戶與 NGO M365 組織帳號。
- **安全性實作**：純 Web Crypto API 實作 PKCE S256、`state` + `nonce` 防偽 Cookie（10 分鐘效期）、`wonderland_member` **HS256 JWT HttpOnly Session Cookie**（`SameSite=Lax`、`Secure`、30 天效期），正式環境停用未授權 `POST` 登入（回傳 `405`），未簽章 raw cookie 一律拒收。

### 4.2 站內動態申請表單（清零 `mailto:`）+ Cloudflare Email Sending 通知管線
- **全站移除所有 `mailto:` 動作連結**（僅於 Footer 保留純文字備用信箱 `contact@wonderland.ngo`）。
- 統一改由動態表單引擎（D1 `form_definitions` + `intake_submissions`）驅動 3 大表單：`individual_join`（個人義工加入）、`ngo_onboarding`（NGO 整團進駐）、`issue_proposal`（新議題提案）。
- 送出即產生唯一追蹤碼（`WL-2026-XXXX`），並透過 **Cloudflare Email Sending**（`env.EMAIL.send()`，寄件人 **`noreply@wonderland.ngo`**）自動寄送：
  - **申請者**：中英雙語確認信（含追蹤碼、狀態與論壇／首頁連結）。
  - **秘書處（`NOTIFY_TO`）**：進件通知信（HTML 全面跳脫、`pii_sensitive` 欄位強制遮罩不外洩原始個資）。

### 4.3 D1 論壇持久化與信用加權治理（`/forum`）
- **D1 Additive Sidecar 持久化（Migration `004`）**：`forum_posts` / `forum_post_meta` / `forum_post_ext` / `forum_replies` / `forum_reply_meta`，SSR 動態直讀 D1，Worker 重啟零資料遺失。
- **未登入唯讀、登入實名／組織綁定**：未登入發文或回覆回傳 `401`；登入後作者名稱、`org_name` 與 `verified` 徽章（僅認 `is_verified_ngo`）皆由後端 Session 強制綁定。
- **信用加權新議題治理（動態讀取 `governance_config`）**：
  - `min_credit_to_propose = 200`（發起新議題提案門檻）
  - `min_credit_to_endorse = 50`（論壇連署門檻，每人每提案限 1 次）
  - `promotion_weight_threshold = 1500`（達標後轉為 `ready_for_review` 待升格複核）
- **多管道社群導流**：同步於 **Facebook、Instagram、YouTube、X（x.com）** 陸續推出公開社群，結合官網 OAuth 申請加入。

### 4.4 完整數據閉環：12 模板認領 → 帳本結算 → `/admin` 三頁籤審核工作台
- **端對端資料流**：
  1. 會員 OAuth 登入 → 認領 12 任務模板 → 自動寫入 `task_claims`（綁定 `member_id`）並同步 **`member_issue_interests`**。
  2. 提交成果交付（`/api/v1/claims/[claim_id]/submit`）。
  3. 秘書處進入 **`/admin`（`noindex`、純記憶體 `ADMIN_API_TOKEN` 解鎖）** 三頁籤審核工作台：
     - **Tab 1｜進件與 NGO 認證**：查閱 `intake_submissions`，核准 `ngo_onboarding` 時**自動授予 `is_verified_ngo = 1` 與 `ngo_initial_credit`（300 Credit，限一次）**並寄出結果信。
     - **Tab 2｜12 模板認領與點數核發**：核准後以冪等鍵 `claim-approve:<id>` 寫入 **`points_ledger_entry`**（`NGO_CORE / CREDIT / VOLUNTEER_TASK_VERIFIED`），同步累加 **`members.effective_credit`**，顯示帳本憑證並直連 `/points#ledger`。退回時設為 `revision_requested`。
     - **Tab 3｜議題提案升格**：查看加權進度條，一鍵將提案升格寫入 **`issue_tracks`**（`status = promoted`）並寄送結果通知給提案人。

---

## 5. 全站路由一覽（含法務與後台）

| 路由 | 核心定位 |
| --- | --- |
| `/` | 水月道場・希望之園深色首頁（Scheme A Logo + 5 議題輪播 + 4 排動態牆 + 12 模板牆） |
| `/issues`、`/issues/ai-security-anti-fraud`、`/issues/[slug]` | 5 大議題總覽與 AI 資安雙受眾自測／NGO 應變 SOP 專題 |
| `/forum`、`/forum/groups` | D1 持久化三欄式論壇、信用加權議題提案與連署、專題工作小組 |
| `/volunteer` | 遠端微任務篩選牆與義工護照 |
| `/report-scam` | 匿名去識別 AI 詐騙通報站（雙層 `piiSanitizer` 自動遮罩） |
| `/points` | 雙邊共用點數中心、不可變複式帳本明細與台美幣隔離端點（Feature Flag 鎖定 `501`） |
| `/privacy`、`/terms` | 雙語隱私權政策（含 Google Limited Use）與服務條款（`CC BY-SA 4.0`） |
| `/admin` | 秘書處三頁籤閉環審核工作台（`noindex` + `ADMIN_API_TOKEN` 純記憶體驗證） |

---

## 6. 技術底座與驗證狀態
- **部署平台**：Next.js App Router + `vinext` + Cloudflare Workers（`wonderlandcenter`）+ Cloudflare D1（`wonderland-ngo-community`，23 張資料表，Migration `001`–`004`）+ Cloudflare Email Sending（`wonderland.ngo` / `wonderland.expert` 皆已啟用）。
- **品質與合規**：
  - 全站中英雙語零中文殘留（EN 實測 `cjkLeakCount = 0`）。
  - 桌面 `1280×800` 與手機 `375×812` 全主要頁面 `0px` 水平溢位。
  - 核心網站採**非託管硬性邊界**，絕不生成、儲存或經手任何區塊鏈私鑰。
