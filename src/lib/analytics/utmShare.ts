export const UTM_STORAGE_KEY = "wl_ngo_utm_v1";

const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
] as const;

export interface UtmAttribution {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
  landing_path?: string;
  captured_at?: string;
}

type StorageLike = Pick<Storage, "getItem" | "setItem"> | null | undefined;

function sanitizeToken(value: string, maxLen = 48): string {
  return value.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, maxLen);
}

export function captureSessionUtm(
  search: string,
  storage?: StorageLike,
  landingPath?: string
): UtmAttribution | null {
  const params = new URLSearchParams(search || "");
  const found: UtmAttribution = {};
  let hasUtm = false;

  for (const key of UTM_KEYS) {
    const raw = params.get(key);
    if (raw && raw.trim()) {
      found[key] = raw.trim().slice(0, 100);
      hasUtm = true;
    }
  }

  if (hasUtm) {
    const record: UtmAttribution = {
      ...found,
      ...(landingPath ? { landing_path: landingPath.slice(0, 160) } : {}),
      captured_at: new Date().toISOString(),
    };
    if (storage) {
      try {
        storage.setItem(UTM_STORAGE_KEY, JSON.stringify(record));
      } catch {
        // Ignore storage quota or private-mode access errors
      }
    }
    return record;
  }

  if (storage) {
    try {
      const saved = storage.getItem(UTM_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as unknown;
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          return parsed as UtmAttribution;
        }
      }
    } catch {
      return null;
    }
  }

  return null;
}

export function buildLineSharePayload(input: {
  riskScore: number;
  maxScore?: number;
  isEn: boolean;
  utm?: UtmAttribution | null;
}): { shareUrl: string; shareText: string; lineHref: string } {
  const maxScore = input.maxScore ?? 15;
  const riskBucket =
    input.riskScore >= 5 ? "high" : input.riskScore >= 2 ? "mid" : "low";
  const fromCampaign = input.utm?.utm_campaign
    ? sanitizeToken(input.utm.utm_campaign, 48)
    : "";

  const url = new URL("https://wonderland.ngo/issues/ai-security-anti-fraud");
  url.searchParams.set("utm_source", "line");
  url.searchParams.set("utm_medium", "share");
  url.searchParams.set("utm_campaign", "self_check_card");
  url.searchParams.set(
    "utm_content",
    fromCampaign ? `from_${fromCampaign}` : `risk_${riskBucket}`
  );
  if (input.isEn) {
    url.searchParams.set("lang", "en");
  }
  url.hash = "toolkit";

  const shareUrl = url.toString();
  let shareText: string;

  if (input.isEn) {
    if (input.riskScore >= 5) {
      shareText = `AI scam alert (self-check score: ${input.riskScore}/${maxScore}). Remember: STOP (hang up) → VERIFY (call saved number + family safe word) → ASK (165 anti-fraud hotline). Free 3-min check for family & friends:`;
    } else if (input.riskScore >= 2) {
      shareText = `Suspicious call/message signals detected (self-check score: ${input.riskScore}/${maxScore}). Remember: STOP → VERIFY via a second channel → ASK 165. Check with our family guide:`;
    } else {
      shareText = `Share this 3-min AI voice/video scam self-check with family! Golden rule: STOP (hang up) → VERIFY (call saved number + safe word) → ASK 165:`;
    }
  } else {
    if (input.riskScore >= 5) {
      shareText = `【防詐提醒】剛做完 AI 換臉／變聲 3 分鐘自測（風險指數 ${input.riskScore}/${maxScore}，高度可疑）！請家人記得口訣：停（立刻掛斷）→ 查（原號碼回撥＋家庭通關密語）→ 問（165 反詐騙）。立即一起檢查：`;
    } else if (input.riskScore >= 2) {
      shareText = `【防詐提醒】剛做完 AI 防詐 3 分鐘自測（風險指數 ${input.riskScore}/${maxScore}，有可疑訊號）！收到急事轉帳或怪異視訊請記得：停→查→問 165。分享給家人備用：`;
    } else {
      shareText = `分享一個 3 分鐘 AI 換臉／變聲防詐自測表給家人！黃金口訣：停（立刻掛斷）→ 查（原號碼回撥＋家庭通關密語）→ 問（165 反詐騙）：`;
    }
  }

  const lineHref = `https://line.me/R/share?text=${encodeURIComponent(`${shareText}\n${shareUrl}`)}`;
  return { shareUrl, shareText, lineHref };
}
