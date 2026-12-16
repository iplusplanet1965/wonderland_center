"use client";

import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Coins,
  MessageSquare,
  Pin,
  Users,
} from "lucide-react";
import {
  FEATURED_FORUM_THREADS,
  FEATURED_WORKING_GROUPS,
} from "@/config/homeData";
import { useLocale } from "@/components/i18n/LocaleProvider";
import type { ForumPostType } from "@/types/forum";

const POST_TYPE_META: Record<
  ForumPostType,
  { label: string; labelEn: string; style: string }
> = {
  scam_report: {
    label: "詐騙樣本通報",
    labelEn: "Scam Report",
    style: "bg-[var(--color-alert-crimson-soft)] text-[var(--color-alert-crimson)]",
  },
  discussion: {
    label: "一般討論",
    labelEn: "Discussion",
    style: "bg-[var(--color-trust-navy-soft)] text-[var(--color-trust-navy)]",
  },
  co_edit: {
    label: "共筆提案",
    labelEn: "Co-Edit",
    style: "bg-[var(--color-eco-teal-soft)] text-[var(--color-eco-teal-deep)]",
  },
  poll: {
    label: "議題投票",
    labelEn: "Poll",
    style: "bg-[var(--color-action-coral-soft)] text-[var(--color-action-coral)]",
  },
};

