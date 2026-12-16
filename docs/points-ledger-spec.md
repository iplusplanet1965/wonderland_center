# 雙邊共用點數複式記帳與防刷規格（Points Ledger Spec）

## 1. 雙軌帳戶設計（Dual-Track Model）
- **不可轉讓聲譽積分（`reputation_score`）**：代表義工與研究者的公信力（如 Verified 拆解數、任務完成率），僅能透過經核實的公益貢獻累積，**永不可轉讓、永不可兌換或上鏈**。
- **雙邊流通點數（`WonderPoints` / `points_balance`）**：用於 NGO 核心激勵與合作生態資源兌換／專案投票分配。

## 2. 複式記帳不可變原則（Append-Only Double-Entry）
1. **禁止直接覆寫餘額**：任何點數異動必須在同一個原子交易（D1 `db.batch()`）內寫入 `points_ledger_entry` 並同步更新 `user_wallet_profile` 快取餘額。
2. **交易分錄結構**：
   - `side`: `NGO_CORE`（公益發行／任務獎勵） | `PARTNER_ECOSYSTEM`（合作資源兌換／專案投票池） | `FUTURE_TOKEN_BRIDGE`（預留未來合規橋接）
   - `direction`: `CREDIT`（入帳） | `DEBIT`（扣點／兌換）
   - `status`: `PENDING`（審核中） | `SETTLED`（已結算） | `REVERSED`（沖正）
   - `settlement_rail`: `INTERNAL_LEDGER`（Phase 1 唯一啟用軌道） | `TAIUS_COIN_BRIDGE`（Feature Flag 鎖定）
3. **沖正機制**：若需撤銷錯誤入帳，禁止 `DELETE` 或修改原始 `amount`（SQLite Trigger 強制阻擋），必須新增一筆反向分錄並關聯原 `reference_id`。

## 3. 防刷與冪等規則（Anti-Gaming & Idempotency）
- **冪等鍵（`idempotency_key`）**：所有寫入 API 強制帶入或產生唯一 `idempotency_key`，重送相同請求直接回傳既有結果，避免重複發點。
- **餘額下限檢查**：`DEBIT` 操作前於服務層與 SQL `CHECK (points_balance >= 0)` 雙重檢核，杜絕負餘額與超額兌換。
- **待審核隔離**：匿名詐騙通報與未核實任務先入 `PENDING`（計入 `pending_points`），經工作小組驗證後才結算為 `SETTLED`。
- **頻率限制**：詐騙通報、論壇發文與點數兌換均套用時間窗速率限制與 Honeypot 欄位過濾。

## 4. 台美幣（TaiUS Coin）合規安全隔離原則
- 受 `src/config/featureFlags.ts` 中 `ENABLE_TAIUS_COIN_BRIDGE = false` 嚴格控制。
- `src/lib/points/taiusBridgeAdapter.ts` 與 `/api/bridge/taius` 在 Flag 關閉時一律回傳 HTTP `501 Not Implemented` 與標準化錯誤碼 `FEATURE_DISABLED`。
- **非託管硬性邊界**：核心網站絕不生成、儲存、輸入或經手任何區塊鏈私鑰或助記詞。
