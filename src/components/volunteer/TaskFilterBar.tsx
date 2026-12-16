"use client";

import { Filter, RotateCcw } from "lucide-react";
import type { ParticipationMode, TimeCommitment } from "@/types/volunteer";

export interface VolunteerFilterState {
  mode: "all" | ParticipationMode;
  commitment: "all" | TimeCommitment;
  skill: string;
}

const MODE_OPTIONS: { value: "all" | ParticipationMode; label: string }[] = [
  { value: "all", label: "全部方式" },
  { value: "remote", label: "線上遠端" },
  { value: "onsite", label: "實體現場" },
  { value: "hybrid", label: "混合協作" },
];

const COMMITMENT_OPTIONS: { value: "all" | TimeCommitment; label: string }[] = [
  { value: "all", label: "全部時長" },
  { value: "micro_30m", label: "30 分鐘微任務" },
  { value: "weekly_2_4h", label: "每週 2–4 小時" },
  { value: "project", label: "專案制" },
];

const SKILL_OPTIONS = ["全部專長", "AI 資安", "法律法遵", "內容寫作", "設計", "翻譯"] as const;

export function TaskFilterBar({
  filters,
  onChange,
  matchedCount,
}: {
  filters: VolunteerFilterState;
  onChange: (next: VolunteerFilterState) => void;
  matchedCount: number;
}) {
  const hasActiveFilter =
    filters.mode !== "all" || filters.commitment !== "all" || filters.skill !== "全部專長";

  return (
    <div className="ngo-card p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-extrabold text-[var(--color-trust-navy)]">
          <Filter className="w-4 h-4 text-[var(--color-action-coral)]" />
          <span>多維度即時任務篩選</span>
          <span className="tabular-nums-strict rounded-full bg-[var(--color-trust-navy-soft)] px-2.5 py-0.5 text-xs text-[var(--color-trust-navy)]">
            符合 {matchedCount} 項
          </span>
        </div>

        {hasActiveFilter && (
          <button
            type="button"
            onClick={() => onChange({ mode: "all", commitment: "all", skill: "全部專長" })}
            className="inline-flex items-center gap-1 text-xs font-bold text-[var(--color-ink-muted)] hover:text-[var(--color-trust-navy)] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>重設篩選</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Mode */}
        <div className="space-y-1.5">
          <div className="text-xs font-bold text-[var(--color-ink-muted)]">參與方式</div>
          <div className="flex flex-wrap gap-1.5">
            {MODE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => onChange({ ...filters, mode: opt.value })}
                className={`rounded-full px-3 py-1 text-xs font-bold transition-colors cursor-pointer ${
                  filters.mode === opt.value
                    ? "bg-[var(--color-trust-navy)] text-white"
                    : "bg-slate-100 text-[var(--color-ink-secondary)] hover:bg-slate-200"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Commitment */}
        <div className="space-y-1.5">
          <div className="text-xs font-bold text-[var(--color-ink-muted)]">投入時間</div>
          <div className="flex flex-wrap gap-1.5">
            {COMMITMENT_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => onChange({ ...filters, commitment: opt.value })}
                className={`rounded-full px-3 py-1 text-xs font-bold transition-colors cursor-pointer ${
                  filters.commitment === opt.value
                    ? "bg-[var(--color-action-coral)] text-white"
                    : "bg-slate-100 text-[var(--color-ink-secondary)] hover:bg-slate-200"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Skill */}
        <div className="space-y-1.5">
          <div className="text-xs font-bold text-[var(--color-ink-muted)]">專長領域</div>
          <div className="flex flex-wrap gap-1.5">
            {SKILL_OPTIONS.map((skill) => (
              <button
                key={skill}
                type="button"
                onClick={() => onChange({ ...filters, skill })}
                className={`rounded-full px-3 py-1 text-xs font-bold transition-colors cursor-pointer ${
                  filters.skill === skill
                    ? "bg-[var(--color-eco-teal-deep)] text-white"
                    : "bg-slate-100 text-[var(--color-ink-secondary)] hover:bg-slate-200"
                }`}
              >
                {skill}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
