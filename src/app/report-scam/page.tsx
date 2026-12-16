import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, PhoneCall, ShieldAlert } from "lucide-react";
import { ScamReportForm } from "@/components/scam/ScamReportForm";

export const metadata: Metadata = {
  title: "去識別化 AI 詐騙快速通報",
  description:
    "匿名提交疑似 AI 語音克隆、深偽視訊或釣魚話術，內建前後端 PII 身分證／手機／銀行帳號自動警示與遮罩。",
};

export default function ReportScamPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <div className="rounded-2xl bg-[var(--color-alert-crimson-soft)] border border-red-200 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-2 max-w-3xl">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-alert-crimson)]">
            <ShieldAlert className="w-4 h-4" />
            <span>去識別化匿名通報・即時 PII 個資防呆遮罩</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--color-trust-navy)]">
            AI 詐騙樣本快速通報與防詐急救站
          </h1>
          <p className="text-sm text-[var(--color-ink-secondary)] leading-relaxed">
            若您已遭受財損或正在通話中，請立即掛斷並撥打 <strong>165 反詐騙諮詢專線</strong>；若您願意分享可疑話術幫助他人避險，請於下方提交去識別樣本。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <a
            href="tel:165"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-alert-crimson)] px-4 py-2.5 text-sm font-bold text-white"
          >
            <PhoneCall className="w-4 h-4" />
            <span>撥打 165 反詐騙</span>
          </a>
          <Link
            href="/issues/ai-security-anti-fraud#toolkit"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-trust-navy)] bg-white px-4 py-2.5 text-sm font-bold text-[var(--color-trust-navy)]"
          >
            <span>3 分鐘防詐急救包</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      <ScamReportForm />
    </div>
  );
}
