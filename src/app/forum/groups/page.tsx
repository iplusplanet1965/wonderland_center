import type { Metadata } from "next";
import { FEATURED_WORKING_GROUPS } from "@/config/homeData";

export const metadata: Metadata = {
  title: "專題工作小組",
  description: "加入跨組織 AI 防詐、數位隱私義診與高齡社區防詐教案工作小組。",
};

export default function WorkingGroupsPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="border-b border-[var(--color-border-subtle)] pb-5">
        <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-eco-teal-deep)]">
          Working Groups
        </span>
        <h1 className="text-3xl font-extrabold text-[var(--color-trust-navy)] mt-1">
          專題工作小組
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {FEATURED_WORKING_GROUPS.map((g) => (
          <div key={g.id} id={g.id} className="ngo-card p-6 space-y-3">
            <div className="text-xs font-bold text-[var(--color-eco-teal-deep)]">{g.focusArea}</div>
            <h2 className="text-lg font-bold text-[var(--color-trust-navy)]">{g.name}</h2>
            <p className="text-sm text-[var(--color-ink-secondary)]">{g.description}</p>
            <div className="text-xs text-[var(--color-ink-muted)] pt-2 border-t border-[var(--color-border-subtle)]">
              <span className="tabular-nums-strict font-semibold">{g.memberCount} 位成員</span> · {g.cadence}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
