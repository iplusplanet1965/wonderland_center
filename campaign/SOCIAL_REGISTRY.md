# 官方六大社群管道註冊表與 UTM 追蹤規範（Social Registry）

> **目前狀態**：已核准使用佔位符（`[TBD_URL]`／`[TBD_HANDLE]`）進行第一波與第二波出稿；待正式上線前由業主統一填入並驗收。
> **更新規則**：所有官網按鈕、圖卡短網址與社群貼文 CTA 一律引用本表定義，不得自行發明網址。

---

## 一、六大社群管道佔位符總表（中／英文）

| 管道（Channel） | 語言軌道 | `utm_source` | 帳號 Handle | 官方網址（上線前填入） | 主要承接官網深連結 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Facebook** | 繁體中文（主） | `facebook_zh` | `[TBD_HANDLE]` | `[TBD_URL]` | `https://wonderland.ngo/?role=beacon` |
| **Facebook** | English | `facebook_en` | `[TBD_HANDLE]` | `[TBD_URL]` | `https://wonderland.ngo/?lang=en&role=beacon` |
| **Instagram** | 繁體中文 | `instagram_zh` | `[TBD_HANDLE]` | `[TBD_URL]` | `https://wonderland.ngo/?role=creator` |
| **Instagram** | English | `instagram_en` | `[TBD_HANDLE]` | `[TBD_URL]` | `https://wonderland.ngo/?lang=en&role=creator` |
| **Threads** | 繁體中文（主） | `threads_zh` | `[TBD_HANDLE]` | `[TBD_URL]` | `https://wonderland.ngo/report-scam` |
| **Threads** | English | `threads_en` | `[TBD_HANDLE]` | `[TBD_URL]` | `https://wonderland.ngo/report-scam?lang=en` |
| **X.com** | English（主） | `x_en` | `[TBD_HANDLE]` | `[TBD_URL]` | `https://wonderland.ngo/?lang=en&role=analyst` |
| **X.com** | 繁體中文 | `x_zh` | `[TBD_HANDLE]` | `[TBD_URL]` | `https://wonderland.ngo/?role=analyst` |
| **LINE 群組／社群** | 繁體中文（主） | `line_zh` | `[TBD_HANDLE]` | `[TBD_URL]` | `https://wonderland.ngo/?role=scout` |
| **LINE 群組／社群** | English（備用） | `line_en` | `[TBD_HANDLE]` | `[TBD_URL]` | `https://wonderland.ngo/?lang=en&role=scout` |
| **YouTube** | 繁體中文 | `youtube_zh` | `[TBD_HANDLE]` | `[TBD_URL]` | `https://wonderland.ngo/issues/ai-security-anti-fraud` |
| **YouTube** | English | `youtube_en` | `[TBD_HANDLE]` | `[TBD_URL]` | `https://wonderland.ngo/issues/ai-security-anti-fraud?lang=en` |

---

## 二、官方標籤標準（Official Hashtags）

### 繁體中文（ZH-TW）
- 核心必帶：`#打詐蜂群計畫` `#水月希望之園`
- 輔助選帶（每篇 2–3 個）：`#30分鐘防詐微行動` `#AI防詐` `#停查問` `#公民科技` `#數位隱私` `#高齡防詐` `#NGO數位防護`

### English (EN)
- Core required: `#AntiFraudSwarm` `#WonderlandNGO`
- Optional contextual (2–3 per post): `#CivicAISafety` `#StopVerifyAsk` `#OpenAntiScam` `#DeepfakeDefense` `#DigitalPrivacy` `#NonprofitSecurity`

---

## 三、UTM 追蹤參數標準

所有對外發布至社群、圖卡 QR Code 與 LINE 通知的官網連結，一律附加標準 UTM 參數：

```text
https://wonderland.ngo/<path>?utm_source=<source>&utm_medium=<medium>&utm_campaign=anti_fraud_swarm_2027q1&utm_content=<content_id>
```

| 參數 | 合法值／命名規則 | 範例 |
| :--- | :--- | :--- |
| `utm_source` | 必須對應上方總表的 `utm_source` | `threads_zh`、`x_en`、`line_zh` |
| `utm_medium` | `social_post` / `social_bio` / `reel_short` / `line_broadcast` / `qr_flyer` / `story` | `social_post` |
| `utm_campaign` | 固定為 `anti_fraud_swarm_2027q1`（跨波次延展時由總指揮統一改版） | `anti_fraud_swarm_2027q1` |
| `utm_content` | `<week>_<role_or_pillar>_<format>`（全小寫英數與底線） | `w1_scout_carousel`、`w2_selfcheck_thread` |

---

## 四、標準官網深連結清單（Canonical Deep Links）

| 意圖目標 | 繁中入口 | English Entry |
| :--- | :--- | :--- |
| 首頁（打詐蜂群創始招募） | `https://wonderland.ngo/` | `https://wonderland.ngo/?lang=en` |
| 偵查蜂任務篩選 | `https://wonderland.ngo/?role=scout` | `https://wonderland.ngo/?lang=en&role=scout` |
| 拆解蜂任務篩選 | `https://wonderland.ngo/?role=analyst` | `https://wonderland.ngo/?lang=en&role=analyst` |
| 轉譯蜂任務篩選 | `https://wonderland.ngo/?role=creator` | `https://wonderland.ngo/?lang=en&role=creator` |
| 查核蜂任務篩選 | `https://wonderland.ngo/?role=verifier` | `https://wonderland.ngo/?lang=en&role=verifier` |
| 義診工程蜂任務篩選 | `https://wonderland.ngo/?role=medic` | `https://wonderland.ngo/?lang=en&role=medic` |
| 社區引導蜂任務篩選 | `https://wonderland.ngo/?role=beacon` | `https://wonderland.ngo/?lang=en&role=beacon` |
| 匿名詐騙樣本通報 | `https://wonderland.ngo/report-scam` | `https://wonderland.ngo/report-scam?lang=en` |
| AI 資安與防詐專題核心 | `https://wonderland.ngo/issues/ai-security-anti-fraud` | `https://wonderland.ngo/issues/ai-security-anti-fraud?lang=en` |
| 義工任務牆總覽 | `https://wonderland.ngo/volunteer` | `https://wonderland.ngo/volunteer?lang=en` |

> **聯絡資訊規範**：社群簡介與官網說明如需提供官方聯絡信箱，一律以純文字書寫 `service.contact@wonderland.ngo`，嚴禁使用 `mailto:` 連結。
