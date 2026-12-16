"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Coins,
  EyeOff,
  Lock,
  Send,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { sanitizePiiText } from "@/lib/security/piiSanitizer";
import type { ScamReportRecord } from "@/app/api/scam-reports/route";

const CHANNELS = [
  "LINE / 通訊軟體",
  "電話語音 / 視訊",
  "社群媒體廣告（FB/IG/Threads）",
  "電子郵件 / 釣魚網站",
  "假冒公益勸募平台",
  "其他管道",
];

const TECHNIQUES = [
  "AI 語音克隆（冒充親友／主管）",
  "Deepfake 深偽視訊通話",
  "生成式釣魚連結／假登入頁",
  "假冒名人或公益機構投資／勸募",
  "AI 客服誘導下載遠端控制 App",
  "其他新型 AI 詐騙手法",
];

export function ScamReportForm() {
  const [channel, setChannel] = useState(CHANNELS[0]);
  const [scamTechnique, setScamTechnique] = useState(TECHNIQUES[0]);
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

  const piiScan = useMemo(() => sanitizePiiText(description), [description]);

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
          channel,
          scamTechnique,
          riskLevel,
          reporterAlias: reporterAlias.trim() || "匿名通報者",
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
        setError(data.error ?? "送出通報失敗，請稍後再試。");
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
      setError("網路連線異常，請稍後再試。");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left 7 Cols: Report Form with Real-Time PII Guard */}
      <form onSubmit={handleSubmit} className="lg:col-span-7 ngo-card p-6 sm:p-8 space-y-5">
        <div className="flex items-center justify-between gap-2 border-b border-[var(--color-border-subtle)] pb-4">
          <h2 className="text-lg sm:text-xl font-extrabold text-[var(--color-trust-navy)]">
            匿名去識別通報表單
          </h2>
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-eco-teal-soft)] text-[var(--color-eco-teal-deep)] px-3 py-1 text-xs font-bold">
            <Lock className="w-3.5 h-3.5" />
            PII 自動偵測防護中
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block space-y-1.5 text-sm font-semibold text-[var(--color-ink-primary)]">
            <span>發生管道 *</span>
            <select
              value={channel}
              onChange={(e) => setChannel(e.target.value)}
              className="w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 py-2.5 text-sm font-normal"
            >
              {CHANNELS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5 text-sm font-semibold text-[var(--color-ink-primary)]">
            <span>疑似 AI 詐騙手法 *</span>
            <select
              value={scamTechnique}
              onChange={(e) => setScamTechnique(e.target.value)}
              className="w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 py-2.5 text-sm font-normal"
            >
              {TECHNIQUES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block space-y-1.5 text-sm font-semibold text-[var(--color-ink-primary)]">
            <span>自評風險等級</span>
            <select
              value={riskLevel}
              onChange={(e) =>
                setRiskLevel(e.target.value as "CRITICAL" | "HIGH" | "MEDIUM")
              }
              className="w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 py-2.5 text-sm font-normal"
            >
              <option value="CRITICAL">極高（涉金錢轉帳／深偽視訊／語音克隆）</option>
              <option value="HIGH">高（釣魚連結／假冒公益機構）</option>
              <option value="MEDIUM">中（可疑話術／尚未受損）</option>
            </select>
          </label>

          <label className="block space-y-1.5 text-sm font-semibold text-[var(--color-ink-primary)]">
            <span>顯示代稱（選填，預設匿名）</span>
            <input
              type="text"
              value={reporterAlias}
              onChange={(e) => setReporterAlias(e.target.value)}
              placeholder="例如：匿名志工、台北社區夥伴"
              maxLength={40}
              className="w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 py-2.5 text-sm font-normal"
            />
          </label>
        </div>

        <label className="block space-y-1.5 text-sm font-semibold text-[var(--color-ink-primary)]">
          <span>事件經過與可疑話術特徵（請勿填入真實個資，系統會即時偵測）*</span>
          <textarea
            rows={5}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="請描述對方開場話術、可疑語音／視訊破綻、誘導步驟或假網域特徵（例如：對方聲稱手機壞掉改打 0912-345-678 要求匯款...）"
            className={`w-full rounded-lg border px-3.5 py-2.5 text-sm font-normal leading-relaxed ${
              piiScan.hasPii
                ? "border-[var(--color-alert-crimson)] bg-red-50/40"
                : "border-[var(--color-border-strong)] bg-white"
            }`}
          />
        </label>

        {/* Live PII Detection Warning Banner */}
        {piiScan.hasPii && (
          <div
            role="alert"
            data-testid="pii-warning-banner"
            className="rounded-xl border-2 border-[var(--color-alert-crimson)] bg-[var(--color-alert-crimson-soft)] p-4 space-y-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-5 h-5 text-[var(--color-alert-crimson)] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="text-sm font-extrabold text-[var(--color-alert-crimson)]">
                    偵測到 {piiScan.totalMatches} 處疑似敏感個人資料（PII 去識別警示）
                  </div>
                  <p className="text-xs text-red-900 leading-relaxed">
                    為保護當事人與通報者隱私，建議立即點擊下方按鈕自動遮罩；即使直接送出，API 端也會強制去識別化後才寫入情資庫。
                  </p>
                </div>
              </div>
            </div>

            <ul className="space-y-1 text-xs text-red-950 bg-white/80 rounded-lg p-3 border border-red-200">
              {piiScan.findings.map((f) => (
                <li key={f.category} className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold">
                    • {f.label}（{f.count} 處）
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
              <span>一鍵自動遮罩敏感個資</span>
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
            我確認本通報已移除真實姓名與病歷細節，並同意去識別化後的詐騙手法特徵公開於聯盟防詐情資庫供大眾預警。
          </span>
        </label>

        {error && (
          <div role="alert" className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm font-semibold text-[var(--color-alert-crimson)]">
            {error}
          </div>
        )}

        {submittedResult && (
          <div className="rounded-xl bg-[var(--color-eco-teal-soft)] border border-teal-300 p-4 space-y-2">
            <div className="flex items-center gap-2 text-sm font-extrabold text-[var(--color-eco-teal-deep)]">
              <CheckCircle2 className="w-5 h-5" />
              <span>通報已安全收件！案件編號：{submittedResult.report.id}</span>
            </div>
            <p className="text-xs text-teal-950 leading-relaxed">
              {submittedResult.piiAutoRedacted
                ? "系統已於儲存前自動遮罩文中敏感個資。"
                : "文中未偵測到個人敏感資訊。"}
              已於複式帳本登錄{" "}
              <strong className="tabular-nums-strict">+{submittedResult.pendingRewardPoints} WP（審核中）</strong>
              ，待情資組驗證後結算入帳。
            </p>
            <div className="rounded-lg bg-white p-3 text-xs text-[var(--color-ink-secondary)] border border-teal-200">
              <strong>入庫去識別內容預覽：</strong>
              {submittedResult.report.descriptionRedacted}
            </div>
            <Link
              href="/points"
              className="inline-flex items-center gap-1 text-xs font-bold text-[var(--color-trust-navy)] underline"
            >
              前往點數中心查看 PENDING 帳本紀錄 →
            </Link>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--color-action-coral)] hover:bg-[var(--color-action-coral-hover)] disabled:opacity-60 px-5 py-3 text-sm sm:text-base font-bold text-white shadow-xs transition-colors cursor-pointer"
        >
          <Send className="w-4 h-4" />
          <span>{submitting ? "安全加密與去識別送出中..." : "提交匿名去識別 AI 詐騙通報"}</span>
        </button>
      </form>

      {/* Right 5 Cols: Recent De-identified Feed + Incentive Card */}
      <div className="lg:col-span-5 space-y-5">
        <div className="ngo-card p-5 bg-[var(--color-trust-navy-soft)]/60 border-[var(--color-trust-navy)]/15 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[var(--color-trust-navy)]">
            <Coins className="w-4 h-4 text-[var(--color-eco-teal-deep)]" />
            <span>有效樣本激勵：+150 WonderPoints</span>
          </div>
          <p className="text-xs text-[var(--color-ink-secondary)] leading-relaxed">
            送出通報即於複式帳本建立 `PENDING` 分錄；經 AI 詐騙情資拆解實驗室核實為有效新樣本後，結算為 `SETTLED` 並加計不可轉讓聲譽值。
          </p>
        </div>

        <div className="ngo-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[var(--color-trust-navy)] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[var(--color-action-coral)]" />
              近期去識別化通報快報
            </h3>
            <span className="tabular-nums-strict text-xs font-semibold text-[var(--color-ink-muted)]">
              最新 {recentReports.length} 筆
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
                    {r.scamTechnique}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 font-bold ${
                      r.status === "VERIFIED"
                        ? "bg-[var(--color-eco-teal-soft)] text-[var(--color-eco-teal-deep)]"
                        : "bg-amber-50 text-amber-800"
                    }`}
                  >
                    {r.status === "VERIFIED" ? "Verified" : "審核中"}
                  </span>
                </div>
                <p className="text-xs text-[var(--color-ink-secondary)] leading-relaxed">
                  {r.descriptionRedacted}
                </p>
                <div className="text-[11px] text-[var(--color-ink-muted)] flex items-center justify-between">
                  <span>{r.channel}</span>
                  <span>
                    {r.piiRedactedCount > 0 ? `已自動遮罩 ${r.piiRedactedCount} 處 PII` : "無個資"}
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
