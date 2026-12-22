"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Clock,
  Coins,
  MessageSquare,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { AudienceSwitcher } from "@/components/issues/AudienceSwitcher";
import { IssueTimeline, type TimelineMilestone } from "@/components/issues/IssueTimeline";
import { DualFlywheelEcosystem } from "@/components/ecosystem/DualFlywheelEcosystem";
import { FEATURED_FORUM_THREADS, PREVIEW_VOLUNTEER_TASKS } from "@/config/homeData";
import type { HeroIssueItem } from "@/types/issue";

const AI_FRAUD_MILESTONES: TimelineMilestone[] = [
  {
    date: "2026-10",
    title: "成立「AI 詐騙情資拆解實驗室」跨組織小組",
    titleEn: "Launched the Cross-Org AI Fraud Intelligence Lab",
    description: "整合 12 個社福與資安社群，建立匿名去識別通報格式與 PII 自動遮罩規則。",
    descriptionEn:
      "United 12 civil-society and security communities around de-identified threat schemas and automated PII redaction.",
    status: "done",
  },
  {
    date: "2026-12",
    title: "發布雙受眾防詐急救包 v2.1 與線上通報站",
    titleEn: "Released Dual-Audience Anti-Fraud Toolkit v2.1 & Portal",
    description: "同步提供一般民眾 3 分鐘自測表與 NGO 15 分鐘冒名勸募應變 SOP。",
    descriptionEn:
      "Shipped the 3-minute citizen risk scorer alongside the 15-minute NGO spoofed-charity incident SOP.",
    status: "active",
  },
  {
    date: "2027-Q1",
    title: "推出多語高齡防詐有聲教案與 30 個社區據點巡迴",
    titleEn: "Multilingual Senior Audio Kits & 30-Hub Community Rollout",
    description: "由聯盟雙邊點數生態投票支持錄製台語、客語、越南語與印尼語版本。",
    descriptionEn:
      "Funded through bilateral civic points voting to produce audio guides across four regional languages.",
    status: "upcoming",
  },
];

