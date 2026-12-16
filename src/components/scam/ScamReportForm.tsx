"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Coins,
  EyeOff,
  Lock,
  PhoneCall,
  Send,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { sanitizePiiText } from "@/lib/security/piiSanitizer";
import { useLocale } from "@/components/i18n/LocaleProvider";
import type { ScamReportRecord } from "@/app/api/scam-reports/route";

const CHANNELS = [
  { value: "LINE / 通訊軟體", label: "LINE / 通訊軟體", labelEn: "Messaging Apps (LINE / WhatsApp / Telegram)" },
  { value: "電話語音 / 視訊", label: "電話語音 / 視訊", labelEn: "Phone Voice / Video Call" },
  { value: "社群媒體廣告（FB/IG/Threads）", label: "社群媒體廣告（FB/IG/Threads）", labelEn: "Social Media Ads (FB / IG / Threads)" },
  { value: "電子郵件 / 釣魚網站", label: "電子郵件 / 釣魚網站", labelEn: "Email / Phishing Website" },
  { value: "假冒公益勸募平台", label: "假冒公益勸募平台", labelEn: "Spoofed Charity / Donation Platform" },
  { value: "其他管道", label: "其他管道", labelEn: "Other Channel" },
];

const TECHNIQUES = [
  { value: "AI 語音克隆（冒充親友／主管）", label: "AI 語音克隆（冒充親友／主管）", labelEn: "AI Voice Cloning (Family / Executive Impersonation)" },
  { value: "Deepfake 深偽視訊通話", label: "Deepfake 深偽視訊通話", labelEn: "Deepfake Video Call" },
  { value: "生成式釣魚連結／假登入頁", label: "生成式釣魚連結／假登入頁", labelEn: "Generative Phishing Link / Fake Login" },
  { value: "假冒名人或公益機構投資／勸募", label: "假冒名人或公益機構投資／勸募", labelEn: "Fake Celebrity Investment / Spoofed NGO Appeal" },
  { value: "AI 客服誘導下載遠端控制 App", label: "AI 客服誘導下載遠端控制 App", labelEn: "AI Support Bot Pushing Remote-Control App" },
  { value: "其他新型 AI 詐騙手法", label: "其他新型 AI 詐騙手法", labelEn: "Other Emerging AI Scam Pattern" },
];

export function ReportScamHeader() {
  const { isEn } = useLocale();

  return (
    <div className="rounded-2xl bg-[var(--color-alert-crimson-soft)] border border-red-200 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
      <div className="space-y-2 max-w-3xl">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-alert-crimson)]">
          <ShieldAlert className="w-4 h-4" />
          <span>
            {isEn
              ? "Anonymous De-Identified Intake · Real-Time PII Auto-Redaction"
              : "去識別化匿名通報・即時 PII 個資防呆遮罩"}
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--color-trust-navy)]">
          {isEn
            ? "AI Scam Rapid Report & Emergency Response Station"
            : "AI 詐騙樣本快速通報與防詐急救站"}
        </h1>
        <p className="text-sm text-[var(--color-ink-secondary)] leading-relaxed">
          {isEn ? (
            <>
              If you are currently on a suspicious call or suffered financial loss, hang up immediately and dial the{" "}
              <strong>165 Anti-Fraud Hotline</strong> (or local emergency authorities). Share de-identified scam patterns below to protect others.
            </>
          ) : (
            <>
              若您已遭受財損或正在通話中，請立即掛斷並撥打 <strong>165 反詐騙諮詢專線</strong>；若您願意分享可疑話術幫助他人避險，請於下方提交去識別樣本。
            </>
          )}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
        <a
          href="tel:165"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-alert-crimson)] px-4 py-2.5 text-sm font-bold text-white"
        >
          <PhoneCall className="w-4 h-4" />
          <span>{isEn ? "Call 165 Hotline" : "撥打 165 反詐騙"}</span>
        </a>
        <Link
          href="/issues/ai-security-anti-fraud#toolkit"
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-trust-navy)] bg-white px-4 py-2.5 text-sm font-bold text-[var(--color-trust-navy)]"
        >
          <span>{isEn ? "3-Min Self-Defense Kit" : "3 分鐘防詐急救包"}</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}

