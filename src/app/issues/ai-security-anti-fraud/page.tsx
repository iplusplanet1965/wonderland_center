import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Clock,
  Coins,
  MessageSquare,
  ShieldAlert,
} from "lucide-react";
import { AudienceSwitcher } from "@/components/issues/AudienceSwitcher";
import { IssueTimeline, type TimelineMilestone } from "@/components/issues/IssueTimeline";
import { FEATURED_FORUM_THREADS, PREVIEW_VOLUNTEER_TASKS } from "@/config/homeData";

export const metadata: Metadata = {
  title: "AI 資訊安全與 AI 詐騙專題",
  description:
    "本期聚焦議題：一般民眾 Deepfake／語音克隆自保清單、NGO 資安檢核 SOP、關聯論壇拆解串與防詐義工任務。",
};

const AI_FRAUD_MILESTONES: TimelineMilestone[] = [
  {
    date: "2026-10",
    title: "成立「AI 詐騙情資拆解實驗室」跨組織小組",
    description: "整合 12 個社福與資安社群，建立匿名去識別通報格式與 PII 自動遮罩規則。",
    status: "done",
  },
  {
    date: "2026-12",
    title: "發布雙受眾防詐急救包 v2.1 與線上通報站",
    description: "同步提供一般民眾 3 分鐘自測表與 NGO 15 分鐘冒名勸募應變 SOP。",
    status: "active",
  },
  {
    date: "2027-Q1",
    title: "推出多語高齡防詐有聲教案與 30 個社區據點巡迴",
    description: "由聯盟雙邊點數生態投票支持錄製台語、客語、越南語與印尼語版本。",
    status: "upcoming",
  },
];

export default function AiSecurityAntiFraudPage() {
  const relatedThreads = FEATURED_FORUM_THREADS.filter(
    (t) => t.issueSlug === "ai-security-anti-fraud"
  );
  const relatedTasks = PREVIEW_VOLUNTEER_TASKS.filter(
    (t) => t.issueSlug === "ai-security-anti-fraud"
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10">
      {/* Focused Issue Hero */}
      <section className="rounded-2xl bg-gradient-to-br from-[var(--color-trust-navy-deep)] via-[var(--color-trust-navy)] to-[#14537a] text-white p-6 sm:p-10 space-y-5 shadow-sm">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-alert-crimson)] px-3 py-1 text-xs font-bold">
            <ShieldAlert className="w-3.5 h-3.5" />
            【本期聚焦議題】
          </span>
          <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-teal-200 tabular-nums-strict">
            已驗證情資 342 件 · 開放任務 18 項
          </span>
        </div>

        <h1 className="text-2xl sm:text-4xl font-extrabold leading-tight">
          AI 資訊安全與 AI 詐騙防禦專題核心
        </h1>
        <p className="text-sm sm:text-base text-slate-100 max-w-3xl leading-relaxed">
          面對生成式語音克隆、Deepfake 深偽視訊與假冒 NGO 釣魚勸募，我們將防禦知識拆分為「一般民眾即時自保」與「NGO／企業決策者治理 SOP」，並透過開放論壇與遠端義工即時更新情資。
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Link
            href="/report-scam"
            className="inline-flex items-center gap-2 rounded-lg bg-[var(--color-action-coral)] hover:bg-[var(--color-action-coral-hover)] px-5 py-2.5 text-sm font-bold text-white transition-colors"
          >
            <span>立即去識別通報可疑 AI 詐騙</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/volunteer?issue=ai-security-anti-fraud"
            className="inline-flex items-center gap-2 rounded-lg border border-white/35 bg-white/10 hover:bg-white/20 px-5 py-2.5 text-sm font-bold text-white transition-colors"
          >
            <span>認領防詐優先義工任務</span>
          </Link>
        </div>
      </section>

      {/* Dual Audience Switcher */}
      <AudienceSwitcher />

      {/* Progress Timeline */}
      <IssueTimeline title="AI 資安與防詐倡議時間軸" milestones={AI_FRAUD_MILESTONES} />

      {/* Auto-Aggregated Related Forum Threads & Volunteer Tasks */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold text-[var(--color-trust-navy)]">
              關聯論壇熱議與已驗證拆解
            </h2>
            <Link
              href="/forum?issue=ai-security-anti-fraud"
              className="text-sm font-bold text-[var(--color-trust-navy)] hover:text-[var(--color-action-coral)]"
            >
              全部論壇討論 →
            </Link>
          </div>
          <div className="space-y-3">
            {relatedThreads.map((t) => (
              <article key={t.id} className="ngo-card p-5 space-y-2.5">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {t.verified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-eco-teal-soft)] text-[var(--color-eco-teal-deep)] px-2.5 py-0.5 font-bold">
                      <BadgeCheck className="w-3.5 h-3.5" />
                      Verified 已驗證
                    </span>
                  )}
                  {t.bountyPoints && (
                    <span className="tabular-nums-strict rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 font-bold text-amber-800">
                      懸賞 +{t.bountyPoints} WP
                    </span>
                  )}
                </div>
                <h3 className="text-base font-bold text-[var(--color-ink-primary)]">
                  <Link href={`/forum?thread=${t.id}`} className="hover:text-[var(--color-trust-navy)] hover:underline">
                    {t.title}
                  </Link>
                </h3>
                <p className="text-sm text-[var(--color-ink-secondary)]">{t.excerpt}</p>
                <div className="flex items-center justify-between text-xs text-[var(--color-ink-muted)] pt-2 border-t border-[var(--color-border-subtle)]">
                  <span>{t.authorName}</span>
                  <span className="tabular-nums-strict inline-flex items-center gap-1 font-semibold text-[var(--color-trust-navy)]">
                    <MessageSquare className="w-3.5 h-3.5" />
                    {t.replyCount} 則回覆
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold text-[var(--color-trust-navy)]">
              本議題開放義工任務
            </h2>
            <Link
              href="/volunteer?issue=ai-security-anti-fraud"
              className="text-sm font-bold text-[var(--color-action-coral)] hover:underline"
            >
              認領更多 →
            </Link>
          </div>
          <div className="space-y-3">
            {relatedTasks.map((task) => (
              <article key={task.id} className="ngo-card p-5 space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[var(--color-ink-muted)]">
                    {task.organization}
                  </span>
                  <span className="tabular-nums-strict inline-flex items-center gap-1 rounded-full bg-[var(--color-eco-teal-soft)] text-[var(--color-eco-teal-deep)] px-2.5 py-0.5 font-bold">
                    <Coins className="w-3.5 h-3.5" />+{task.rewardPoints} WP
                  </span>
                </div>
                <h3 className="text-base font-bold text-[var(--color-ink-primary)]">
                  {task.title}
                </h3>
                <div className="flex items-center justify-between pt-2 border-t border-[var(--color-border-subtle)] text-xs">
                  <span className="inline-flex items-center gap-1 text-[var(--color-ink-muted)]">
                    <Clock className="w-3.5 h-3.5" />
                    {task.estimatedHours}
                  </span>
                  <Link
                    href={`/volunteer?task=${task.id}`}
                    className="rounded-lg bg-[var(--color-action-coral)] px-3 py-1.5 font-bold text-white"
                  >
                    立即認領
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
