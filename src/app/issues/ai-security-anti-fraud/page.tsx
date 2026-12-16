import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ShieldAlert } from "lucide-react";

export const metadata: Metadata = {
  title: "AI 資訊安全與 AI 詐騙專題",
  description: "本期聚焦議題：提供一般民眾防詐自保清單與 NGO/企業資安檢核 SOP。",
};

export default function AiSecurityAntiFraudPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="rounded-2xl bg-[var(--color-trust-navy)] text-white p-6 sm:p-8 space-y-4">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-alert-crimson)] px-3 py-1 text-xs font-bold">
          <ShieldAlert className="w-3.5 h-3.5" />
          【本期聚焦議題】
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold">
          AI 資訊安全與 AI 詐騙防禦專題核心
        </h1>
        <p className="text-slate-100 max-w-3xl">
          本專題頁將於 Phase 2 展開完整「一般民眾自保專區 vs. NGO／企業決策者專區」雙受眾切換器、話術情資庫與關聯論壇／任務聚合。
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/report-scam"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-action-coral)] px-4 py-2.5 text-sm font-bold text-white"
          >
            <span>通報可疑 AI 詐騙樣本</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/volunteer?issue=ai-security-anti-fraud"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/35 bg-white/10 px-4 py-2.5 text-sm font-bold text-white"
          >
            <span>認領防詐義工任務</span>
          </Link>
        </div>
      </div>

      <div id="toolkit" className="ngo-card p-6 space-y-2">
        <h2 className="text-xl font-bold text-[var(--color-trust-navy)]">
          3 分鐘防詐自測與急救包（Phase 2 完整互動版建置中）
        </h2>
        <p className="text-sm text-[var(--color-ink-secondary)]">
          遇到疑似親友視訊借錢或假冒公益勸募，請先執行「停（掛斷）、查（改撥原號碼／家庭通關密語）、問（165 反詐騙專線）」。
        </p>
      </div>

      <div id="scam-patterns" className="ngo-card p-6 space-y-2">
        <h2 className="text-xl font-bold text-[var(--color-trust-navy)]">
          最新 AI 詐騙話術拆解情資庫
        </h2>
        <p className="text-sm text-[var(--color-ink-secondary)]">
          將於 Phase 2 接軌去識別化通報資料與聯盟論壇 Verified 解析串。
        </p>
      </div>
    </div>
  );
}
