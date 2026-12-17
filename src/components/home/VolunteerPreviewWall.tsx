"use client";

import Link from "next/link";
import { ArrowRight, Clock, Coins, Laptop, MapPin } from "lucide-react";
import { PREVIEW_VOLUNTEER_TASKS } from "@/config/homeData";
import { useLocale } from "@/components/i18n/LocaleProvider";

export function VolunteerPreviewWall() {
  const { isEn } = useLocale();

  return (
    <section
      aria-labelledby="volunteer-wall-heading"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-action-coral)]">
            Volunteer Task Wall
          </span>
          <h2
            id="volunteer-wall-heading"
            className="text-2xl sm:text-3xl font-extrabold text-[var(--color-trust-navy)] mt-1"
          >
            {isEn ? "Featured Volunteer Missions (Remote-First)" : "精選義工任務牆（遠端微任務優先）"}
          </h2>
        </div>
        <Link
          href="/volunteer"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--color-action-coral)] hover:underline"
        >
          <span>{isEn ? "Filter all tasks by skill & hours" : "依專長與工時篩選全部任務"}</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {PREVIEW_VOLUNTEER_TASKS.map((task) => {
          const skills = isEn ? task.skillsEn : task.skills;
          return (
            <article
              key={task.id}
              className="ngo-card p-6 flex flex-col justify-between gap-5 hover:border-[var(--color-action-coral)]/50 transition-colors"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-trust-navy-soft)] text-[var(--color-trust-navy)] px-2.5 py-0.5 text-xs font-bold">
                    {task.mode === "remote" ? (
                      <>
                        <Laptop className="w-3.5 h-3.5" aria-hidden="true" />
                        {isEn ? "Remote" : "線上遠端"}
                      </>
                    ) : (
                      <>
                        <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                        {isEn ? "Onsite / Hybrid" : "實體／混合"}
                      </>
                    )}
                  </span>

                  <span className="tabular-nums-strict inline-flex items-center gap-1 rounded-full bg-[var(--color-eco-teal-soft)] text-[var(--color-eco-teal-deep)] px-2.5 py-0.5 text-xs font-bold">
                    <Coins className="w-3.5 h-3.5" aria-hidden="true" />+{task.rewardPoints} WP
                  </span>
                </div>

                <div>
                  <div className="text-xs font-semibold text-[var(--color-ink-muted)]">
                    {isEn ? task.organizationEn : task.organization}
                  </div>
                  <h3 className="mt-1 text-base font-bold text-[var(--color-ink-primary)] leading-snug">
                    {isEn ? task.titleEn : task.title}
                  </h3>
                </div>

                <p className="text-sm text-[var(--color-ink-secondary)] leading-relaxed">
                  {isEn ? task.summaryEn : task.summary}
                </p>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md bg-slate-100 border border-[var(--color-border-subtle)] px-2 py-0.5 text-xs font-medium text-[var(--color-ink-secondary)]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-[var(--color-border-subtle)] flex items-center justify-between gap-3">
                <div className="text-xs text-[var(--color-ink-muted)] space-y-0.5">
                  <div className="inline-flex items-center gap-1 font-semibold text-[var(--color-ink-secondary)]">
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isEn ? task.estimatedHoursEn : task.estimatedHours}</span>
                  </div>
                  <div className="tabular-nums-strict">
                    {isEn
                      ? `${task.spotsLeft} slots · Applications in Review`
                      : `預計招募 ${task.spotsLeft} 名（核准申請中）`}
                  </div>
                </div>

                <Link
                  href={`/volunteer?task=${task.id}`}
                  className="rounded-lg bg-[var(--color-action-coral)] hover:bg-[var(--color-action-coral-hover)] px-3.5 py-2 text-xs font-bold text-white transition-colors"
                >
                  {isEn ? "Apply for Task" : "申請認領"}
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
