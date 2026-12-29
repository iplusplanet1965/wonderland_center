# 行銷執行回報（`campaign/status/`）

本目錄存放各戰隊完成命令後的結構化回報，以及總指揮大腦的派令與驗收紀錄。

## 命名規則
`YYYY-MM-DD-NNN-<squad>-<slug>-STATUS.md`

## 標準回報模板

```markdown
# 回報：CMD-YYYY-MM-DD-NNN｜任務標題
- 對應命令：campaign/commands/<filename>.md
- 回報戰隊：<SQUAD>
- 回報時間：YYYY-MM-DDTHH:MM:SS+08:00
- 狀態：已完成 / 進行中 / 受阻 / 需業主決策
- 交付檔案：campaign/deliverables/<filename>.md
- 結果摘要：實際完成項目清單
- 紅線自檢（7/7）：逐項標註 PASS 或說明
- 阻塞點／待業主決策：若無填「無」
- 下一步建議：給總指揮的銜接建議
```

## 規則
1. 一命令對應一份回報，不覆蓋舊檔。
2. 受阻或出現文案／合規疑慮時，必須將狀態標記為 `受阻` 或 `需業主決策`。