export function ScamReportForm() {
  const { locale, isEn } = useLocale();
  const [channel, setChannel] = useState(CHANNELS[0].value);
  const [scamTechnique, setScamTechnique] = useState(TECHNIQUES[0].value);
  const [riskLevel, setRiskLevel] = useState<"CRITICAL" | "HIGH" | "MEDIUM">("HIGH");
  const [reporterAlias, setReporterAlias] = useState("");
  const [description, setDescription] = useState("");
  const [consent, setConsent] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedResult, setSubmittedResult] = useState<{
    report: ScamReportRecord;
    pendingRewardPoints: number;
    piiAutoRedacted: boolean;
  } | null>(null);
  const [recentReports, setRecentReports] = useState<ScamReportRecord[]>([]);

  const piiScan = useMemo(() => sanitizePiiText(description, locale), [description, locale]);

  useEffect(() => {
    fetch("/api/scam-reports")
      .then((res) => res.json() as Promise<{ ok?: boolean; reports?: ScamReportRecord[] }>)
      .then((data) => {
        if (data.ok && Array.isArray(data.reports)) {
          setRecentReports(data.reports);
        }
      })
      .catch(() => {});
  }, []);

  function applyAutoRedact() {
    setDescription(piiScan.sanitizedText);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmittedResult(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/scam-reports", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          locale,
          channel,
          scamTechnique,
          riskLevel,
          reporterAlias: reporterAlias.trim() || (isEn ? "Anonymous Reporter" : "匿名通報者"),
          description,
          consent,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        report?: ScamReportRecord;
        pendingRewardPoints?: number;
        piiAutoRedacted?: boolean;
      };
      if (!res.ok || !data.ok || !data.report) {
        setError(data.error ?? (isEn ? "Submission failed. Please try again." : "送出通報失敗，請稍後再試。"));
        return;
      }

      setSubmittedResult({
        report: data.report,
        pendingRewardPoints: data.pendingRewardPoints ?? 150,
        piiAutoRedacted: Boolean(data.piiAutoRedacted),
      });
      setRecentReports((prev) => [data.report!, ...prev]);
      setDescription("");
    } catch {
      setError(isEn ? "Network error. Please try again later." : "網路連線異常，請稍後再試。");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <form onSubmit={handleSubmit} className="lg:col-span-7 ngo-card p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border-subtle)] pb-4">
          <h2 className="text-lg sm:text-xl font-extrabold text-[var(--color-trust-navy)]">
            {isEn ? "Anonymous De-Identified Report Form" : "匿名去識別通報表單"}
          </h2>
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-eco-teal-soft)] text-[var(--color-eco-teal-deep)] px-3 py-1 text-xs font-bold">
            <Lock className="w-3.5 h-3.5" />
            {isEn ? "Live PII Guard Active" : "PII 自動偵測防護中"}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block space-y-1.5 text-sm font-semibold text-[var(--color-ink-primary)]">
            <span>{isEn ? "Channel *" : "發生管道 *"}</span>
            <select
              value={channel}
              onChange={(e) => setChannel(e.target.value)}
              className="w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 py-2.5 text-sm font-normal"
            >
              {CHANNELS.map((c) => (
                <option key={c.value} value={c.value}>
                  {isEn ? c.labelEn : c.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5 text-sm font-semibold text-[var(--color-ink-primary)]">
            <span>{isEn ? "Suspected AI Scam Technique *" : "疑似 AI 詐騙手法 *"}</span>
            <select
              value={scamTechnique}
              onChange={(e) => setScamTechnique(e.target.value)}
              className="w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 py-2.5 text-sm font-normal"
            >
              {TECHNIQUES.map((t) => (
                <option key={t.value} value={t.value}>
                  {isEn ? t.labelEn : t.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block space-y-1.5 text-sm font-semibold text-[var(--color-ink-primary)]">
            <span>{isEn ? "Estimated Risk Level" : "自評風險等級"}</span>
            <select
              value={riskLevel}
              onChange={(e) =>
                setRiskLevel(e.target.value as "CRITICAL" | "HIGH" | "MEDIUM")
              }
              className="w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 py-2.5 text-sm font-normal"
            >
              <option value="CRITICAL">
                {isEn
                  ? "Critical (Wire transfer / Deepfake / Voice clone)"
                  : "極高（涉金錢轉帳／深偽視訊／語音克隆）"}
              </option>
              <option value="HIGH">
                {isEn
                  ? "High (Phishing link / Spoofed NGO appeal)"
                  : "高（釣魚連結／假冒公益機構）"}
              </option>
              <option value="MEDIUM">
                {isEn ? "Medium (Suspicious script / No loss)" : "中（可疑話術／尚未受損）"}
              </option>
            </select>
          </label>

          <label className="block space-y-1.5 text-sm font-semibold text-[var(--color-ink-primary)]">
            <span>{isEn ? "Display Alias (Optional)" : "顯示代稱（選填，預設匿名）"}</span>
            <input
              type="text"
              value={reporterAlias}
              onChange={(e) => setReporterAlias(e.target.value)}
              placeholder={isEn ? "e.g., Anonymous Volunteer, NGO Partner" : "例如：匿名志工、台北社區夥伴"}
              maxLength={40}
              className="w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 py-2.5 text-sm font-normal"
            />
          </label>
        </div>

        <label className="block space-y-1.5 text-sm font-semibold text-[var(--color-ink-primary)]">
          <span>
            {isEn
              ? "Incident Pattern & Suspicious Script (Omit personal data—PII guard scans live) *"
              : "事件經過與可疑話術特徵（請勿填入真實個資，系統會即時偵測）*"}
          </span>
          <textarea
            rows={5}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={
              isEn
                ? "Describe the opening script, voice/video anomalies, lookalike domains, or urgency tactics (no real names, phone numbers, or bank accounts)..."
                : "請描述對方開場話術、可疑語音／視訊破綻、誘導步驟或假網域特徵（例如：對方聲稱手機壞掉改打 0912-345-678 要求匯款...）"
            }
            className={`w-full rounded-lg border px-3.5 py-2.5 text-sm font-normal leading-relaxed ${
              piiScan.hasPii
                ? "border-[var(--color-alert-crimson)] bg-red-50/40"
                : "border-[var(--color-border-strong)] bg-white"
            }`}
          />
        </label>

        {piiScan.hasPii && (
          <div
            role="alert"
            data-testid="pii-warning-banner"
            className="rounded-xl border-2 border-[var(--color-alert-crimson)] bg-[var(--color-alert-crimson-soft)] p-4 space-y-3"
          >
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-5 h-5 text-[var(--color-alert-crimson)] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="text-sm font-extrabold text-[var(--color-alert-crimson)]">
                  {isEn
                    ? `Detected ${piiScan.totalMatches} potential sensitive PII item(s)`
                    : `偵測到 ${piiScan.totalMatches} 處疑似敏感個人資料（PII 去識別警示）`}
                </div>
                <p className="text-xs text-red-900 leading-relaxed">
                  {isEn
                    ? "To protect privacy, click below to redact sensitive fields immediately. Our API also enforces server-side redaction prior to storage."
                    : "為保護當事人與通報者隱私，建議立即點擊下方按鈕自動遮罩；即使直接送出，API 端也會強制去識別化後才寫入情資庫。"}
                </p>
              </div>
            </div>

            <ul className="space-y-1 text-xs text-red-950 bg-white/80 rounded-lg p-3 border border-red-200">
              {piiScan.findings.map((f) => (
                <li key={f.category} className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold">
                    • {isEn ? `${f.labelEn} (${f.count})` : `${f.label}（${f.count} 處）`}
                  </span>
                  <span className="font-mono text-[11px] bg-red-100 px-2 py-0.5 rounded">
                    {f.samplesMasked.join(", ")}
                  </span>
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={applyAutoRedact}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-alert-crimson)] hover:bg-red-800 px-3.5 py-2 text-xs font-bold text-white cursor-pointer transition-colors"
            >
              <EyeOff className="w-3.5 h-3.5" />
              <span>{isEn ? "One-Click Auto-Redact PII" : "一鍵自動遮罩敏感個資"}</span>
            </button>
          </div>
        )}

        <label className="flex items-start gap-2.5 text-xs sm:text-sm text-[var(--color-ink-secondary)] cursor-pointer">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-1 h-4 w-4 accent-[var(--color-trust-navy)] shrink-0"
          />
          <span>
            {isEn
              ? "I confirm this report omits real names and medical details, and I consent to publishing the de-identified pattern in the alliance threat library."
              : "我確認本通報已移除真實姓名與病歷細節，並同意去識別化後的詐騙手法特徵公開於聯盟防詐情資庫供大眾預警。"}
          </span>
        </label>

        {error && (
          <div
            role="alert"
            className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm font-semibold text-[var(--color-alert-crimson)]"
          >
            {error}
          </div>
        )}

        {submittedResult && (
          <div className="rounded-xl bg-[var(--color-eco-teal-soft)] border border-teal-300 p-4 space-y-2">
            <div className="flex items-center gap-2 text-sm font-extrabold text-[var(--color-eco-teal-deep)]">
              <CheckCircle2 className="w-5 h-5" />
              <span>
                {isEn
                  ? `Report received safely! Reference ID: ${submittedResult.report.id}`
                  : `通報已安全收件！案件編號：${submittedResult.report.id}`}
              </span>
            </div>
            <p className="text-xs text-teal-950 leading-relaxed">
              {submittedResult.piiAutoRedacted
                ? isEn
                  ? "Sensitive PII was automatically redacted prior to storage. "
                  : "系統已於儲存前自動遮罩文中敏感個資。"
                : isEn
                  ? "No sensitive PII detected. "
                  : "文中未偵測到個人敏感資訊。"}
              {isEn ? "Logged " : "已於複式帳本登錄 "}
              <strong className="tabular-nums-strict">
                {isEn
                  ? `+${submittedResult.pendingRewardPoints} WP (PENDING)`
                  : `+${submittedResult.pendingRewardPoints} WP（審核中）`}
              </strong>
              {isEn
                ? " in the double-entry ledger, settling upon analyst verification."
                : "，待情資組驗證後結算入帳。"}
            </p>
            <div className="rounded-lg bg-white p-3 text-xs text-[var(--color-ink-secondary)] border border-teal-200">
              <strong>{isEn ? "Stored De-Identified Preview: " : "入庫去識別內容預覽："}</strong>
              {submittedResult.report.descriptionRedacted}
            </div>
            <Link
              href="/points"
              className="inline-flex items-center gap-1 text-xs font-bold text-[var(--color-trust-navy)] underline"
            >
              {isEn
                ? "View PENDING ledger entry in Points Hub →"
                : "前往點數中心查看 PENDING 帳本紀錄 →"}
            </Link>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--color-action-coral)] hover:bg-[var(--color-action-coral-hover)] disabled:opacity-60 px-5 py-3 text-sm sm:text-base font-bold text-white shadow-xs transition-colors cursor-pointer"
        >
          <Send className="w-4 h-4" />
          <span>
            {submitting
              ? isEn
                ? "Sanitizing & Submitting..."
                : "安全加密與去識別送出中..."
              : isEn
                ? "Submit Anonymous De-Identified Scam Report"
                : "提交匿名去識別 AI 詐騙通報"}
          </span>
        </button>
      </form>

      <div className="lg:col-span-5 space-y-5">
        <div className="ngo-card p-5 bg-[var(--color-trust-navy-soft)]/60 border-[var(--color-trust-navy)]/15 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[var(--color-trust-navy)]">
            <Coins className="w-4 h-4 text-[var(--color-eco-teal-deep)]" />
            <span>
              {isEn
                ? "Verified Sample Reward: +150 WonderPoints"
                : "有效樣本激勵：+150 WonderPoints"}
            </span>
          </div>
          <p className="text-xs text-[var(--color-ink-secondary)] leading-relaxed">
            {isEn
              ? "Every submission records a PENDING double-entry credit; once the AI Fraud Intelligence Lab verifies the novel pattern, it settles to SETTLED alongside non-transferable Reputation."
              : "送出通報即於複式帳本建立 PENDING 分錄；經 AI 詐騙情資拆解實驗室核實為有效新樣本後，結算為 SETTLED 並加計不可轉讓聲譽值。"}
          </p>
        </div>

        <div className="ngo-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[var(--color-trust-navy)] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[var(--color-action-coral)]" />
              {isEn ? "Recent De-Identified Alerts" : "近期去識別化通報快報"}
            </h3>
            <span className="tabular-nums-strict text-xs font-semibold text-[var(--color-ink-muted)]">
              {isEn ? `Latest ${recentReports.length}` : `最新 ${recentReports.length} 筆`}
            </span>
          </div>

          <div className="space-y-3">
            {recentReports.slice(0, 5).map((r) => (
              <article
                key={r.id}
                className="rounded-xl border border-[var(--color-border-subtle)] p-3.5 space-y-1.5 bg-slate-50/70"
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px]">
                  <span className="inline-flex items-center gap-1 font-bold text-[var(--color-alert-crimson)]">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    {isEn ? r.scamTechniqueEn ?? r.scamTechnique : r.scamTechnique}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 font-bold ${
                      r.status === "VERIFIED"
                        ? "bg-[var(--color-eco-teal-soft)] text-[var(--color-eco-teal-deep)]"
                        : "bg-amber-50 text-amber-800"
                    }`}
                  >
                    {r.status === "VERIFIED"
                      ? "Verified"
                      : isEn
                        ? "Pending Review"
                        : "審核中"}
                  </span>
                </div>
                <p className="text-xs text-[var(--color-ink-secondary)] leading-relaxed">
                  {isEn ? r.descriptionRedactedEn ?? r.descriptionRedacted : r.descriptionRedacted}
                </p>
                <div className="text-[11px] text-[var(--color-ink-muted)] flex items-center justify-between">
                  <span>{isEn ? r.channelEn ?? r.channel : r.channel}</span>
                  <span>
                    {r.piiRedactedCount > 0
                      ? isEn
                        ? `${r.piiRedactedCount} PII redacted`
                        : `已自動遮罩 ${r.piiRedactedCount} 處 PII`
                      : isEn
                        ? "Clean (no PII)"
                        : "無個資"}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
