# wonderland.ngo 10 頁簡報分鏡與 NotebookLM 導覽腳本

## 一、10 頁高管／對外簡報結構（3 分鐘講懂全局）

1. **Slide 1｜封面：水月道場・希望之園（wonderland.ngo）**
   - 副標：國際標準公民社會與 AI 防詐 NGO 聯盟平台
   - 核心訊息：用隱私優先的公民科技，串聯一般民眾、NGO 與跨國義工。
2. **Slide 2｜問題與使命：AI 詐騙工業化下的公民防線缺口**
   - 3 大痛點：語音克隆／深偽詐騙量產、中小型 NGO 遭冒名募款與個資外洩、跨領域熱心人才缺乏低門檻協作入口。
3. **Slide 3｜雙軌共生架構：`wonderland.ngo` × `wonderland.expert`**
   - 左軌 `wonderland.ngo`（公益倡議、防詐情資、義工與複式點數核心，CC BY-SA 4.0）
   - 右軌 `wonderland.expert`（隱私安全科技商城、承接 10 大產品 301 導流、提供技術與公益生態支持）
   - 價值：商業與公益邊界清晰、合規隔離，同時形成技術與資源正循環。
4. **Slide 4｜全站資訊架構與雙層導覽（30 秒看懂 9 大路由）**
   - Top Utility Bar（快訊、`Ctrl+K` 搜尋、`繁中 / EN` 零殘留雙語、點數快覽）＋ Sticky Mega Menu（5 主選單＋雙 CTA）
   - 5 大主線：焦點議題、聯盟論壇、義工招募、點數生態、快速通報。
5. **Slide 5｜首頁 7 大標準模組設計（JSON 驅動焦點切換）**
   - HeroIssueCarousel（Slide 1 鎖定 AI 資安與防詐，JSON 驅動）→ 開放參與入口帶（歡迎公益夥伴與義工申請加入、匿名情資、複式帳本）→ AI 防詐快篩 → 論壇與小組 → 義工牆 → 點數飛輪 → 夥伴與社群頁尾。
6. **Slide 6｜本期聚焦核心：AI 資訊安全與 AI 詐騙雙受眾專區**
   - 一般民眾：6 題 3 分鐘即時風險自測＋詐騙話術破綻庫＋165「停、查、問」急救包。
   - NGO／企業：6 項資安檢核進度條＋15 分鐘冒名勸募應變 SOP＋白皮書。
7. **Slide 7｜隱私優先防呆：去識別化 AI 詐騙通報站（`/report-scam`）**
   - 前後端雙層 `piiSanitizer`：即時偵測身分證、手機、銀行帳號與 Email，一鍵自動遮罩，同時於帳本登記 `+150 WP (PENDING)`。
8. **Slide 8｜社群行動引擎：三欄聯盟論壇 × 社群導流 × 義工護照**
   - `/forum`：左欄 4 大主題看板、中欄 4 類結構化發文（討論／通報／投票／共筆）＋PII 防護、右欄專題工作小組。
   - 外部社群導流：陸續於 **Facebook、Instagram、YouTube、X（x.com）** 推出社群，加入時同步申請帳號、審核通過後進入論壇與工作小組。
   - `/volunteer`：30 分鐘遠端微任務篩選牆＋義工護照；歡迎理念相同的義工與公益團體申請加入。
9. **Slide 9｜透明治理核心：雙邊共用點數複式帳本與台美幣合規隔離**
   - 雙軌帳戶：可流通 `WonderPoints` vs. 永不可轉讓 `Reputation`。
   - D1 Append-Only 不可變帳本（Trigger 防刪改）＋ `ENABLE_TAIUS_COIN_BRIDGE = false`（`/api/bridge/taius` 回傳 `501`，核心網站零私鑰接觸）。
10. **Slide 10｜總結與立即行動（Live on Cloudflare Workers）**
    - 全站繁中／英文 100% 同步上線：`https://wonderland.ngo` & `https://wonderland.ngo/?lang=en`
    - 商業科技夥伴：`https://wonderland.expert`
    - 歡迎認同理念的義工與公益團體申請加入（官網或陸續上線之 FB／IG／YouTube／X 社群，聯絡：`contact@wonderland.ngo`）。

---

## 二、NotebookLM Studio 專用 Prompt（Briefing / Slide Deck / Video Overview）

### Video Overview（3–5 分鐘快速理解導覽影片）Custom Prompt
> 請以「3–5 分鐘讓初次接觸的公益夥伴、民眾與專業志工快速看懂 wonderland.ngo 核心價值與架構」為目標製作導覽影片：
> 1. 開場直接點出 AI 語音克隆與深偽詐騙的急迫性，引出「水月道場・希望之園（wonderland.ngo）」的聯盟使命——歡迎認同理念的公益團體與義工加入，接受申請中（**不要花篇幅去強調有多少團體或多少義工人數，把時間留給產品架構與實質內容**）。
> 2. 具體介紹全站版面與核心功能：首頁 7 大模組（聚焦 AI 資安與防詐）、雙受眾自保與 NGO 檢核專區、內建個資自動遮罩的匿名通報站。
> 3. **重點介紹聯盟論壇架構與社群推廣模式**：說明三欄式論壇（4 大主題看板、4 類結構化發文：一般討論／詐騙通報／投票／共筆、專題工作小組），以及聯盟如何陸續在 **Facebook、Instagram、YouTube、X（x.com）** 推出公開社群，讓認同理念的成員在加入社群時同步申請帳號、經審核通過後進入論壇與義工護照深度協作。
> 4. 精要說明「雙邊共用點數複式帳本」（區分可流通點數與不可轉讓聲譽值、鏈下合規且零私鑰託管），並自然帶出與 **wonderland.expert** 隱私科技商業商城的雙軌支持關係。
> 語氣自然、自信、有溫度、節奏明快。
