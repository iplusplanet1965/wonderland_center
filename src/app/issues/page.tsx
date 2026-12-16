import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ShieldAlert, Sparkles } from "lucide-react";
import heroIssuesData from "@/config/hero-issues.json";
import type { HeroIssueItem } from "@/types/issue";

export const metadata: Metadata = {
  title: "社會議題總覽",
  description: "瀏覽水月道場・希望之園 NGO 聯盟五大倡議主軸，含本期聚焦 AI 資訊安全與 AI 詐騙專題。",
};

export default function IssuesOverviewPage() {
  const issues = heroIssuesData as HeroIssueItem[];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-3 border-b border-[var(--color-border-subtle)] pb-6">
        <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-trust-navy)]">
          Civil Society Advocacy Tracks
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[var(--color-trust-navy)]">
          聯盟社會議題總覽
        </h1>
        <p className="text-base text-[var(--color-ink-secondary)] max-w-3xl">
          本期核心聚焦「AI 資訊安全與 AI 詐騙」，並同步推動數位隱私、高齡防詐、假訊息查核與跨國公民科技協作。
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {issues.map((issue, idx) => (
          <article
            key={issue.id}
            className={`ngo-card p-6 flex flex-col justify-between gap-5 ${
              idx === 0 ? "md:col-span-2 border-l-4 border-l-[var(--color-alert-crimson)]" : ""
            }`}
          >
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
                    idx === 0
                      ? "bg-[var(--color-alert-crimson)] text-white"
                      : "bg-[var(--color-trust-navy-soft)] text-[var(--color-trust-navy)]"
                  }`}
                >
                  {idx === 0 ? (
                    <ShieldAlert className="w-3.5 h-3.5" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                  {issue.badge}
                </span>
                <span className="tabular-nums-strict text-xs font-semibold text-[var(--color-ink-muted)]">
                  已驗證情資 {issue.stats.verifiedReports} 件 · 開放任務 {issue.stats.activeTasks} 項
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--color-trust-navy)]">
                {issue.title}
              </h2>
              <p className="text-sm sm:text-base text-[var(--color-ink-secondary)] leading-relaxed">
                {issue.summary}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[var(--color-border-subtle)]">
              <Link
                href={issue.href}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-trust-navy)] hover:bg-[var(--color-trust-navy-deep)] px-4 py-2 text-sm font-bold text-white transition-colors"
              >
                <span>{issue.primaryCta.label}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href={issue.secondaryCta.href}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border-strong)] hover:bg-slate-50 px-4 py-2 text-sm font-semibold text-[var(--color-ink-primary)] transition-colors"
              >
                <span>{issue.secondaryCta.label}</span>
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
