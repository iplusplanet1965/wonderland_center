# wonderland.ngo（v2.5 水月道場・希望之園）10 頁簡報分鏡與 NotebookLM 導覽腳本

> 更新日期：`2026-12-19`（對齊 Scheme A 雙語 Logo、水月道場深色首頁、12 模板動態牆、真實 Google/Microsoft OAuth、D1 論壇持久化、信用加權治理與 `/admin` 三頁籤閉環審核台）。

## 一、10 頁高管／對外簡報結構（3 分鐘講懂全局）

1. **Slide 1｜封面：水月道場・希望之園（Haven of Hope）**
   - 視覺與識別：Scheme A 統一雙語 Logo（`#0D3B56` + `#0F9D8A` + 白色 `HH`），副標「以幻修真・以界為度・以人為本 / Grounded in Truth · People First」。
   - 核心訊息：用隱私優先的公民科技，串聯一般民眾、NGO 與跨國義工（不誇大初期人數，歡迎理念相同者申請加入）。
2. **Slide 2｜問題與使命：AI 詐騙工業化下的公民防線缺口**
   - 3 大痛點：語音克隆／深偽詐騙量產、中小型 NGO 遭冒名募款與個資外洩、跨領域熱心人才缺乏低門檻協作入口。
3. **Slide 3｜雙軌共生架構：`wonderland.ngo` × `wonderland.expert`**
   - 左軌 `wonderland.ngo`（公益倡議、防詐情資、義工、治理與複式點數核心，`CC BY-SA 4.0`）。
   - 右軌 `wonderland.expert`（隱私安全科技商業商城、承接 10 大產品 301 導流、提供技術與生態支持）。
   - 價值：商業與公益嚴格分帳隔離，同時形成技術與資源正循環。
4. **Slide 4｜全新「水月道場」深色首頁與純圖片動態牆**
   - 左側：`01 / 05` 五大社會議題輪播（AI 資安與防詐固定第一順位，單行不孤字斷行）。
   - 右側：4 排「圓形義工頭像（`v01`–`v12`）× 圓角方形 NGO 徽章」雙軌動態牆，懸停顯示單行狀態、點擊彈出浮動微名片並連動篩選下方模板。
5. **Slide 5｜12 套可認領任務模板牆（D1 動態驅動）**
   - 涵蓋 `microtask`（30 分鐘遠端微任務）、`ngo`（NGO 團體共創）、`forum`（論壇深度拆解）、`group`（常設工作小組）。
   - 登入後認領即綁定 `member_id` 並自動同步 `member_issue_interests` 關注議題。
6. **Slide 6｜本期聚焦核心：AI 防詐雙受眾專區 × 匿名通報站**
   - `/issues/ai-security-anti-fraud`：民眾 6 題即時風險自測與 165「停、查、問」急救包 vs. NGO 資安檢核清單與 15 分鐘應變 SOP。
   - `/report-scam`：雙層 `piiSanitizer` 即時偵測並遮罩身分證、手機、銀行帳號與 Email。
7. **Slide 7｜真實雙 OAuth 會員邊界 + 無 `mailto:` 動態進件通知管線**
   - Google OAuth（`External / In production`，含 `/privacy` Google Limited Use）+ Microsoft Entra ID（`common`，個人與 M365 皆可登入），全站採 PKCE + HS256 JWT HttpOnly Cookie，與辦公雲授權完全隔離。
   - 全站清零 `mailto:` 動作連結 → 統一由站內 3 大動態表單寫入 D1、核發追蹤碼 `WL-2026-XXXX` 並透過 `noreply@wonderland.ngo`（Cloudflare Email Sending）自動寄出確認信與秘書處通知信。
