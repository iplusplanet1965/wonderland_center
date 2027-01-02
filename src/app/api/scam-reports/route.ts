import { NextResponse } from "next/server";
import { sanitizePiiText } from "@/lib/security/piiSanitizer";
import { getCloudflareEnv } from "@/lib/db/cfEnv";
import { appendLedgerEntry } from "@/lib/points/ledgerService";

export interface ScamReportRecord {
  id: string;
  channel: string;
  channelEn?: string;
  scamTechnique: string;
  scamTechniqueEn?: string;
  riskLevel: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  descriptionRedacted: string;
  descriptionRedactedEn?: string;
  piiRedactedCount: number;
  piiCategories: string[];
  status: "PENDING_REVIEW" | "VERIFIED";
  reporterAlias: string;
  createdAt: string;
}

const CHANNEL_MAP: Record<string, string> = {
  "LINE / 通訊軟體": "Messaging Apps (LINE / WhatsApp / Telegram)",
  "電話語音 / 視訊": "Phone Voice / Video Call",
  "社群媒體廣告（FB/IG/Threads）": "Social Media Ads (FB / IG / Threads)",
  "電子郵件 / 釣魚網站": "Email / Phishing Website",
  "假冒公益勸募平台": "Spoofed Charity / Donation Platform",
  "其他管道": "Other Channel",
};

const TECHNIQUE_MAP: Record<string, string> = {
  "AI 語音克隆（冒充親友／主管）": "AI Voice Cloning (Family / Executive Impersonation)",
  "Deepfake 深偽視訊通話": "Deepfake Video Call",
  "生成式釣魚連結／假登入頁": "Generative Phishing Link / Fake Login",
  "假冒名人或公益機構投資／勸募": "Fake Celebrity Investment / Spoofed NGO Appeal",
  "AI 客服誘導下載遠端控制 App": "AI Support Bot Pushing Remote-Control App",
  "其他新型 AI 詐騙手法": "Other Emerging AI Scam Pattern",
};

const globalScamStore = globalThis as unknown as { __wonderlandScamReports?: ScamReportRecord[] };

function getScamStore(): ScamReportRecord[] {
  if (!globalScamStore.__wonderlandScamReports) {
    globalScamStore.__wonderlandScamReports = [
      {
        id: "SCAM-20261215-A1",
        channel: "電話語音 / 視訊",
        channelEn: "Phone Voice / Video Call",
        scamTechnique: "AI 語音克隆（冒充親友／主管）",
        scamTechniqueEn: "AI Voice Cloning (Family / Executive Impersonation)",
        riskLevel: "CRITICAL",
        descriptionRedacted:
          "對方來電時聲音極像家人，說急需保證金。通話 15 秒後，對方表示訊號不佳，改用 [已遮罩-手機號碼] 傳送匯款指示。",
        descriptionRedactedEn:
          "Caller cloned a family member's voice claiming an urgent bail emergency, dropped after 15 seconds citing static, and texted transfer instructions from [REDACTED-PHONE].",
        piiRedactedCount: 1,
        piiCategories: ["TW_MOBILE_PHONE"],
        status: "VERIFIED",
        reporterAlias: "Anonymous",
        createdAt: "2026-12-15T11:20:00Z",
      },
      {
        id: "SCAM-20261214-B7",
        channel: "假冒公益勸募平台",
        channelEn: "Spoofed Charity / Donation Platform",
        scamTechnique: "生成式釣魚連結／假登入頁",
        scamTechniqueEn: "Generative Phishing Link / Fake Login",
        riskLevel: "HIGH",
        descriptionRedacted:
          "收到冒充社福聯盟的緊急募款信，點開後要求輸入信用卡與 [已遮罩-銀行帳號] 進行「捐款身分驗證」。",
        descriptionRedactedEn:
          "Received a spoofed emergency relief email mimicking a welfare NGO that prompted for card details and [REDACTED-BANK-ACCOUNT] to 'verify donation identity.'",
        piiRedactedCount: 1,
        piiCategories: ["BANK_ACCOUNT"],
        status: "VERIFIED",
        reporterAlias: "NGO Volunteer A",
        createdAt: "2026-12-14T08:45:00Z",
      },
    ];
  }
  return globalScamStore.__wonderlandScamReports;
}

