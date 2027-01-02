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
              ? "Anonymous Safe Report · Auto-Hides Personal Info"
              : "匿名安全通報・系統自動幫您隱藏個資"}
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--color-trust-navy)]">
          {isEn
            ? "Report a Suspicious Scam & Get Quick Help"
            : "遇到詐騙？在這裡匿名回報（30 秒）並查看自保方法"}
        </h1>
        <p className="text-sm text-[var(--color-ink-secondary)] leading-relaxed">
          {isEn ? (
            <>
              If you are currently on a suspicious call or suffered financial loss, hang up immediately and dial the{" "}
              <strong>165 Anti-Fraud Hotline</strong> (or local emergency authorities). Share anonymous scam patterns below to protect others.
            </>
          ) : (
            <>
              若您已遭受財損或正在通話中，請立即掛斷並撥打 <strong>165 反詐騙諮詢專線</strong>；如果您願意分享可疑話術，幫助他人防範詐騙，可以在下方匿名提交案例。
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
            {isEn ? "Anonymous Scam Report Form" : "匿名防詐回報表單"}
          </h2>
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-eco-teal-soft)] text-[var(--color-eco-teal-deep)] px-3 py-1 text-xs font-bold">
            <Lock className="w-3.5 h-3.5" />
            {isEn ? "Auto Privacy Shield On" : "個資自動打碼保護中"}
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
            <span>{isEn ? "Suspected Scam Type *" : "疑似詐騙手法 *"}</span>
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
                  : "極高（涉金錢轉帳／換臉視訊／AI 變聲）"}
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
              ? "What Happened & Suspicious Script (No personal info—auto-hidden if detected) *"
              : "事件經過與可疑話術（請勿填入真實個資，系統會自動偵測打碼）*"}
          </span>
          <textarea
            rows={5}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={
              isEn
                ? "Describe the opening line, voice/video clues, fake links, or urgency tactics (no real names, phone numbers, or bank accounts)..."
                : "請描述對方怎麼開場、哪裡聽起來怪怪的，或對方要求怎麼做（不用填真實姓名、電話或銀行帳號）"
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
                    ? `Detected ${piiScan.totalMatches} potential personal detail(s)`
                    : `提醒：偵測到 ${piiScan.totalMatches} 處疑似個人資料（系統可幫您一鍵打碼）`}
                </div>
                <p className="text-xs text-red-900 leading-relaxed">
                  {isEn
                    ? "Click below to hide sensitive details right away. Even if you submit directly, our system automatically masks phone numbers, IDs, and account details before saving."
                    : "為了保護您與當事人的隱私，建議點擊下方按鈕一鍵打碼；即使直接送出，系統在存檔前也會自動把電話、身分證與帳號打碼隱藏，請放心分享。"}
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
              <span>{isEn ? "One-Click Hide Personal Info" : "一鍵自動隱藏個資"}</span>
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
              ? "I confirm this report leaves out real names and private records, and agree to share the anonymous scam pattern to help warn others."
              : "我確認已移除真實姓名與私密細節，並同意在隱藏個資後公開這則詐騙手法來提醒大家防範。"}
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
                  : `已安全收到您的回報！案件編號：${submittedResult.report.id}`}
              </span>
            </div>
            <p className="text-xs text-teal-950 leading-relaxed">
              {submittedResult.piiAutoRedacted
                ? isEn
                  ? "Sensitive personal info was automatically hidden before saving. "
                  : "系統已在存檔前自動幫您打碼隱藏個資。"
                : isEn
                  ? "No personal info detected. "
                  : "文中未偵測到個人敏感資訊。"}
              {isEn ? "Logged " : "已為您記錄 "}
              <strong className="tabular-nums-strict">
                {isEn
                  ? `+${submittedResult.pendingRewardPoints} pts (Reviewing)`
                  : `+${submittedResult.pendingRewardPoints} 公益點數（審核中）`}
              </strong>
              {isEn
                ? ", credited automatically once confirmed by our volunteer team."
                : "，待志工團隊確認為有效防詐案例後就會自動入帳。"}
            </p>
            <div className="rounded-lg bg-white p-3 text-xs text-[var(--color-ink-secondary)] border border-teal-200">
              <strong>{isEn ? "Saved Anonymous Preview: " : "公開提醒預覽（已藏個資）："}</strong>
              {submittedResult.report.descriptionRedacted}
            </div>
            <Link
              href="/points"
              className="inline-flex items-center gap-1 text-xs font-bold text-[var(--color-trust-navy)] underline"
            >
              {isEn
                ? "View progress in Points Hub →"
                : "前往公益點數中心查看進度 →"}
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
                ? "Protecting & Sending..."
                : "正在自動隱藏個資並送出..."
              : isEn
                ? "Submit Anonymous Scam Report"
                : "送出匿名詐騙回報"}
          </span>
        </button>
      </form>

      <div className="lg:col-span-5 space-y-5">
        <div className="ngo-card p-5 bg-[var(--color-trust-navy-soft)]/60 border-[var(--color-trust-navy)]/15 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[var(--color-trust-navy)]">
            <Coins className="w-4 h-4 text-[var(--color-eco-teal-deep)]" />
            <span>
              {isEn
                ? "Helpful Report Reward: +150 Civic Points"
                : "有效防詐回報：+150 公益點數"}
            </span>
          </div>
          <p className="text-xs text-[var(--color-ink-secondary)] leading-relaxed">
            {isEn
              ? "Every submission appears right away as Reviewing; once our volunteer team confirms it is a genuine new scam pattern, it credits automatically to your points and Trust Score."
              : "送出後會先顯示「審核中」；待志工團隊確認為有效新手法後，就會自動入帳公益點數並累積榮譽積分。"}
          </p>
        </div>

        <div className="ngo-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[var(--color-trust-navy)] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[var(--color-action-coral)]" />
              {isEn ? "Recent Anonymous Alerts" : "近期匿名防詐快報"}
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
                      ? isEn
                        ? "Confirmed"
                        : "已確認"
                      : isEn
                        ? "Reviewing"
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
                        ? `${r.piiRedactedCount} detail(s) hidden`
                        : `已自動隱藏 ${r.piiRedactedCount} 處個資`
                      : isEn
                        ? "No personal info"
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