export function ForumGroupsPreview() {
  const { isEn } = useLocale();

  return (
    <section
      aria-labelledby="forum-preview-heading"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-eco-teal-deep)]">
            Alliance Forum & Working Groups
          </span>
          <h2
            id="forum-preview-heading"
            className="text-2xl sm:text-3xl font-extrabold text-[var(--color-trust-navy)] mt-1"
          >
            {isEn ? "Active Forum Threads & Working Groups" : "聯盟論壇熱議與專題工作小組"}
          </h2>
        </div>
        <div className="flex items-center gap-4 text-sm font-bold">
          <Link
            href="/forum"
            className="inline-flex items-center gap-1 text-[var(--color-trust-navy)] hover:text-[var(--color-action-coral)]"
          >
            <span>{isEn ? "Enter Forum" : "進入論壇"}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/forum/groups"
            className="inline-flex items-center gap-1 text-[var(--color-eco-teal-deep)] hover:underline"
          >
            <span>{isEn ? "All Working Groups" : "所有工作小組"}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-3.5">
          {FEATURED_FORUM_THREADS.map((thread) => {
            const typeMeta = POST_TYPE_META[thread.postType];
            const tags = isEn ? thread.tagsEn : thread.tags;
            const authorOrg = isEn ? thread.authorOrgEn : thread.authorOrg;
            return (
              <article
                key={thread.id}
                className="ngo-card p-5 hover:border-[var(--color-trust-navy)]/40 transition-colors"
              >
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {thread.pinned && (
                    <span className="inline-flex items-center gap-1 font-bold text-[var(--color-trust-navy)]">
                      <Pin className="w-3.5 h-3.5" aria-hidden="true" />
                      {isEn ? "Pinned" : "置頂"}
                    </span>
                  )}
                  <span className={`rounded-full px-2.5 py-0.5 font-bold ${typeMeta.style}`}>
                    {isEn ? typeMeta.labelEn : typeMeta.label}
                  </span>
                  {thread.verified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-eco-teal-soft)] text-[var(--color-eco-teal-deep)] px-2.5 py-0.5 font-bold">
                      <BadgeCheck className="w-3.5 h-3.5" aria-hidden="true" />
                      {isEn ? "Verified Analysis" : "Verified 已驗證解析"}
                    </span>
                  )}
                  {thread.bountyPoints && (
                    <span className="tabular-nums-strict inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 px-2.5 py-0.5 font-bold ml-auto">
                      <Coins className="w-3.5 h-3.5" aria-hidden="true" />
                      {isEn ? `Bounty +${thread.bountyPoints} WP` : `懸賞 +${thread.bountyPoints} WP`}
                    </span>
                  )}
                </div>

                <h3 className="mt-2.5 text-base sm:text-[17px] font-bold text-[var(--color-ink-primary)] leading-snug">
                  <Link
                    href={`/forum?thread=${thread.id}`}
                    className="hover:text-[var(--color-trust-navy)] hover:underline"
                  >
                    {isEn ? thread.titleEn : thread.title}
                  </Link>
                </h3>
                <p className="mt-1.5 text-sm text-[var(--color-ink-secondary)] line-clamp-2">
                  {isEn ? thread.excerptEn : thread.excerpt}
                </p>

                <div className="mt-3.5 pt-3 border-t border-[var(--color-border-subtle)] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--color-ink-muted)]">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-semibold text-[var(--color-ink-secondary)]">
                      {isEn ? thread.authorNameEn : thread.authorName}
                    </span>
                    {authorOrg && <span>· {authorOrg}</span>}
                    {tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                  <span className="tabular-nums-strict inline-flex items-center gap-1 font-semibold text-[var(--color-trust-navy)]">
                    <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                    {isEn ? `${thread.replyCount} replies` : `${thread.replyCount} 則回覆`}
                  </span>
                </div>
              </article>
            );
          })}
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-xl bg-[var(--color-trust-navy-soft)]/70 border border-[var(--color-trust-navy)]/15 p-4 flex items-center justify-between">
            <div>
              <div className="text-sm font-bold text-[var(--color-trust-navy)]">
                {isEn ? "Featured Working Groups" : "精選專題工作小組（Working Groups）"}
              </div>
              <div className="text-xs text-[var(--color-ink-secondary)]">
                {isEn
                  ? "Standing cross-org teams driving research, playbooks, and defense"
                  : "跨組織常設編組，直接推進研究、教案與防詐實戰"}
              </div>
            </div>
          </div>

          {FEATURED_WORKING_GROUPS.map((group) => (
            <div
              key={group.id}
              className="ngo-card p-5 space-y-3 hover:border-[var(--color-eco-teal)]/50 transition-colors"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wide text-[var(--color-eco-teal-deep)]">
                    {isEn ? group.focusAreaEn : group.focusArea}
                  </span>
                  <h3 className="text-base font-bold text-[var(--color-trust-navy)] mt-0.5">
                    {isEn ? group.nameEn : group.name}
                  </h3>
                </div>
                <span className="shrink-0 rounded-full bg-[var(--color-eco-teal-soft)] text-[var(--color-eco-teal-deep)] px-2.5 py-0.5 text-[11px] font-bold">
                  {group.status === "RECRUITING"
                    ? isEn
                      ? "Recruiting"
                      : "招募中"
                    : isEn
                      ? "Active"
                      : "運作中"}
                </span>
              </div>

              <p className="text-sm text-[var(--color-ink-secondary)] leading-relaxed">
                {isEn ? group.descriptionEn : group.description}
              </p>

              <div className="flex items-center justify-between gap-3 pt-2 border-t border-[var(--color-border-subtle)] text-xs">
                <div className="space-y-0.5 text-[var(--color-ink-muted)]">
                  <div className="inline-flex items-center gap-1.5 font-semibold text-[var(--color-ink-primary)]">
                    <Users className="w-3.5 h-3.5 text-[var(--color-eco-teal)]" aria-hidden="true" />
                    <span className="tabular-nums-strict">
                      {isEn ? `${group.memberCount} members` : `${group.memberCount} 位成員`}
                    </span>
                    <span>·</span>
                    <span className="tabular-nums-strict">
                      {isEn ? `${group.openTasks} open tasks` : `${group.openTasks} 項待認領`}
                    </span>
                  </div>
                  <div>{isEn ? group.cadenceEn : group.cadence}</div>
                </div>

                <Link
                  href={`/forum/groups#${group.id}`}
                  className="shrink-0 rounded-lg border border-[var(--color-trust-navy)] px-3 py-1.5 text-xs font-bold text-[var(--color-trust-navy)] hover:bg-[var(--color-trust-navy)] hover:text-white transition-colors"
                >
                  {isEn ? "Join Group" : "加入小組"}
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
