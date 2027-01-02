/**
 * Frontend plain-language helpers so everyday citizens who are not in IT
 * never see raw role codes, internal tool names, or developer jargon —
 * even when rendering pre-existing database rows.
 */

export const SWARM_ROLE_FALLBACK_LABELS: Record<string, { zh: string; en: string }> = {
  scout: { zh: "偵查蜂", en: "Threat Scout" },
  analyst: { zh: "拆解蜂", en: "Playbook Analyst" },
  creator: { zh: "轉譯蜂", en: "Multilingual Creator" },
  verifier: { zh: "查核蜂", en: "Evidence Verifier" },
  medic: { zh: "義診工程蜂", en: "NGO Security Medic" },
  beacon: { zh: "社區引導蜂", en: "Community Beacon" },
};

export function getFriendlyRoleLabel(
  code: string | null | undefined,
  isEn: boolean,
  roleMap?: Map<string, { label_zh: string; label_en: string }>
): string {
  if (!code) return "";
  const meta = roleMap?.get(code);
  if (meta) return isEn ? meta.label_en : meta.label_zh;
  const fallback = SWARM_ROLE_FALLBACK_LABELS[code];
  if (fallback) return isEn ? fallback.en : fallback.zh;
  return code;
}

export function getFriendlyProviderLabel(provider: string | null | undefined, isEn: boolean): string {
  const key = (provider ?? "").toLowerCase();
  if (key === "microsoft") return isEn ? "Microsoft Account" : "Microsoft 帳號";
  return isEn ? "Google Account" : "Google 帳號";
}

// CMD-115：資料庫既有初始資料僅在中文顯示時套用改寫文字，不寫回資料庫。
const ZH_COPY_REVISIONS = new Map<string, string>([
  ["拆解 AI 換臉視訊（Deepfake）、變聲與釣魚詐騙，打造民眾與公益團體都能立刻上手的防線。", "分析 AI 換臉視訊（Deepfake）、變聲與釣魚詐騙，整理出民眾與公益團體都能使用的防範方法。"],
  ["結合志工、法律與社福前線力量，建立匿名防詐案例庫與簡單好懂的急救手冊；歡迎理念相同的義工與公益團體直接點選下方任務開始幫忙。", "志工、法律與社福人員共同建立匿名防詐案例庫，並編寫淺顯的急救手冊。歡迎志工與公益團體點選下方任務開始幫忙。"],
  ["針對公益團體最常遇到的假冒勸募信與個資外洩風險，透過簡單的檢查清單與遠端志工協助，快速補強第一線防護。", "公益團體常遇到假冒勸募信與個資外洩的問題。我們提供簡單的檢查清單，並由遠端志工協助檢查與改善。"],
  ["串聯查核志工與前線夥伴，產出開放式查核筆記與可即時轉傳的闢謠圖卡懶人包。", "查核志工與第一線夥伴共同整理公開的查核筆記，並製作方便轉傳的闢謠圖卡。"],
  ["針對 AI 假圖片、偽造公文與社群流言，把大家的辨識經驗整理成全民都能免費轉傳的防詐提醒。", "針對 AI 假圖片、偽造公文與社群流言，我們會把大家的辨識經驗整理成防詐提醒，供民眾免費轉傳。"],
  ["無論是海外社團、在地公益團體或熱心個人，都能透過多語翻譯與簡單任務，跨國聯手防禦新型態詐騙。", "海外社團、在地公益團體或個人，都可以透過多語翻譯與簡單任務，和不同國家的人一起防範新型詐騙。"],
  ["每多一個真實經驗，就少一個人上當！花 5 分鐘寫下對方怎麼開場、怎麼催你轉帳，系統會自動幫您打碼隱藏個資。", "花 5 分鐘寫下對方怎麼開場、怎麼催你轉帳，系統會自動幫您隱藏個資。"],
  ["蒐集第一線面對假消息與保護個案隱私的真實難題，由志工夥伴一起整理成免費小工具與簡單任務。", "我們蒐集第一線處理假消息及保護個案隱私時遇到的問題，再由志工整理成免費小工具與簡單任務。"],
]);