export function IssuesOverviewClient({ issues }: { issues: HeroIssueItem[] }) {
  const { isEn } = useLocale();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-3 border-b border-[var(--color-border-subtle)] pb-6">
        <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-trust-navy)]">
          Civil Society Advocacy Tracks
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[var(--color-trust-navy)]">
          {isEn ? "Alliance Social Issues Directory" : "聯盟社會議題總覽"}
        </h1>
        <p className="text-base text-[var(--color-ink-secondary)] max-w-3xl">
          {isEn
            ? "Our current flagship track focuses on AI Cybersecurity & Anti-Fraud, alongside standing programs in digital privacy, senior protection, disinformation verification, and global civic tech."
            : "本期核心聚焦「AI 資訊安全與 AI 詐騙」，並同步推動數位隱私、高齡防詐、假訊息查核與跨國公民科技協作。"}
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
                  {isEn ? issue.badgeEn : issue.badge}
                </span>
                <span className="tabular-nums-strict text-xs font-semibold text-[var(--color-ink-muted)]">
                  {isEn
                    ? `Open Intake · ${issue.stats.activeTasks} missions open for application`
                    : `開放情資通報 · ${issue.stats.activeTasks} 項任務接受申請中`}
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--color-trust-navy)]">
                {isEn ? issue.titleEn : issue.title}
              </h2>
              <p className="text-sm sm:text-base text-[var(--color-ink-secondary)] leading-relaxed">
                {isEn ? issue.summaryEn : issue.summary}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[var(--color-border-subtle)]">
              <Link
                href={issue.href}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-trust-navy)] hover:bg-[var(--color-trust-navy-deep)] px-4 py-2 text-sm font-bold text-white transition-colors"
              >
                <span>{isEn ? issue.primaryCta.labelEn : issue.primaryCta.label}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href={issue.secondaryCta.href}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border-strong)] hover:bg-slate-50 px-4 py-2 text-sm font-semibold text-[var(--color-ink-primary)] transition-colors"
              >
                <span>{isEn ? issue.secondaryCta.labelEn : issue.secondaryCta.label}</span>
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export function AiSecurityHubClient() {
  const { isEn } = useLocale();
  const relatedThreads = FEATURED_FORUM_THREADS.filter(
    (t) => t.issueSlug === "ai-security-anti-fraud"
  );
  const relatedTasks = PREVIEW_VOLUNTEER_TASKS.filter(
    (t) => t.issueSlug === "ai-security-anti-fraud"
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10">
      <section className="rounded-2xl bg-gradient-to-br from-[var(--color-trust-navy-deep)] via-[var(--color-trust-navy)] to-[#14537a] text-white p-6 sm:p-10 space-y-5 shadow-sm">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-alert-crimson)] px-3 py-1 text-xs font-bold">
            <ShieldAlert className="w-3.5 h-3.5" />
            {isEn ? "FEATURED ISSUE" : "【本期聚焦議題】"}
          </span>
          <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-teal-200 tabular-nums-strict">
            {isEn
              ? "Open Threat Intake · Volunteer & NGO Applications Open"
              : "開放防詐通報 · 歡迎義工與公益團體申請加入"}
          </span>
        </div>

        <h1 className="text-2xl sm:text-4xl font-extrabold leading-tight">
          {isEn
            ? "AI Cybersecurity & AI Anti-Fraud Defense Hub"
            : "AI 資訊安全與 AI 詐騙防禦專題核心"}
        </h1>
        <p className="text-sm sm:text-base text-slate-100 max-w-3xl leading-relaxed">
          {isEn
            ? "Confronting generative voice cloning, deepfake video calls, and spoofed NGO fundraising with dual-audience playbooks—separating practical citizen self-defense from organizational security governance."
            : "面對生成式語音克隆、Deepfake 深偽視訊與假冒 NGO 釣魚勸募，我們將防禦知識拆分為「一般民眾即時自保」與「NGO／企業決策者治理 SOP」，並透過開放論壇與遠端義工即時更新情資。"}
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Link
            href="/report-scam"
            className="inline-flex items-center gap-2 rounded-lg bg-[var(--color-action-coral)] hover:bg-[var(--color-action-coral-hover)] px-5 py-2.5 text-sm font-bold text-white transition-colors"
          >
            <span>
              {isEn ? "Submit De-Identified AI Scam Report" : "立即去識別通報可疑 AI 詐騙"}
            </span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/volunteer?issue=ai-security-anti-fraud"
            className="inline-flex items-center gap-2 rounded-lg border border-white/35 bg-white/10 hover:bg-white/20 px-5 py-2.5 text-sm font-bold text-white transition-colors"
          >
            <span>{isEn ? "Claim Anti-Fraud Missions" : "認領防詐優先義工任務"}</span>
          </Link>
        </div>
      </section>

      <AudienceSwitcher />

      <IssueTimeline
        title="AI 資安與防詐倡議時間軸"
        titleEn="AI Security & Anti-Fraud Roadmap"
        milestones={AI_FRAUD_MILESTONES}
      />

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold text-[var(--color-trust-navy)]">
              {isEn ? "Related Forum Threads & Verified Analyses" : "關聯論壇熱議與已驗證拆解"}
            </h2>
            <Link
              href="/forum?issue=ai-security-anti-fraud"
              className="text-sm font-bold text-[var(--color-trust-navy)] hover:text-[var(--color-action-coral)]"
            >
              {isEn ? "All Discussions →" : "全部論壇討論 →"}
            </Link>
          </div>
          <div className="space-y-3">
            {relatedThreads.map((t) => (
              <article key={t.id} className="ngo-card p-5 space-y-2.5">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {t.verified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-eco-teal-soft)] text-[var(--color-eco-teal-deep)] px-2.5 py-0.5 font-bold">
                      <BadgeCheck className="w-3.5 h-3.5" />
                      {isEn ? "Verified Analysis" : "Verified 已驗證"}
                    </span>
                  )}
                  {t.bountyPoints && (
                    <span className="tabular-nums-strict rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 font-bold text-amber-800">
                      {isEn ? `Bounty +${t.bountyPoints} WP` : `懸賞 +${t.bountyPoints} WP`}
                    </span>
                  )}
                </div>
                <h3 className="text-base font-bold text-[var(--color-ink-primary)]">
                  <Link
                    href={`/forum?thread=${t.id}`}
                    className="hover:text-[var(--color-trust-navy)] hover:underline"
                  >
                    {isEn ? t.titleEn : t.title}
                  </Link>
                </h3>
                <p className="text-sm text-[var(--color-ink-secondary)]">
                  {isEn ? t.excerptEn : t.excerpt}
                </p>
                <div className="flex items-center justify-between text-xs text-[var(--color-ink-muted)] pt-2 border-t border-[var(--color-border-subtle)]">
                  <span>{isEn ? t.authorNameEn : t.authorName}</span>
                  <span className="tabular-nums-strict inline-flex items-center gap-1 font-semibold text-[var(--color-trust-navy)]">
                    <MessageSquare className="w-3.5 h-3.5" />
                    {isEn ? `${t.replyCount} replies` : `${t.replyCount} 則回覆`}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold text-[var(--color-trust-navy)]">
              {isEn ? "Open Volunteer Missions" : "本議題開放義工任務"}
            </h2>
            <Link
              href="/volunteer?issue=ai-security-anti-fraud"
              className="text-sm font-bold text-[var(--color-action-coral)] hover:underline"
            >
              {isEn ? "View More →" : "認領更多 →"}
            </Link>
          </div>
          <div className="space-y-3">
            {relatedTasks.map((task) => (
              <article key={task.id} className="ngo-card p-5 space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[var(--color-ink-muted)]">
                    {isEn ? task.organizationEn : task.organization}
                  </span>
                  <span className="tabular-nums-strict inline-flex items-center gap-1 rounded-full bg-[var(--color-eco-teal-soft)] text-[var(--color-eco-teal-deep)] px-2.5 py-0.5 font-bold">
                    <Coins className="w-3.5 h-3.5" />+{task.rewardPoints} WP
                  </span>
                </div>
                <h3 className="text-base font-bold text-[var(--color-ink-primary)]">
                  {isEn ? task.titleEn : task.title}
                </h3>
                <div className="flex items-center justify-between pt-2 border-t border-[var(--color-border-subtle)] text-xs">
                  <span className="inline-flex items-center gap-1 text-[var(--color-ink-muted)]">
                    <Clock className="w-3.5 h-3.5" />
                    {isEn ? task.estimatedHoursEn : task.estimatedHours}
                  </span>
                  <Link
                    href={`/volunteer?task=${task.id}`}
                    className="rounded-lg bg-[var(--color-action-coral)] px-3 py-1.5 font-bold text-white"
                  >
                    {isEn ? "Claim Now" : "立即認領"}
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

export function IssueDetailClient({ issue }: { issue: HeroIssueItem }) {
  const { isEn } = useLocale();
  const relatedThreads = FEATURED_FORUM_THREADS.filter((t) => t.issueSlug === issue.slug);
  const relatedTasks = PREVIEW_VOLUNTEER_TASKS.filter((t) => t.issueSlug === issue.slug);

  const milestones: TimelineMilestone[] = [
    {
      date: "2026-Q3",
      title: `啟動「${issue.shortTabLabel}」聯盟倡議與盤點`,
      titleEn: `Initiated "${issue.shortTabLabelEn}" Coalition Scoping`,
      description: "蒐集第一線社福組織與公民社群痛點，定義公開行動指標。",
      descriptionEn:
        "Gathered frontline civil-society needs and published open impact benchmarks.",
      status: "done",
    },
    {
      date: "2026-Q4",
      title: "開放共筆指引與遠端義工微任務上線",
      titleEn: "Open Playbooks & Remote Micro-Tasks Live",
      description: `開放 ${issue.stats.workingGroups} 個專題工作小組與 ${issue.stats.activeTasks} 項遠端義工微任務，歡迎理念相同的夥伴申請加入。`,
      descriptionEn: `Opening ${issue.stats.workingGroups} thematic working groups and ${issue.stats.activeTasks} remote volunteer missions—welcoming mission-aligned contributors to apply.`,
      status: "active",
    },
    {
      date: "2027-Q1",
      title: "發布年度公開影響力與政策建議書",
      titleEn: "Annual Open Impact & Policy Recommendations",
      description: "彙整經驗證案例，向公私部門與跨國公民社會公開分享成果。",
      descriptionEn:
        "Synthesizing verified cases into open policy recommendations for public and civic partners.",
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
        <span>{isEn ? "Back to All Social Issues" : "返回所有社會議題"}</span>
      </Link>

      <div className="ngo-card p-6 sm:p-8 space-y-5">
        <span className="inline-flex rounded-full bg-[var(--color-trust-navy-soft)] text-[var(--color-trust-navy)] px-3 py-1 text-xs font-bold">
          {isEn ? issue.badgeEn : issue.badge}
        </span>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-[var(--color-trust-navy)]">
          {isEn ? issue.titleEn : issue.title}
        </h1>
        <p className="text-base sm:text-lg text-[var(--color-ink-secondary)]">
          {isEn ? issue.subtitleEn : issue.subtitle}
        </p>
        <p className="text-sm sm:text-base text-[var(--color-ink-secondary)] leading-relaxed">
          {isEn ? issue.summaryEn : issue.summary}
        </p>

        <div className="pt-4 border-t border-[var(--color-border-subtle)] space-y-2.5">
          <h2 className="text-base font-bold text-[var(--color-trust-navy)]">
            {isEn ? "Key Action Priorities" : "本議題核心行動重點"}
          </h2>
          <ul className="space-y-2">
            {(isEn ? issue.highlightsEn : issue.highlights).map((h) => (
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
            <span>{isEn ? issue.secondaryCta.labelEn : issue.secondaryCta.label}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/forum"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-trust-navy)] px-4 py-2.5 text-sm font-bold text-[var(--color-trust-navy)]"
          >
            <span>{isEn ? "Join Discussion on Forum" : "前往聯盟論壇參與討論"}</span>
          </Link>
        </div>
      </div>

      <IssueTimeline milestones={milestones} />

      <DualFlywheelEcosystem variant="light" />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="ngo-card p-6 space-y-3">
          <h2 className="text-lg font-bold text-[var(--color-trust-navy)]">
            {isEn ? "Related Forum Threads" : "關聯論壇討論"}
          </h2>
          {relatedThreads.length > 0 ? (
            relatedThreads.map((t) => (
              <Link
                key={t.id}
                href={`/forum?thread=${t.id}`}
                className="block rounded-lg border border-[var(--color-border-subtle)] p-3.5 hover:bg-slate-50"
              >
                <div className="text-sm font-bold text-[var(--color-ink-primary)]">
                  {isEn ? t.titleEn : t.title}
                </div>
                <div className="text-xs text-[var(--color-ink-muted)] mt-1">
                  {isEn ? t.authorNameEn : t.authorName}
                </div>
              </Link>
            ))
          ) : (
            <p className="text-sm text-[var(--color-ink-muted)]">
              {isEn ? (
                <>
                  No threads tagged yet—start the first conversation in the{" "}
                  <Link href="/forum" className="text-[var(--color-trust-navy)] underline font-semibold">
                    Alliance Forum
                  </Link>
                  .
                </>
              ) : (
                <>
                  尚無直接標記本議題的討論串，歡迎前往{" "}
                  <Link href="/forum" className="text-[var(--color-trust-navy)] underline font-semibold">
                    聯盟論壇
                  </Link>{" "}
                  發起首篇討論。
                </>
              )}
            </p>
          )}
        </div>

        <div className="ngo-card p-6 space-y-3">
          <h2 className="text-lg font-bold text-[var(--color-trust-navy)]">
            {isEn ? "Related Volunteer Tasks" : "關聯義工任務"}
          </h2>
          {relatedTasks.length > 0 ? (
            relatedTasks.map((task) => (
              <Link
                key={task.id}
                href={`/volunteer?task=${task.id}`}
                className="block rounded-lg border border-[var(--color-border-subtle)] p-3.5 hover:bg-slate-50"
              >
                <div className="text-sm font-bold text-[var(--color-ink-primary)]">
                  {isEn ? task.titleEn : task.title}
                </div>
                <div className="text-xs text-[var(--color-eco-teal-deep)] font-semibold mt-1 tabular-nums-strict">
                  +{task.rewardPoints} WP · {isEn ? task.estimatedHoursEn : task.estimatedHours}
                </div>
              </Link>
            ))
          ) : (
            <p className="text-sm text-[var(--color-ink-muted)]">
              {isEn ? (
                <>
                  Explore all remote and project missions on the{" "}
                  <Link href="/volunteer" className="text-[var(--color-action-coral)] underline font-semibold">
                    Volunteer Task Wall
                  </Link>
                  .
                </>
              ) : (
                <>
                  可前往{" "}
                  <Link href="/volunteer" className="text-[var(--color-action-coral)] underline font-semibold">
                    義工任務牆
                  </Link>{" "}
                  瀏覽全部遠端與專案任務。
                </>
              )}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
