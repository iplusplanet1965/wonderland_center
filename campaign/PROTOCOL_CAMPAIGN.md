# 打詐蜂群計畫 — 行銷指揮鏈與遠端排程協作協定（PROTOCOL_CAMPAIGN）

> **設計靈感**：承襲雙向 Git 命令／回報協定，專為 `wonderland.ngo` 行銷企劃量身打造，置於 `wonderland_center/campaign/` 內獨立運作。
> **雙模支援**：同時支援「**手機遠端下令 → 定時排程 Agent 自動巡檢執行並回報**」與「**業主開啟多個獨立 Chat Session 平行協作**」。

---

## 一、目錄結構與權責邊界

```text
campaign/
├── BRIEF_MASTER.md          # 總企劃與品牌指導原則（總指揮維護）
├── SOCIAL_REGISTRY.md       # 六大社群佔位符、Hashtag 與 UTM 規範
├── PROTOCOL_CAMPAIGN.md     # 本協定文件
├── commands/                # 不可變命令佇列（總指揮寫入）
├── status/                  # 執行回報與驗收紀錄（各戰隊與總指揮寫入）
└── deliverables/            # 各戰隊交付之行銷規格書、文案包與腳本
```

### 嚴格工程隔離原則
- 行銷戰隊（`WEB-HERO`、`VISUAL`、`SOCIAL-ZH`、`SOCIAL-EN`、`ONBOARDING`）**僅限讀寫 `campaign/` 目錄**。
- **嚴禁**在行銷命令或執行過程中直接修改 `src/`、`db/`、`.github/workflows/`、`cloudflare.config.ts` 或其他後台／部署程式。
- 當行銷規格（例如 `CMD-001`）經總指揮與業主驗收核准後，由總指揮另行開立獨立的工程實作任務／PR，將定案文案與規格安全導入前端元件。

---

## 二、五大行銷戰隊代碼

| 戰隊代碼 | 職責範圍 | 預計波次 |
| :--- | :--- | :--- |
| `WEB-HERO` | 官網 Hero 第 0 幀、6 大蜂種分流文案、Tier 0 破冰模板定義、社群入口列規格 | Wave 1（已派發） |
| `VISUAL` | 水月蜂群視覺指南、主視覺與 6 蜂種徽章提示詞、六大平台圖卡／OG 版型規範 | Wave 1（已派發） |
| `SOCIAL-ZH` | 繁中 5 管道（FB / IG / Threads / LINE / YT）首發 2 週貼文與短影音腳本 | Wave 2（待命） |
| `SOCIAL-EN` | 英文國際管道（X.com / EN IG / FB / Threads / YT）原生英文內容包 | Wave 2（待命） |
| `ONBOARDING` | 社群 → 官網認領轉換漏斗、LINE 入群歡迎語、新手蜂首單引導與感謝轉傳話術 | Wave 2（待命） |

---

## 三、檔案命名與不可變規則

### 3.1 命令檔（`campaign/commands/`）
- 格式：`YYYY-MM-DD-NNN-<squad>-<slug>.md`
  - 例：`2026-12-29-001-web-hero-page-and-template-spec.md`
- 寫入後**不可原地修改內容**；若需調整或撤回，必須新增同編號加 `-REVOKED.md` 檔案並重發新編號命令。
- 必須先經**業主（Owner）核可**後，才具正式執行效力。

### 3.2 回報檔（`campaign/status/`）
- 格式：`YYYY-MM-DD-NNN-<squad>-<slug>-STATUS.md`
  - 總指揮日誌可使用 `commander` 作為 `<squad>`。
- 一命令一回報，不覆蓋既有回報；若需補件或修正，遞增序號新增回報。
- 狀態欄位標準值：`已完成` / `進行中` / `受阻` / `需業主決策` / `已派發待執行`。

### 3.3 交付產出（`campaign/deliverables/`）
- 檔名採全小寫 kebab-case，由命令檔明確指定輸出路徑。
- 所有交付檔開頭須標註：對應命令檔名、版本、作者戰隊與「紅線自檢結果」。

---

## 四、模式 A：定時排程 Agent 遠端巡檢迴圈

當部署於可連網排程環境（如雲端 Agent 或定時任務）時，各戰隊 Agent 每次喚醒執行以下 5 步：

1. **同步最新狀態**：執行 `git pull --rebase origin main`。
2. **掃描待辦命令**：列出 `campaign/commands/` 中符合自身戰隊代碼、且在 `campaign/status/` 尚未存在對應 `已完成` 回報、也沒有對應 `-REVOKED.md` 的命令檔。
3. **閱讀共同上下文**：依序讀取 `campaign/BRIEF_MASTER.md`、`campaign/SOCIAL_REGISTRY.md` 與目標命令檔。
4. **產出並自檢**：將完整結果寫入 `campaign/deliverables/` 指定路徑，逐項核對 `BRIEF_MASTER.md` 第六節 7 項紅線。
5. **寫入回報並提交**：在 `campaign/status/` 新增對應 `...-STATUS.md`，僅提交 `campaign/` 內自己新增或修改的檔案（建議 commit message：`STATUS: <squad> completed CMD-YYYY-MM-DD-NNN`），推送回遠端等待總指揮驗收。

---

## 五、模式 B：多開獨立 Chat Session 手動平行派工

當業主直接在聊天視窗開啟子任務（Child Chat Session）平行執行時：
1. 總指揮會為每一道已核可命令提供一段 **「一鍵複製派工提示詞（Dispatch Prompt）」**。
2. 業主將提示詞貼入新的 Chat Session（確認工作目錄或 repo 為 `iplusplanet1965/wonderland_center`）。
3. 子 Session 讀完指定命令檔與參考檔後，直接產出對應的 `campaign/deliverables/` 檔案與 `campaign/status/` 回報。
4. 完成後，業主回到「總指揮大腦」對話告知「`CMD-001`／`CMD-002` 已回報」，總指揮立即執行跨戰隊一致性驗收，並簽發下一波命令。

---

## 六、雙波次啟動關卡（Gate Criteria）

- **Wave 1 → Wave 2 啟動條件**：
  1. `CMD-001`（官網 Hero 與模板規格）交付完成並通過 7 項紅線檢查。
  2. `CMD-002`（視覺品牌與素材規範）交付完成且 6 大蜂種命名、色票、深連結與 `CMD-001` 一致。
  3. 業主確認關鍵文案口徑後，總指揮一次簽發 `CMD-003`（繁中社群）、`CMD-004`（英文社群）、`CMD-005`（轉換漏斗）。
