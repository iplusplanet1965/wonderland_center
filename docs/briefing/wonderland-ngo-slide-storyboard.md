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
5. **Slide 5｜首頁 7 大標準模組設計（創始籌組透明揭露）**
   - HeroIssueCarousel（Slide 1 鎖定 AI 資安與防詐，JSON 驅動）→ 創始籌組狀態帶（NGO 邀請締盟中、義工核准申請中、情資收件驗證中、D1 帳本已上線）→ AI 防詐快篩 → 論壇與籌組中小組 → 義工招募牆 → 點數飛輪 → 發起方與締盟邀請頁尾。
6. **Slide 6｜本期聚焦核心：AI 資訊安全與 AI 詐騙雙受眾專區**
   - 一般民眾：6 題 3 分鐘即時風險自測＋詐騙話術破綻庫＋165「停、查、問」急救包。
   - NGO／企業：6 項資安檢核進度條＋15 分鐘冒名勸募應變 SOP＋白皮書。
7. **Slide 7｜隱私優先防呆：去識別化 AI 詐騙通報站（`/report-scam`）**
   - 前後端雙層 `piiSanitizer`：即時偵測身分證、手機、銀行帳號與 Email，一鍵自動遮罩，同時於帳本登記 `+150 WP (PENDING)`。
8. **Slide 8｜社群行動引擎：三欄聯盟論壇 × 義工招募審核護照**
   - `/forum`：4 類結構化發文＋創始籌組軌道（邀請締盟與申請審核中）＋去識別討論公約。
   - `/volunteer`：30 分鐘遠端微任務篩選牆＋個人 Volunteer Passport；所有義工報名人數與任務認領均誠實標示為「核准申請中（Pending Review）」。
9. **Slide 9｜透明治理核心：雙邊共用點數複式帳本與台美幣合規隔離**
   - 雙軌帳戶：可流通 `WonderPoints` vs. 永不可轉讓 `Reputation`。
   - D1 Append-Only 不可變帳本（Trigger 防刪改）＋ `ENABLE_TAIUS_COIN_BRIDGE = false`（`/api/bridge/taius` 回傳 `501`，核心網站零私鑰接觸）。
10. **Slide 10｜總結與立即行動（Live on Cloudflare Workers）**
    - 全站繁中／英文 100% 同步上線：`https://wonderland.ngo` & `https://wonderland.ngo/?lang=en`
    - 商業科技夥伴：`https://wonderland.expert`
    - 創始邀請與申請中：歡迎各公益團體洽詢締盟、熱心民眾申請成為核准審核中之創始義工，或通報可疑詐騙樣本（`contact@wonderland.ngo`）。

---

## 二、NotebookLM Studio 專用 Prompt（Briefing / Slide Deck / Video Overview）

### Video Overview（3–5 分鐘快速理解導覽影片）Custom Prompt
> 請以「3 分鐘讓初次接觸的 NGO 領袖、捐款人與科技志工快速理解 wonderland.ngo」為目標製作導覽影片，並**嚴格遵守誠實揭露原則**：
> 1. 開場點出 AI 語音克隆與深偽詐騙的急迫性，引出「水月道場・希望之園（wonderland.ngo）」的創始聯盟定位，並**清楚說明目前除發起平台與技術支持夥伴 wonderland.expert 外，其餘公益團體均處於「正在邀請締盟／正在接受申請當中（尚未簽約）」，義工報名與工作小組人數亦皆處於「核准申請當中」**。
> 2. 用清晰邏輯帶過網站版面結構：首頁 7 大模組（聚焦 AI 資安與防詐）、雙受眾自保與 NGO 檢核專區、內建個資自動遮罩的匿名通報站、三欄論壇與 30 分鐘遠端義工護照。
> 3. 精要說明「雙邊共用點數複式帳本」（區分可流通點數與不可轉讓聲譽值、鏈下合規且絕不經手私鑰）。
> 4. 自然點出 **wonderland.ngo（公益聯盟）與 wonderland.expert（隱私科技商業夥伴商城）** 的雙軌分工與支持關係。
> 語氣專業、誠實、有溫度，絕不誇稱已有已簽約 NGO 數量或已核准義工數。