export function humanizePublicText(text: string | null | undefined, isEn: boolean): string {
  if (!text) return "";
  let out = (!isEn && ZH_COPY_REVISIONS.get(text)) || text;

  if (isEn) {
    out = out
      .replaceAll("D1 Double-Entry Ledger", "Public Points Log")
      .replaceAll("D1 Ledger", "Public Points Log")
      .replaceAll("Double-Entry Ledger", "Public Points Log")
      .replaceAll("double-entry ledger", "public points log")
      .replaceAll("double-entry credits", "transparent point credits")
      .replaceAll("off-chain double-entry", "transparent non-financial")
      .replaceAll("Signal / Matrix ID", "preferred contact method")
      .replaceAll("WCAG 2.1 AA", "high-contrast readable")
      .replaceAll("WCAG AA", "large-print")
      .replaceAll("SPF/DKIM/DMARC", "anti-spoofing email")
      .replaceAll("DMARC", "anti-spoofing email")
      .replaceAll("DNS / Systems", "Email & Website Help")
      .replaceAll("DNS", "email security")
      .replaceAll("CC BY-SA 4.0", "Open Free Resource")
      .replaceAll("auto PII-masked", "personal details auto-hidden")
      .replaceAll("Auto PII-Masked", "Personal Details Auto-Hidden")
      .replaceAll("PII-free", "personal-data-free")
      .replaceAll("PII redaction", "personal data protection")
      .replaceAll("PII masking", "personal data hiding")
      .replaceAll("PII", "personal info")
      .replaceAll("SOPs", "step-by-step guides")
      .replaceAll("SOP", "step-by-step guide")
      .replaceAll("STIX-lite", "shared anti-scam")
      .replaceAll("GitHub / ", "")
      .replaceAll("Red-Team Vol.", "Scam Test Vol.")
      .replaceAll("OSS Developer", "Free Tools Vol.")
      .replaceAll("REP Score", "Trust Score")
      .replaceAll("WP", "pts")
      .replaceAll("Credit", "Trust Score");
  } else {
    out = out
      .replaceAll("D1 複式帳本", "公開點數紀錄")
      .replaceAll("D1 不可變複式記帳", "公開透明點數紀錄")
      .replaceAll("複式點數帳本", "公開點數紀錄")
      .replaceAll("複式帳本", "公開點數紀錄")
      .replaceAll("鏈下複式點數帳本", "公開透明點數紀錄")
      .replaceAll("鏈下複式記帳", "公開透明點數紀錄")
      .replaceAll("WCAG 2.1 AA 高對比", "高對比清晰易讀")
      .replaceAll("WCAG 2.1 AA", "清晰易讀")
      .replaceAll("WCAG AA 折頁", "長輩大字折頁")
      .replaceAll("WCAG AA", "長輩大字")
      .replaceAll("SPF/DKIM/DMARC 防釣魚設定", "防冒名詐騙信設定")
      .replaceAll("SPF/DKIM/DMARC", "防冒名詐騙信")
      .replaceAll("SPF / DKIM / DMARC 紀錄", "防冒名詐騙信設定")
      .replaceAll("DMARC 防釣魚義診", "防冒名詐騙信健檢")
      .replaceAll("DMARC 防釣魚駐診", "防冒名詐騙信健檢")
      .replaceAll("DMARC 防釣魚", "防冒名詐騙信")
      .replaceAll("DMARC", "防冒名詐騙信")
      .replaceAll("DNS / 郵件平台", "網站／信箱平台")
      .replaceAll("DNS / 系統", "網站與信箱設定")
      .replaceAll("Signal / Matrix ID", "常用聯絡方式")
      .replaceAll("（GitHub / 共筆 / 雲端唯讀連結，選填）", "（如 Google 雲端、Canva 或公開網址，選填）")
      .replaceAll("GitHub / 共筆 / 雲端唯讀連結", "Google 雲端、Canva 或公開網址")
      .replaceAll("交付成果摘要（將自動進行個資遮罩檢查）", "成果說明（系統會自動隱藏電話與帳號等個資）")
      .replaceAll("已完成 PII 遮罩的", "已自動隱藏個資的")
      .replaceAll("未去識別化之真實個資", "真實姓名、電話或帳號等個資")
      .replaceAll("未去識別化", "尚未隱藏個資")
      .replaceAll("去識別化樣本情資庫", "匿名防詐案例庫")
      .replaceAll("去識別化", "匿名隱藏個資")
      .replaceAll("去識別", "匿名")
      .replaceAll("PII 自動遮罩", "自動隱藏個資")
      .replaceAll("PII 遮罩", "自動隱藏個資")
      .replaceAll("PII", "個資")
      .replaceAll("15 分鐘應變 SOP", "15 分鐘緊急處理步驟")
      .replaceAll("應變 SOP", "緊急處理步驟")
      .replaceAll("SOP 共筆", "處理指南整理")
      .replaceAll("SOP 導入", "處理指南教學")
      .replaceAll("SOP", "處理指南")
      .replaceAll("CC BY-SA 4.0 開放授權", "免費開放共享")
      .replaceAll("CC BY-SA 4.0 教案", "免費共享教案")
      .replaceAll("CC BY-SA 4.0", "免費開放共享")
      .replaceAll("雙受眾急救手冊", "民眾與公益團體防詐手冊")
      .replaceAll("標準化微任務模板", "簡單防詐小任務")
      .replaceAll("微任務模板", "防詐小任務")
      .replaceAll("任務模板", "行動任務")
      .replaceAll("微任務", "小任務")
      .replaceAll("模板", "任務")
      .replaceAll("樣板", "任務")
      .replaceAll("聲譽累積 REP", "榮譽積分")
      .replaceAll("聲譽值", "榮譽積分")
      .replaceAll("Deepfake 深偽視訊", "AI 換臉視訊（Deepfake）")
      .replaceAll("STIX-lite 公民版", "跨國共通防詐格式")
      .replaceAll("FB/IG/YouTube/X 公開社群與", "")
      .replaceAll("（籌組招募中）", "（招募中）");
  }

  return out;
}
