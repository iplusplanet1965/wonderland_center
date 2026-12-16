"use client";

import { Calendar, CheckCircle2, Clock } from "lucide-react";
import { useLocale } from "@/components/i18n/LocaleProvider";

export interface TimelineMilestone {
  date: string;
  title: string;
  titleEn: string;
  description: string;
  descriptionEn: string;
  status: "done" | "active" | "upcoming";
}

export function IssueTimeline({
  title = "議題推動時間軸",
  titleEn = "Advocacy Progress Timeline",
  milestones,
}: {
  title?: string;
  titleEn?: string;
  milestones: TimelineMilestone[];
}) {
  const { isEn } = useLocale();

  return (
    <section className="ngo-card p-6 sm:p-7 space-y-5">
      <div className="flex items-center gap-2">
        <Calendar className="w-5 h-5 text-[var(--color-trust-navy)]" aria-hidden="true" />
        <h2 className="text-lg sm:text-xl font-extrabold text-[var(--color-trust-navy)]">
          {isEn ? titleEn : title}
        </h2>
      </div>

      <ol className="relative border-l-2 border-[var(--color-border-subtle)] ml-2.5 space-y-5 pl-6">
        {milestones.map((item) => (
          <li key={`${item.date}-${item.title}`} className="relative">
            <span
              className={`absolute -left-[33px] top-1 w-4 h-4 rounded-full border-2 border-white flex items-center justify-center ${
                item.status === "done"
                  ? "bg-[var(--color-eco-teal)]"
                  : item.status === "active"
                    ? "bg-[var(--color-action-coral)]"
                    : "bg-slate-300"
              }`}
              aria-hidden="true"
            />
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              <span className="tabular-nums-strict text-[var(--color-ink-muted)]">
                {item.date}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] ${
                  item.status === "done"
                    ? "bg-[var(--color-eco-teal-soft)] text-[var(--color-eco-teal-deep)]"
                    : item.status === "active"
                      ? "bg-[var(--color-action-coral-soft)] text-[var(--color-action-coral)]"
                      : "bg-slate-100 text-slate-600"
                }`}
              >
                {item.status === "done" ? (
                  <>
                    <CheckCircle2 className="w-3 h-3" />
                    {isEn ? "Completed" : "已完成"}
                  </>
                ) : item.status === "active" ? (
                  <>
                    <Clock className="w-3 h-3" />
                    {isEn ? "In Progress" : "進行中"}
                  </>
                ) : isEn ? (
                  "Planned"
                ) : (
                  "規劃中"
                )}
              </span>
            </div>
            <h3 className="text-base font-bold text-[var(--color-ink-primary)] mt-1">
              {isEn ? item.titleEn : item.title}
            </h3>
            <p className="text-sm text-[var(--color-ink-secondary)] mt-0.5 leading-relaxed">
              {isEn ? item.descriptionEn : item.description}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
