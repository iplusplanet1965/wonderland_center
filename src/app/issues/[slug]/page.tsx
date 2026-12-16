import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import heroIssuesData from "@/config/hero-issues.json";
import { FEATURED_FORUM_THREADS, PREVIEW_VOLUNTEER_TASKS } from "@/config/homeData";
import { IssueTimeline, type TimelineMilestone } from "@/components/issues/IssueTimeline";
import type { HeroIssueItem } from "@/types/issue";

const ISSUES = heroIssuesData as HeroIssueItem[];

export default async function IssueDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const issue = ISSUES.find((item) => item.slug === slug);
  if (!issue) notFound();

  const relatedThreads = FEATURED_FORUM_THREADS.filter((t) => t.issueSlug === slug);
  const relatedTasks = PREVIEW_VOLUNTEER_TASKS.filter((t) => t.issueSlug === slug);

  const milestones: TimelineMilestone[] = [
    {
      date: "2026-Q3",
      title: `啟動「${issue.shortTabLabel}」聯盟倡議與盤點`,
      description: "蒐集第一線社福組織與公民社群痛點，定義公開行動指標。",
      status: "done",
    },
    {
      date: "2026-Q4",
      title: "開放共筆指引與遠端義工微任務上線",
      description: `目前已匯聚 ${issue.stats.workingGroups} 個工作小組與 ${issue.stats.activeTasks} 項待認領任務。`,
      status: "active",
    },
    {
      date: "2027-Q1",
      title: "發布年度公開影響力與政策建議書",
      description: "彙整經驗證案例，向公私部門與跨國公民社會公開分享成果。",
      status: "upcoming",
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <Link
        href="/issues"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-trust-navy)] hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>返回所有社會議題</span>
      </Link>

      <div className="ngo-card p-6 sm:p-8 space-y-5">
        <span className="inline-flex rounded-full bg-[var(--color-trust-navy-soft)] text-[var(--color-trust-navy)] px-3 py-1 text-xs font-bold">
          {issue.badge}
        </span>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-[var(--color-trust-navy)]">
          {issue.title}
        </h1>
        <p className="text-base sm:text-lg text-[var(--color-ink-secondary)]">{issue.subtitle}</p>
        <p className="text-sm sm:text-base text-[var(--color-ink-secondary)] leading-relaxed">
          {issue.summary}
        </p>

        <div className="pt-4 border-t border-[var(--color-border-subtle)] space-y-2.5">
          <h2 className="text-base font-bold text-[var(--color-trust-navy)]">本議題核心行動重點</h2>
          <ul className="space-y-2">
            {issue.highlights.map((h) => (
              <li key={h} className="flex items-start gap-2 text-sm text-[var(--color-ink-primary)]">
                <CheckCircle2 className="w-4 h-4 text-[var(--color-eco-teal)] shrink-0 mt-1" />
                <span>{h}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href={issue.secondaryCta.href}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-action-coral)] px-4 py-2.5 text-sm font-bold text-white"
          >
            <span>{issue.secondaryCta.label}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/forum"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-trust-navy)] px-4 py-2.5 text-sm font-bold text-[var(--color-trust-navy)]"
          >
            <span>前往聯盟論壇參與討論</span>
          </Link>
        </div>
      </div>

      <IssueTimeline milestones={milestones} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="ngo-card p-6 space-y-3">
          <h2 className="text-lg font-bold text-[var(--color-trust-navy)]">關聯論壇討論</h2>
          {relatedThreads.length > 0 ? (
            relatedThreads.map((t) => (
              <Link
                key={t.id}
                href={`/forum?thread=${t.id}`}
                className="block rounded-lg border border-[var(--color-border-subtle)] p-3.5 hover:bg-slate-50"
              >
                <div className="text-sm font-bold text-[var(--color-ink-primary)]">{t.title}</div>
                <div className="text-xs text-[var(--color-ink-muted)] mt-1">{t.authorName}</div>
              </Link>
            ))
          ) : (
            <p className="text-sm text-[var(--color-ink-muted)]">
              尚無直接標記本議題的討論串，歡迎前往{" "}
              <Link href="/forum" className="text-[var(--color-trust-navy)] underline font-semibold">
                聯盟論壇
              </Link>{" "}
              發起首篇討論。
            </p>
          )}
        </div>

        <div className="ngo-card p-6 space-y-3">
          <h2 className="text-lg font-bold text-[var(--color-trust-navy)]">關聯義工任務</h2>
          {relatedTasks.length > 0 ? (
            relatedTasks.map((task) => (
              <Link
                key={task.id}
                href={`/volunteer?task=${task.id}`}
                className="block rounded-lg border border-[var(--color-border-subtle)] p-3.5 hover:bg-slate-50"
              >
                <div className="text-sm font-bold text-[var(--color-ink-primary)]">{task.title}</div>
                <div className="text-xs text-[var(--color-eco-teal-deep)] font-semibold mt-1 tabular-nums-strict">
                  +{task.rewardPoints} WP · {task.estimatedHours}
                </div>
              </Link>
            ))
          ) : (
            <p className="text-sm text-[var(--color-ink-muted)]">
              可前往{" "}
              <Link href="/volunteer" className="text-[var(--color-action-coral)] underline font-semibold">
                義工任務牆
              </Link>{" "}
              瀏覽全部遠端與專案任務。
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