8. **Slide 8｜D1 持久化論壇 × 信用加權新議題治理（`/forum`）**
   - 三欄式看板全面持久化於 Cloudflare D1（`forum_posts` / `forum_post_ext` / `forum_replies`），登入後由後端綁定作者與已認證 NGO 徽章。
   - 信用加權治理門檻由 `governance_config` 動態控管：提案門檻 `200 Credit`、連署門檻 `50 Credit`、升格門檻 `1500 Credit`；並同步結合 FB／IG／YouTube／X 社群導流。
9. **Slide 9｜秘書處 `/admin` 三頁籤閉環審核台 × 不可變複式帳本**
   - 單一工作台（`noindex` + 純記憶體 `ADMIN_API_TOKEN`）串起三條閉環：
     1. **進件與 NGO 認證**：核准即自動授予 `is_verified_ngo` 與初始 `300 Credit` 並寄信通知。
     2. **12 模板認領核發**：核准即冪等寫入 `points_ledger_entry`（`NGO_CORE / CREDIT`）並累加會員 `effective_credit`。
     3. **議題提案升格**：一鍵將達標提案升格寫入 `issue_tracks`。
   - 台美幣隔離端點維持 `ENABLE_TAIUS_COIN_BRIDGE = false`（核心網站零私鑰託管）。
10. **Slide 10｜立即體驗與開放加入（Live on Cloudflare Workers）**
    - 雙語全站：`https://wonderland.ngo`（EN：`?lang=en`，零中文殘留）｜法務頁：`/privacy`、`/terms`
    - 商業夥伴：`https://wonderland.expert`
    - 歡迎理念相同的公益團體與義工夥伴登入報名加入（聯絡備援：`contact@wonderland.ngo`）。

---

## 二、NotebookLM Studio 專用 Prompt（Slide Deck / Video Overview / Briefing Doc）

### Slide Deck / Video Overview Custom Prompt
> 請以「3–5 分鐘讓初次接觸的公益夥伴、捐助人、專業志工與決策者快速看懂 **wonderland.ngo（水月道場・希望之園 / Haven of Hope）v2.5 正式上線版本**」為目標製作簡報與導覽內容：
> 1. **品牌與首頁視覺**：強調全新 Scheme A 雙語 Logo（`水月道場・希望之園 / 以幻修真・以界為度・以人為本`、`Haven of Hope / Grounded in Truth · People First`）與深色沉靜「水月道場」首頁——左側 `01/05` 五大社會議題輪播（聚焦 AI 資訊安全與 AI 詐騙），右側 4 排純圖片義工頭像 × NGO 徽章動態牆（懸停即時狀態、點擊浮動微名片），下方串聯 12 套可認領任務模板。
> 2. **誠實創始定位**：不要編造或強調有多少公益團體或義工人數，清楚傳達「歡迎理念相同的公益團體與義工加入，接受申請中」。
> 3. **真實上線的 Phase 1 治理閉環（核心亮點）**：
>    - 免費雙 OAuth（Google `In production` + Microsoft `common`）與 HS256 JWT HttpOnly Session，與辦公雲授權完全隔離。
>    - 全站清零 `mailto:`，改以動態表單核發 `WL-2026-XXXX` 追蹤碼，由 `noreply@wonderland.ngo` 自動寄送確認信與管理員通知。
>    - D1 持久化三欄式論壇 `/forum` 導入**信用加權治理**（`200` 提案、`50` 連署、`1500` 升格門檻），搭配 Facebook／IG／YouTube／X 社群導流。
>    - 秘書處 `/admin` 三頁籤審核台把「進件與 NGO 認證」、「12 模板認領 → `points_ledger_entry` 複式帳本入帳 + 會員 `effective_credit` 累加」、「提案一鍵升格 `issue_tracks`」完全打通成閉環。
> 4. **雙軌生態與安全邊界**：精要帶出與 `wonderland.expert` 的雙軌協作關係、`/privacy`（Google Limited Use）與 `/terms`（`CC BY-SA 4.0`），以及鏈下點數絕不託管區塊鏈私鑰的原則。
> 語氣沉穩、清晰、自信、有溫度。
