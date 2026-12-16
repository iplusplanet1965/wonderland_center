import type { Metadata } from "next";
import { PREVIEW_VOLUNTEER_TASKS } from "@/config/homeData";

export const metadata: Metadata = {
  title: "義工招募與任務篩選牆",
  description: "依遠端／實體、投入工時與專長領域認領公益與防詐微任務。",
};

export default function VolunteerPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="border-b border-[var(--color-border-subtle)] pb-5">
        <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-action-coral)]">
          Volunteer Task Wall & Passport
        </span>
        <h1 className="text-3xl font-extrabold text-[var(--color-trust-navy)] mt-1">
          義工招募與任務篩選牆
        </h1>
        <p className="text-sm text-[var(--color-ink-secondary)] mt-1">
          Phase 2 將完整啟用多維度即時篩選列（遠端／工時／專長）、VolunteerPassport 與 `/api/volunteer` D1 報名寫入。
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {PREVIEW_VOLUNTEER_TASKS.map((t) => (
          <div key={t.id} className="ngo-card p-6 space-y-2.5">
            <div className="text-xs font-bold text-[var(--color-eco-teal-deep)] tabular-nums-strict">
              +{t.rewardPoints} WP · {t.estimatedHours}
            </div>
            <h2 className="text-base font-bold text-[var(--color-trust-navy)]">{t.title}</h2>
            <p className="text-sm text-[var(--color-ink-secondary)]">{t.summary}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
