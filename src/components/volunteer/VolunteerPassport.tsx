"use client";

import Link from "next/link";
import { Award, CheckCircle2, Clock, Coins } from "lucide-react";
import { useLocale } from "@/components/i18n/LocaleProvider";

export interface PassportAssignment {
  id: string;
  taskTitle: string;
  taskTitleEn?: string;
  organization: string;
  organizationEn?: string;
  status: "CLAIMED" | "COMPLETED" | "VERIFIED";
  hours: number;
  points: number;
  date: string;
}

export function VolunteerPassport({ assignments }: { assignments: PassportAssignment[] }) {
  const { isEn } = useLocale();
  const totalHours = assignments.reduce((sum, a) => sum + a.hours, 0);
  const verifiedPoints = assignments
    .filter((a) => a.status === "VERIFIED")
    .reduce((sum, a) => sum + a.points, 0);
  const pendingPoints = assignments
    .filter((a) => a.status !== "VERIFIED")
    .reduce((sum, a) => sum + a.points, 0);

  return (
    <section
      id="passport"
      aria-labelledby="volunteer-passport-heading"
      className="ngo-card p-6 sm:p-7 space-y-5 border-t-4 border-t-[var(--color-eco-teal)]"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--color-border-subtle)] pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--color-eco-teal-deep)]">
            <Award className="w-4 h-4" />
            Volunteer Passport
          </span>
          <h2
            id="volunteer-passport-heading"
            className="text-xl font-extrabold text-[var(--color-trust-navy)] mt-0.5"
          >
            {isEn ? "My Volunteer Passport & Impact Log" : "我的義工護照與貢獻紀錄"}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-xl bg-slate-100 px-3.5 py-2 text-center">
            <div className="tabular-nums-strict text-lg font-extrabold text-[var(--color-trust-navy)]">
              {totalHours.toFixed(1)} hr
            </div>
            <div className="text-[11px] text-[var(--color-ink-muted)]">
              {isEn ? "Total Hours" : "累計投入時數"}
            </div>
          </div>
          <div className="rounded-xl bg-[var(--color-eco-teal-soft)] px-3.5 py-2 text-center">
            <div className="tabular-nums-strict text-lg font-extrabold text-[var(--color-eco-teal-deep)]">
              {verifiedPoints} WP
            </div>
            <div className="text-[11px] text-[var(--color-eco-teal-deep)]">
              {isEn ? "Verified Points" : "已核實點數"}
            </div>
          </div>
          <div className="rounded-xl bg-amber-50 px-3.5 py-2 text-center">
            <div className="tabular-nums-strict text-lg font-extrabold text-amber-800">
              +{pendingPoints} WP
            </div>
            <div className="text-[11px] text-amber-800">
              {isEn ? "In Progress" : "進行／審核中"}
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-2.5">
        {assignments.map((item) => (
          <div
            key={item.id}
            className="rounded-xl border border-[var(--color-border-subtle)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/60"
          >
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-bold ${
                    item.status === "VERIFIED"
                      ? "bg-[var(--color-eco-teal-soft)] text-[var(--color-eco-teal-deep)]"
                      : "bg-amber-50 text-amber-800"
                  }`}
                >
                  {item.status === "VERIFIED" ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {isEn ? "Verified & Settled" : "已核實結算"}
                    </>
                  ) : (
                    <>
                      <Clock className="w-3.5 h-3.5" />
                      {isEn ? "Applied · Pending Review" : "已送出・核准申請中"}
                    </>
                  )}
                </span>
                <span className="text-[var(--color-ink-muted)]">
                  {isEn ? item.organizationEn ?? item.organization : item.organization}
                </span>
                <span className="tabular-nums-strict text-[var(--color-ink-muted)]">
                  · {item.date}
                </span>
              </div>
              <div className="text-sm font-bold text-[var(--color-ink-primary)]">
                {isEn ? item.taskTitleEn ?? item.taskTitle : item.taskTitle}
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0 text-xs font-bold tabular-nums-strict">
              <span className="text-[var(--color-ink-secondary)]">
                {isEn ? `${item.hours} hrs` : `${item.hours} 小時`}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white border border-[var(--color-border-subtle)] px-2.5 py-1 text-[var(--color-eco-teal-deep)]">
                <Coins className="w-3.5 h-3.5" />+{item.points} WP
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="text-right">
        <Link
          href="/points"
          className="text-xs font-bold text-[var(--color-trust-navy)] hover:text-[var(--color-action-coral)] underline"
        >
          {isEn
            ? "View full double-entry ledger in Bilateral Points Hub →"
            : "前往雙邊點數中心查看完整複式帳本 →"}
        </Link>
      </div>
    </section>
  );
}