export async function GET() {
  const reports = getScamStore();
  return NextResponse.json(
    { ok: true, reports: reports.slice(0, 20) },
    { status: 200, headers: { "cache-control": "no-store" } }
  );
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request payload" }, { status: 400 });
  }

  if (String(body.website ?? "").trim()) {
    return NextResponse.json({ ok: true, id: "SCAM-ACCEPTED" }, { status: 201 });
  }

  const locale = body.locale === "en" ? "en" : "zh-TW";
  const channel = String(body.channel ?? "").trim();
  const scamTechnique = String(body.scamTechnique ?? "").trim();
  const rawDescription = String(body.description ?? "").trim().slice(0, 2500);
  const reporterAlias =
    String(body.reporterAlias ?? "").trim().slice(0, 40) ||
    (locale === "en" ? "Anonymous Reporter" : "匿名通報者");
  const riskLevelRaw = String(body.riskLevel ?? "HIGH").toUpperCase();
  const consent = body.consent === true;

  if (!CHANNEL_MAP[channel] && !Object.values(CHANNEL_MAP).includes(channel)) {
    return NextResponse.json(
      { ok: false, error: locale === "en" ? "Please select a valid channel." : "請選擇有效的發生管道" },
      { status: 400 }
    );
  }
  if (!TECHNIQUE_MAP[scamTechnique] && !Object.values(TECHNIQUE_MAP).includes(scamTechnique)) {
    return NextResponse.json(
      {
        ok: false,
        error: locale === "en" ? "Please select a suspected AI scam technique." : "請選擇疑似 AI 詐騙手法",
      },
      { status: 400 }
    );
  }
  if (rawDescription.length < 10) {
    return NextResponse.json(
      {
        ok: false,
        error:
          locale === "en"
            ? "Please enter at least 10 characters describing the scam pattern."
            : "風險描述請至少輸入 10 個字",
      },
      { status: 400 }
    );
  }
  if (!consent) {
    return NextResponse.json(
      {
        ok: false,
        error:
          locale === "en"
            ? "Please confirm consent to publish the de-identified pattern."
            : "請先勾選同意去識別化公開於聯盟防詐情資庫",
      },
      { status: 400 }
    );
  }

  const sanitized = sanitizePiiText(rawDescription, locale);
  const aliasSanitized = sanitizePiiText(reporterAlias, locale).sanitizedText;
  const riskLevel = (["LOW", "MEDIUM", "HIGH", "CRITICAL"].includes(riskLevelRaw)
    ? riskLevelRaw
    : "HIGH") as ScamReportRecord["riskLevel"];

  const record: ScamReportRecord = {
    id: `SCAM-${Date.now().toString(36).toUpperCase().slice(-6)}-${Math.random()
      .toString(36)
      .slice(2, 5)
      .toUpperCase()}`,
    channel,
    channelEn: CHANNEL_MAP[channel] ?? channel,
    scamTechnique,
    scamTechniqueEn: TECHNIQUE_MAP[scamTechnique] ?? scamTechnique,
    riskLevel,
    descriptionRedacted: sanitized.sanitizedText,
    descriptionRedactedEn: sanitized.sanitizedText,
    piiRedactedCount: sanitized.totalMatches,
    piiCategories: sanitized.findings.map((f) => f.category),
    status: "PENDING_REVIEW",
    reporterAlias: aliasSanitized,
    createdAt: new Date().toISOString(),
  };

  getScamStore().unshift(record);

  const env = await getCloudflareEnv();
  if (env.DB) {
    try {
      await env.DB.prepare(
        `INSERT INTO scam_reports
         (id, channel, scam_technique, risk_level, description_redacted, pii_redacted_count, pii_categories_json, issue_slug, status, reporter_alias, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'ai-security-anti-fraud', 'PENDING_REVIEW', ?, ?)`
      )
        .bind(
          record.id,
          record.channel,
          record.scamTechnique,
          record.riskLevel,
          record.descriptionRedacted,
          record.piiRedactedCount,
          JSON.stringify(record.piiCategories),
          record.reporterAlias,
          record.createdAt
        )
        .run();
    } catch {
      // Unmigrated local D1 falls back cleanly
    }
  }

  await appendLedgerEntry({
    side: "NGO_CORE",
    direction: "CREDIT",
    amount: 150,
    sourceType: "SCAM_REPORT_SUBMITTED",
    referenceId: record.id,
    memo:
      locale === "en"
        ? `Submitted de-identified AI scam report (${record.scamTechniqueEn}, pending review)`
        : `匿名提交 AI 詐騙樣本通報（${record.scamTechnique}，待情資組驗證結算）`,
    status: "PENDING",
    settlementRail: "INTERNAL_LEDGER",
    idempotencyKey: `scam-reward-${record.id}`,
  });

  return NextResponse.json(
    {
      ok: true,
      report: record,
      piiAutoRedacted: sanitized.hasPii,
      piiFindings: sanitized.findings,
      pendingRewardPoints: 150,
    },
    { status: 201, headers: { "cache-control": "no-store" } }
  );
}
