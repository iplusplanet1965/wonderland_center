# CMD-2026-12-29-001｜[WEB-HERO] 官網首屏（Hero 第 0 幀）、6 大蜂種分流與 Tier 0 破冰模板行銷規格

- 發出：打詐蜂群計畫總指揮大腦（業主已核可｜Wave 1 正式生效）
- 時間：2026-12-29T20:38:00+08:00
- 波次：Wave 1（官網門面與模板地基）
- 優先級：P0（Wave 2 社群導流前置依賴）
- 目標戰隊：`WEB-HERO`
- 執行方式：獨立 Chat Session 或定時巡檢 Agent（純行銷企劃，**嚴禁修改 `src/`、`db/` 或 `.github/workflows/`**）
- 參考輸入：
  - `campaign/BRIEF_MASTER.md`
  - `campaign/SOCIAL_REGISTRY.md`
  - 唯讀現況盤點：`src/components/home/WaterMoonHero.tsx`、`src/components/home/WaterMoonHomepage.tsx`、`src/components/layout/AllianceFooter.tsx`、`src/config/swarmMetadataSeedData.ts`、`src/config/templateSeedData.ts`

---

## 一、任務背景與目標

目前 `wonderland.ngo` 首頁雖已具備五議題輪播與 12 組基礎模板，但外部社群冷流量進站時面臨四個轉換缺口：
1. 首屏平權輪播 5 個通用議題，缺少明確的「打詐蜂群計畫創始招募」旗艦聚焦入口。
2. 模板牆藏住了最具歸屬感的「6 大蜂種角色認同」。
3. 缺乏 5–15 分鐘即可完成的 **Tier 0 破冰微任務**（新手蜂首單）。
4. 社群入口區仍停留在「FB/IG/YT/X 陸續推出」，缺少 **Threads** 與 **LINE 群組** 且尚未對齊統一的 6 管道雙向導流。

本命令要求產出一份**純行銷、雙語完整（ZH-TW 與原生 EN 分離）**的官網門面與模板升級規格書，作為 Wave 2 社群戰隊與後續前端工程導入的單一事實來源。

---

## 二、具體交付清單（輸出至 `campaign/deliverables/web-hero-and-template-spec.md`）

1. **Hero 旗艦第 0 幀（Campaign Lead Slide 0）完整雙語文案與配置**
   - 繁中／英文主標、副標、頂部狀態徽章（誠實標註創始群蜂招募期，不虛構人數）。
   - 3 格誠實指標卡（Open-Enrollment 狀態語氣，如「開放招募／6 大蜂種」、「5–15 分鐘起／破冰首單」、「純鏈下帳本／透明可稽核」）。
   - 雙 CTA 按鈕文案與錨點目標：主 CTA（找到我的蜂種任務）與次 CTA（NGO／社區據點整團入列）。
   - 右側流動頭像牆頂部圖例與點擊微名片（Popover）改版文案：賦予「6 大防詐蜂種編隊（創始席次開放中）」敘事，並對應一鍵篩選邏輯描述。
2. **快速回應列與「6 題『停、查、問』深偽自測」轉化鉤子文案**
   - 補齊自測彈窗底部的行動轉化區塊文案（ZH-TW／EN），引導完成自測的訪客直接跳轉並認領 1 張 Tier 0 破冰新手模板。
3. **模板牆上方「6 大蜂種角色選擇器（Swarm Role Selector）」UX 與文案規格**
   - 針對 `scout`、`analyst`、`creator`、`verifier`、`medic`、`beacon` 6 個角色撰寫卡片標題、15 字內短召喚句、適合誰（Tag）、篩選後空白／導引提示，以及對應 URL 著陸參數（`/?role=<code>` 與 `/?lang=en&role=<code>`）。
4. **3 組全新 Tier 0 破冰新手模板（5–15 分鐘｜`+50–100 WP`）完整雙語定義**
   - **模板 1（`creator` / `beacon` 方向）**：【新手蜂首單】將「3 步驟家庭通關密語卡」轉傳給 1 位家中長輩，並回報最難懂或最需要放大的地方（10 分鐘｜`+80 WP`）。
   - **模板 2（`scout` 方向）**：【新手蜂首單】區分 3 則對話為「真詐騙 vs 官方 165 宣導負例」，協助降低誤報（10 分鐘｜`+80 WP`）。
   - **模板 3（`analyst` / `verifier` 方向）**：【新手蜂首單】3 分鐘 AI 語音克隆可疑訊號快篩投票與一句話提醒補充（5–10 分鐘｜`+50 WP`）。
   - 每組模板須完整列出：`id` 建議值、`swarm_role`、`effort`、`incentive`、`capacity` 建議值、ZH-TW 與原生 EN 的標題、摘要、3 步驟說明、技能標籤、認領成功感謝語，以及一鍵分享至社群之預設貼文文案（含佔位符與 UTM 規格）。
5. **六大官方社群入口列（Social Hub Strip）與 Footer 文案更新規格**
   - 規劃首頁「雙軌匯聚區」與頁尾（Footer）更新後之 6 大管道徽章清單（Facebook、Instagram、Threads、X.com、LINE 群組、YouTube），區分繁中／英文標籤，所有網址與 Handle 一律使用 `campaign/SOCIAL_REGISTRY.md` 的 `[TBD_URL]`／`[TBD_HANDLE]` 佔位符。
   - 雙向確認聯絡信箱維持純文字 `service.contact@wonderland.ngo`（禁用 `mailto:`）。

---

## 三、行銷紅線（必檢 7 項）

交付前須逐項自檢並於檔頭與回報檔註明 PASS：
1. 零商業方案價格、硬體推銷、投資人話術。
2. 零閉源演算法與後台實作／同步細節（保持純行銷規格，不撰寫後台工程指示）。
3. 零 `mailto:` 連結。
4. 零真實個資（僅使用去識別化示範語境）。
5. 零區塊鏈私鑰或投資收益承諾（維持純鏈下複式帳本）。
6. 誠實起跑口徑（不虛構人數；若提及科技夥伴公益回饋，僅寫純軟體未稅 25% 公益回饋，公開功德榜維持「即將上線」／upcoming）。
7. 中英文嚴格隔離（所有 EN 區塊零 CJK 中文字元滲漏）。

---

## 四、驗收標準（Definition of Done）

1. 交付檔存在於 `campaign/deliverables/web-hero-and-template-spec.md` 且涵蓋上述 5 大章節。
2. 6 大蜂種代碼與 `campaign/BRIEF_MASTER.md` 完全一致（`scout` / `analyst` / `creator` / `verifier` / `medic` / `beacon`）。
3. 3 組 Tier 0 新手模板皆含完整 ZH-TW 與原生 EN 欄位。
4. 六大社群連結全數採用 `[TBD_URL]`／`[TBD_HANDLE]` 佔位符，並含 UTM 命名範例。
5. 無任何 `src/`、`db/`、`.github/` 檔案被修改。
6. 回報檔已寫入 `campaign/status/2026-12-29-001-web-hero-page-and-template-spec-STATUS.md`。
