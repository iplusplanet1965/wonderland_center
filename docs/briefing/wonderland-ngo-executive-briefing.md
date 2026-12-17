# wonderland.ngo（水月道場・希望之園 / Haven of Hope）全站架構與雙軌生態 Briefing

> **定位一句話**：以國際公民社會標準（對標 CIVICUS、InterAction、Access Now）打造的 **AI 資訊安全與防詐 NGO 聯盟平台**——把「一般民眾自保」、「NGO 組織防禦」、「跨國遠端義工」與「不可竄改雙邊公益點數」整合成一個零門檻、隱私優先、繁中／英文雙語原生運作的開放基礎設施。  
> **正式網址**：`https://wonderland.ngo`（英文直達：`https://wonderland.ngo/?lang=en`）  
> **商業科技夥伴雙軌**：`https://wonderland.expert`

---

## 1. 為什麼需要 wonderland.ngo？（核心痛點與解方）

1. **生成式 AI 讓詐騙工業化**：語音克隆（5–10 秒公開聲音就能偽冒親友急難借錢）、Deepfake 深偽視訊、假冒公益組織緊急勸募的釣魚信激增，傳統單向宣導海報已跟不上手法演進速度。
2. **中小型 NGO 缺乏資安與個資防護資源**：社福、人權與長照團體常在志工交接、外部表單或使用公有 AI 摘要會議紀錄時，面臨案主個資外洩或遭冒名募款的危機。
3. **跨領域熱心人才缺乏「30 分鐘可投入」的微任務入口與透明激勵**：工程師、律師、設計師、翻譯想幫忙，卻沒有低摩擦的協作管道，也沒有可稽核的公益貢獻紀錄。

**wonderland.ngo 的解方**：「**情報共享 → 雙受眾工具 → 微任務行動 → 複式點數正循環**」四合一平台。

---

## 2. 雙軌共生架構：wonderland.ngo × wonderland.expert

本生態刻意將「公益倡議核心」與「商業隱私科技產品」拆為雙網域、雙軌協作（兩者共用理念、嚴格分帳與合規隔離）：

| 維度 | **wonderland.ngo（公益聯盟前台）** | **wonderland.expert（隱私科技商城）** |
| --- | --- | --- |
| **角色定位** | 水月道場・希望之園（Haven of Hope）國際 NGO 聯盟平台 | 隱私安全科技商業商城與技術支持夥伴 |
| **核心內容** | AI 防詐情資庫、雙受眾急救包、聯盟論壇與工作小組、遠端義工任務牆、雙邊點數複式帳本 | 承接 10 大隱私／數位守護產品線（`OrbiLocale`, `CipherCircle`, `VeilProof`, `HEShell`, `Encrymind`, `Slash123`, `Slash104`, `EternalMemory`, `AdvanceCare`, `SeniorTravel`） |
| **技術與導流銜接** | `wonderland.ngo` 入口層保留全部 10 個舊產品路徑 HTTP `301` 永久導向 `wonderland.expert/<Product>/`，確保歷史連結零斷鏈；導覽與頁尾均設有跨軌入口 | 作為「隱私安全科技支持夥伴」，提供技術底層與公益生態資源，支撐聯盟點數雙邊兌換與長期永續營運 |
| **合規與信任邊界** | 公益內容採 CC BY-SA 4.0 開放授權，通報強制去識別化，點數採鏈下複式記帳且絕不託管區塊鏈私鑰 | 獨立處理商業產品展示、結帳與企業服務交付，不與公益資料混用 |

---

## 3. 全站版面結構與資訊架構（Information Architecture）

### 3.1 雙層無障礙 Header（WCAG 2.1 AA）
- **Top Utility Bar（36px，Trust Navy 深藍）**：
  - 左側：即時「本期快訊」跑馬燈（直達 AI 語音克隆與深偽防詐急救包 v2.1）。
  - 右側：`Ctrl+K` 全站快速搜尋彈窗、`繁中 / EN` 全站即時雙語切換（Cookie + LocalStorage + `?lang=en` SSR 零閃爍）、義工點數餘額快覽（`WonderPoints`）、帳戶狀態切換。
- **Primary Sticky Navbar（72px，固定置頂）**：
  - 5 大主選單 Mega Menu（懸停／鍵盤可展開，含焦點指引卡）：`焦點議題 (Issues)`、`聯盟論壇 (Forum)`、`義工招募 (Volunteer)`、`點數生態 (Points)`、`關於聯盟 (About)`。
  - 右側雙高轉換 CTA：描邊警示紅「**通報可疑 AI 詐騙**（`/report-scam`）」＋實心行動珊瑚橘「**加入義工**（`/volunteer`）」。

