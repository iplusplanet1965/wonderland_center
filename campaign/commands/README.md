# 行銷命令佇列（`campaign/commands/`）

本目錄存放由「打詐蜂群計畫總指揮大腦」發出、並經業主核可的行銷任務命令檔。

## 命名規則
`YYYY-MM-DD-NNN-<squad>-<slug>.md`

## 標準命令模板

```markdown
# CMD-YYYY-MM-DD-NNN｜[<SQUAD>] 任務標題
- 發出：打詐蜂群計畫總指揮大腦（業主核可生效）
- 時間：YYYY-MM-DDTHH:MM:SS+08:00
- 波次：Wave 1 / Wave 2
- 優先級：P0 / P1 / P2
- 目標戰隊：WEB-HERO / VISUAL / SOCIAL-ZH / SOCIAL-EN / ONBOARDING
- 執行方式：獨立 Chat Session 或定時巡檢 Agent
- 參考輸入：campaign/BRIEF_MASTER.md、campaign/SOCIAL_REGISTRY.md 及其他唯讀參考檔
- 任務內容：具體交付項目清單
- 行銷紅線（必檢）：引用 BRIEF_MASTER.md 第六節 7 項檢查
- 驗收標準（Definition of Done）：可驗證的完成條件與輸出路徑
- 回報路徑：campaign/status/YYYY-MM-DD-NNN-<squad>-<slug>-STATUS.md
```

## 不可變規則
1. 命令檔寫入後不得修改；若需撤回請新增同編號加 `-REVOKED.md`。
2. 僅限行銷企劃範圍，不得指示直接修改 `src/`、`db/` 或 `.github/workflows/`。
