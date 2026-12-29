# CMD-2026-12-29-002｜[VISUAL] 水月蜂群視覺品牌指南、6 蜂種徽章與六大平台圖卡規範

- 發出：打詐蜂群計畫總指揮大腦（業主已核可｜Wave 1 正式生效）
- 時間：2026-12-29T20:38:00+08:00
- 波次：Wave 1（視覺母體與資產規格）
- 優先級：P0（Wave 2 社群產圖與影音前置依賴）
- 目標戰隊：`VISUAL`
- 執行方式：獨立 Chat Session 或定時巡檢 Agent（純視覺規劃與提示詞規範，**嚴禁修改 `src/`、`db/` 或 `.github/workflows/`**）
- 參考輸入：
  - `campaign/BRIEF_MASTER.md`
  - `campaign/SOCIAL_REGISTRY.md`
  - 唯讀現況視覺參考：`public/images/watermoon/` 目錄資產命名風格（延續水月美學）

---

## 一、任務背景與目標

「打詐蜂群計畫」需要一套橫跨官網 Hero、6 大蜂種卡片、六大社群平台（FB / IG / Threads / X.com / LINE 群組 / YouTube）與 OG 分享預覽圖的**統一視覺母體（Visual System）**。
視覺方向必須擺脫傳統資安「暗黑駭客、骷髏、螢光綠亂碼」的恐嚇感，延續 `wonderland.ngo` 既有的**「水月美學（Water-Moon Aesthetic）」**——深海夜藍 × 月光暖金 × 護盾青綠 × 行動暖橘——讓每位民眾與長輩看到圖卡的第一直覺是：**冷靜、可靠、溫暖、有質感、值得轉傳給家人**。

---

## 二、具體交付清單（輸出至 `campaign/deliverables/visual-brand-kit-and-asset-spec.md`）

1. **水月蜂群視覺識別規範（Brand Kit）**
   - 完整色票使用比例建議（背景／卡片／強調／警報克制原則，確保 WCAG 2.1 AA 對比度）。
   - 字體階層與最小字級規定（區分一般社群版 vs **高齡友善 16pt+ 大字版**）。
   - 固定視覺錨點規則：左上角「水月盾牌＋蜂種徽章」、右下角 `wonderland.ngo` 短網址／QR 安全區規範。
   - 禁忌視覺清單（Don'ts：禁止恐嚇紅字滿版、禁止駭客兜帽骷髏、禁止真實受害者臉孔、禁止任何閉源技術架構圖洩漏）。
2. **Hero 旗艦第 0 幀主視覺規範與生成提示詞（ZH-TW / EN Alt Text + Prompt）**
   - 桌面版 `16:9`（建議 `1600×900`）與手機安全裁切區（置中構圖避免文字被切）。
   - 視覺意象：水月夜空與金色漣漪之上，代表不同領域的溫暖微光／六角蜂巢盾牌有序匯聚，守護長輩與社區家庭的平靜光景。
   - 提供可重複執行的高品質 AI 生圖 Prompt（含負面提示詞 Negative Prompt）與無障礙 Alt 文案（ZH-TW 與原生 EN）。
3. **6 大防詐蜂種徽章與角色插畫提示詞（6 Swarm Role Assets）**
   - 針對 `scout`（偵查蜂）、`analyst`（拆解蜂）、`creator`（轉譯蜂）、`verifier`（查核蜂）、`medic`（義診工程蜂）、`beacon`（社區引導蜂）：
     - 定義各自的主輔助色（對齊官網 `tag_tone` 色系）、幾何徽章符號隱喻、卡片視覺風格。
     - 每種蜂附上獨立的生圖 Prompt、Negative Prompt、`1:1` 徽章裁切規範，以及 ZH-TW／EN Alt 文案。
4. **六大社群平台可重複套用圖卡版型規範（Reusable Templates）**
   - **Facebook**：`1200×630` 橫式主圖與 `1080×1080` 4–6 張懶人包 Carousel 結構（封面／痛點／3 步驟拆解／官網 CTA）。
   - **Instagram**：`1080×1350`（4:5 滑動輪播）版面格線與 `1080×1920` Reels 封面安全區規範。
   - **Threads & X.com**：`1200×675`（16:9 資訊圖卡），確保在深色與淺色介面皆清晰可讀。
   - **LINE 群組（核心高齡轉傳武器）**：`1080×1080` **「早安防詐大字卡」**母版（強制 WCAG 2.1 AA 高對比、字體放大、底部留「停・查・問＋165」三步提醒框，溫暖晨光金配深藍或柔米底，不帶廣告感）。
   - **YouTube**：`1280×720` 長片縮圖版型（大字 6 字內＋人物／物體留白）與 `1080×1920` Shorts 雙語字幕安全區。
5. **Open Graph（OG）分享預覽圖規範與資產交付命名表**
   - 首頁主 OG 卡（`1200×630`）與 6 張蜂種深連結 OG 卡（`/?role=<code>`）的文案插槽、安全邊界與視覺層級。
   - 制定未來經業主核准後可直接落地 `public/images/campaign/` 的檔案命名表（如 `hero-swarm-launch.webp`、`role-scout.webp`、`og-home-zh.jpg`、`og-home-en.jpg`）與檔案大小預算（建議 WebP/JPG 控制在 `180KB` 以下以兼顧行動網路與效能）。

---

## 三、行銷紅線（必檢 7 項）

交付前須逐項自檢並於檔頭與回報檔註明 PASS：
1. 零商業方案價格、硬體商品圖、投資人簡報元素。
2. 零閉源演算法與後台架構細節洩漏。
3. 圖卡與版型規範中零 `mailto:` 連結。
4. 零真實人物姓名／受害者個資（一律採用示意插畫、抽象幾何或去識別範例）。
5. 零代幣漲跌或區塊鏈私鑰意象。
6. 誠實起跑口徑（不放虛構人數勳章如「10 萬人已加入」）。
7. 中英文嚴格隔離（所有 EN Prompt、EN 標籤與 EN Alt 文案零 CJK 中文字元滲漏）。

---

## 四、驗收標準（Definition of Done）

1. 交付檔存在於 `campaign/deliverables/visual-brand-kit-and-asset-spec.md` 且完整涵蓋上述 5 大章節。
2. 6 大蜂種命名與代碼與 `campaign/BRIEF_MASTER.md` 完全一致。
3. 六大社群平台圖卡皆有明確像素尺寸、安全邊界、版面結構與字級規定（含 LINE 高齡 16pt+ 大字卡規範）。
4. 資產命名表清楚對應未來 `public/images/campaign/` 路徑與效能預算（但本次任務**不**直接寫入 `public/`）。
5. 回報檔已寫入 `campaign/status/2026-12-29-002-visual-brand-kit-and-asset-spec-STATUS.md`。
