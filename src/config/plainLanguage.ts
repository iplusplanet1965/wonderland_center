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

export function humanizePublicText(text: string | null | undefined, isEn: boolean): string {
  if (!text) return "";
  let out = text;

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
