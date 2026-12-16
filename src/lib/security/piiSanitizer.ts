export type PiiCategory =
  | "TW_NATIONAL_ID"
  | "TW_MOBILE_PHONE"
  | "TW_LANDLINE"
  | "BANK_ACCOUNT"
  | "EMAIL_ADDRESS";

export interface PiiFinding {
  category: PiiCategory;
  label: string;
  count: number;
  samplesMasked: string[];
}

export interface PiiSanitizeResult {
  hasPii: boolean;
  totalMatches: number;
  findings: PiiFinding[];
  sanitizedText: string;
}

interface PiiRule {
  category: PiiCategory;
  label: string;
  regex: RegExp;
  replacement: string;
  maskSample: (raw: string) => string;
}

const PII_RULES: PiiRule[] = [
  {
    category: "TW_NATIONAL_ID",
    label: "疑似台灣身分證字號／居留證號",
    regex: /\b[A-Za-z][1289]\d{8}\b/g,
    replacement: "[已遮罩-身分證號]",
    maskSample: (raw) => `${raw.slice(0, 2)}******${raw.slice(-2)}`,
  },
  {
    category: "TW_MOBILE_PHONE",
    label: "疑似台灣手機號碼",
    regex: /(?:\+?886[-\s]?9\d{2}[-\s]?\d{3}[-\s]?\d{3}|\b09\d{2}[-\s]?\d{3}[-\s]?\d{3}\b)/g,
    replacement: "[已遮罩-手機號碼]",
    maskSample: (raw) => {
      const digits = raw.replace(/\D/g, "");
      return `${digits.slice(0, 4)}-***-${digits.slice(-3)}`;
    },
  },
  {
    category: "TW_LANDLINE",
    label: "疑似市話號碼",
    regex: /(?:\(0\d{1,2}\)|0\d{1,2}-)\s?\d{3,4}[-\s]?\d{4}\b/g,
    replacement: "[已遮罩-市話號碼]",
    maskSample: (raw) => `${raw.slice(0, 3)}****${raw.slice(-2)}`,
  },
  {
    category: "EMAIL_ADDRESS",
    label: "疑似個人電子郵件",
    regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,
    replacement: "[已遮罩-Email]",
    maskSample: (raw) => {
      const [user, domain] = raw.split("@");
      return `${(user ?? "").slice(0, 2)}***@${domain ?? "***"}`;
    },
  },
  {
    category: "BANK_ACCOUNT",
    label: "疑似銀行帳號／卡號（10–16 碼數字）",
    regex: /(?<!\d)(?:\d{4}[-\s]?){2,3}\d{2,4}(?!\d)|\b\d{10,16}\b/g,
    replacement: "[已遮罩-銀行帳號]",
    maskSample: (raw) => {
      const digits = raw.replace(/\D/g, "");
      return `${digits.slice(0, 3)}********${digits.slice(-3)}`;
    },
  },
];

/**
 * Detects and redacts sensitive personal data (Taiwan ID, mobile/landline numbers,
 * bank account numbers, and emails) for both client real-time warnings and API hard sanitization.
 */
export function sanitizePiiText(input: string): PiiSanitizeResult {
  const source = String(input ?? "");
  let sanitizedText = source;
  const findings: PiiFinding[] = [];
  let totalMatches = 0;

  for (const rule of PII_RULES) {
    const matches = sanitizedText.match(rule.regex);
    if (matches && matches.length > 0) {
      totalMatches += matches.length;
      const samplesMasked = Array.from(new Set(matches.slice(0, 3).map(rule.maskSample)));
      findings.push({
        category: rule.category,
        label: rule.label,
        count: matches.length,
        samplesMasked,
      });
      sanitizedText = sanitizedText.replace(rule.regex, rule.replacement);
    }
  }

  return {
    hasPii: totalMatches > 0,
    totalMatches,
    findings,
    sanitizedText,
  };
}
