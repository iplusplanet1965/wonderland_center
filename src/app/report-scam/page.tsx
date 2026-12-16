import type { Metadata } from "next";
import { ShieldAlert } from "lucide-react";

export const metadata: Metadata = {
  title: "去識別化 AI 詐騙快速通報",
  description: "匿名提交疑似 AI 語音克隆、深偽視訊或釣魚話術，內建 PII 個資自動警示與遮罩。",
};

export default function ReportScamPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="rounded-2xl bg-[var(--color-alert-crimson-soft)] border border-red-200 p-6 space-y-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-alert-crimson)]">
          <ShieldAlert className="w-4 h-4" />
          <span>去識別化匿名通報原則</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--color-trust-navy)]">
          AI 詐騙樣本快速通報與急救站
        </h1>
        <p className="text-sm text-[var(--color-ink-secondary)]">
          Phase 2 將上線完整去識別通報表單與 `piiSanitizer.ts`（自動偵測並遮罩身分證字號、台灣手機號碼與銀行帳號）＋ `/api/scam-reports`。
        </p>
      </div>
    </div>
  );
}