### 3.2 首頁 7 大標準模組（由上至下，30 秒讀懂全局）
1. **HeroIssueCarousel（核心焦點議題輪播）**：
   - 資料驅動自 `src/config/hero-issues.json`，**Slide 1 鎖定「AI 資訊安全與 AI 詐騙防禦行動」**，右側搭配即時協作數據卡（已驗證情資、開放義工任務、運作小組）。
   - Slide 2–5 涵蓋：`數位隱私與資料主權`、`高齡防詐守護`、`假訊息查核與媒體識讀`、`跨國公民科技與開放協作`。
   - 支援底部 5 顆互動頁籤、左右切換、鍵盤方向鍵、滑鼠懸停暫停與手機滑動；日後切換「本期聚焦議題」只需調整 JSON 順序，無須改程式。
2. **ImpactMetricsStrip（影響力關鍵指標帶）**：4 欄等寬數字（`tabular-nums`）呈現聯盟夥伴數（42 個）、活躍跨領域義工（1,280+ 位）、已拆解 AI 詐騙手法（342 件）、累計流通公益點數（184,600 WP）。
3. **AiFraudQuickStation（AI 防詐快篩與緊急通報站）**：3 欄分流卡——最新高風險警報、3 分鐘防詐自測與急救包、30 秒匿名提供可疑案例。
4. **ForumGroupsPreview（論壇熱議 × 工作小組）**：左 7 欄顯示置頂討論、Verified 已驗證拆解與點數懸賞；右 5 欄顯示 3 大專題工作小組人數與加入入口。
5. **VolunteerPreviewWall（遠端微任務義工牆）**：3 欄任務卡標註線上／實體、預估工時、技能標籤與完成可得點數。
6. **PointsBridgeBanner（雙邊點數 3 步驟飛輪）**：公益貢獻 → 複式帳本驗證累點 → 生態兌換／專案投票與未來台美幣合規預留。
7. **AllianceFooter（夥伴牆與透明治理宣告）**：6 大協作夥伴（含 `wonderland.expert`）、個資去識別與非託管私鑰宣告、CC BY-SA 4.0 年報與聯絡窗口。

### 3.3 全站 9 大核心頁面與互動亮點
| 路由 | 核心價值與互動設計 |
| --- | --- |
| `/` | 7 大標準模組首頁，一眼掌握聯盟焦點與四大行動入口 |
| `/issues` | 五大公民倡議總覽目錄 |
| `/issues/ai-security-anti-fraud` | **雙受眾切換器（AudienceSwitcher）**：Tab 1「一般民眾自保專區」提供 6 題即時風險計分自測＋詐騙話術庫＋165「停、查、問」口訣；Tab 2「NGO／企業決策者專區」提供資安檢核進度條＋15 分鐘冒名勸募應變 SOP＋白皮書；底部自動聚合關聯論壇與任務 |
| `/issues/[slug]` | 通用議題詳情模板（推動時間軸＋關聯討論與任務） |
| `/forum` | **三欄式聯盟論壇**：左欄看板與 Verified 篩選、中欄 4 類結構化發文器（一般討論／詐騙通報／議題投票／共筆提案）與即時回覆、右欄已驗證貢獻榜與去識別討論公約 |
| `/forum/groups` | 常設跨組織專題工作小組（AI 詐騙拆解實驗室、NGO 隱私義診團、高齡防詐教案組、法律法遵組） |
| `/volunteer` | **多維度即時篩選牆**（遠端／實體／混合 × 30 分鐘微任務／每週 2–4 小時／專案制 × 5 大專長）＋ **Volunteer Passport（義工護照）**即時追蹤認領任務、時數與點數 |
| `/report-scam` | **匿名去識別 AI 詐騙通報站**：前後端雙層 `piiSanitizer` 即時偵測台灣身分證、手機、市話、銀行帳號與 Email，主動警示並支援「一鍵自動遮罩」，送出同步寫入 `+150 WP (PENDING)` 帳本分錄 |
| `/points` | **雙邊共用點數中心**：區分「可用 WonderPoints」、「審核中點數」與「永不可轉讓聲譽值（REP）」；支援 Earn / Redeem 專案投票分配、不可變複式帳本明細與台美幣 `ENABLE_TAIUS_COIN_BRIDGE = false` 安全隔離探針（實測回傳 `HTTP 501 FEATURE_DISABLED`） |

---

## 4. 視覺系統與工程底層亮點（一句話讓專業人士放心）

- **色彩與可讀性**：Trust Navy (`#0F3D5E`) 建立機構公信力、Action Coral (`#D95D39`) 引導公益轉換、Alert Crimson (`#B91C1C`) 專用於詐騙風險警示、Eco Teal (`#0D9488`) 標記點數與 Verified 徽章；全站通過 WCAG 2.1 AA 對比與 375px／768px／1440px 零水平溢位實測。
- **全站原生雙語**：繁中／英文 100% 同步（全 9 條路由英文模式實測 Zero-CJK 零殘留中文字）。
- **雲端與帳本安全**：建構於 Next.js App Router + `vinext` + Cloudflare Workers + Cloudflare D1（SQLite Trigger 鎖死 `points_ledger_entry` 禁止刪除與竄改核心金額）；核心站點採**非託管硬性邊界**，絕不生成、儲存或經手任何區塊鏈私鑰。
