"use client";

import { useState } from "react";
import { Calendar, CheckCircle2, Users } from "lucide-react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import type { WorkingGroupSummary } from "@/types/forum";

export function WorkingGroupCard({ group }: { group: WorkingGroupSummary }) {
  const { isEn } = useLocale();
  const [joined, setJoined] = useState(false);

  return (
    <article
      id={group.id}
      className="ngo-card p-6 flex flex-col justify-between gap-4 hover:border-[var(--color-eco-teal)]/60 transition-colors"
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <span className="text-xs font-bold text-[var(--color-eco-teal-deep)]">
            {isEn ? group.focusAreaEn : group.focusArea}
          </span>
          <span className="rounded-full bg-[var(--color-eco-teal-soft)] text-[var(--color-eco-teal-deep)] px-2.5 py-0.5 text-[11px] font-bold">
            {isEn ? "Recruiting · In Review" : "籌組招募・審核中"}
          </span>
        </div>

        <h2 className="text-lg font-extrabold text-[var(--color-trust-navy)]">
          {isEn ? group.nameEn : group.name}
        </h2>
        <p className="text-sm text-[var(--color-ink-secondary)] leading-relaxed">
          {isEn ? group.descriptionEn : group.description}
        </p>
      </div>

      <div className="pt-4 border-t border-[var(--color-border-subtle)] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--color-ink-muted)]">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--color-ink-primary)]">
            <Users className="w-3.5 h-3.5 text-[var(--color-eco-teal)]" />
            <span>
              {isEn
                ? `Enrollment in Review · ${group.openTasks} open tasks`
                : `報名核准申請中 · ${group.openTasks} 項開放任務`}
            </span>
          </span>
          <span className="inline-flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" />
            {isEn ? group.cadenceEn : group.cadence}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setJoined((prev) => !prev)}
          className={`w-full inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-sm font-bold transition-colors cursor-pointer ${
            joined
              ? "bg-[var(--color-eco-teal-soft)] text-[var(--color-eco-teal-deep)] border border-[var(--color-eco-teal)]"
              : "bg-[var(--color-trust-navy)] hover:bg-[var(--color-trust-navy-deep)] text-white"
          }`}
        >
          {joined ? (
            <>
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {isEn
                  ? "Application Submitted (Pending Approval)"
                  : "已送出加入申請（核准審核中）"}
              </span>
            </>
          ) : (
            <span>{isEn ? "Apply to Join Working Group" : "申請加入本專題工作小組"}</span>
          )}
        </button>
      </div>
    </article>
  );
}
