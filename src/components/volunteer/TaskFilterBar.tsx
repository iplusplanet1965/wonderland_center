"use client";

import { Filter, RotateCcw } from "lucide-react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import type { ParticipationMode, TimeCommitment } from "@/types/volunteer";

export interface VolunteerFilterState {
  mode: "all" | ParticipationMode;
  commitment: "all" | TimeCommitment;
  skill: string;
}

const MODE_OPTIONS: { value: "all" | ParticipationMode; label: string; labelEn: string }[] = [
  { value: "all", label: "全部方式", labelEn: "All Modes" },
  { value: "remote", label: "線上遠端", labelEn: "Remote" },
  { value: "onsite", label: "實體現場", labelEn: "Onsite" },
  { value: "hybrid", label: "混合協作", labelEn: "Hybrid" },
];

const COMMITMENT_OPTIONS: { value: "all" | TimeCommitment; label: string; labelEn: string }[] = [
  { value: "all", label: "全部時長", labelEn: "All Durations" },
  { value: "micro_30m", label: "30 分鐘小任務", labelEn: "30-Min Starter" },
  { value: "weekly_2_4h", label: "每週 2–4 小時", labelEn: "2–4 hrs / week" },
  { value: "project", label: "專案制", labelEn: "Project-Based" },
];

const SKILL_OPTIONS = [
  { key: "ALL", label: "全部專長", labelEn: "All Skills" },
  { key: "AI 資安", label: "AI 資安", labelEn: "AI Security" },
  { key: "法律法遵", label: "法律法遵", labelEn: "Legal & Compliance" },
  { key: "內容寫作", label: "內容寫作", labelEn: "Writing" },
  { key: "設計", label: "設計", labelEn: "Design" },
  { key: "翻譯", label: "翻譯", labelEn: "Translation" },
] as const;

export function TaskFilterBar({
  filters,
  onChange,
  matchedCount,
}: {
  filters: VolunteerFilterState;
  onChange: (next: VolunteerFilterState) => void;
  matchedCount: number;
}) {
  const { isEn } = useLocale();
  const hasActiveFilter =
    filters.mode !== "all" || filters.commitment !== "all" || filters.skill !== "ALL";

  return (
    <div className="ngo-card p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-extrabold text-[var(--color-trust-navy)]">
          <Filter className="w-4 h-4 text-[var(--color-action-coral)]" />
          <span>{isEn ? "Multi-Dimensional Task Filter" : "多維度即時任務篩選"}</span>
          <span className="tabular-nums-strict rounded-full bg-[var(--color-trust-navy-soft)] px-2.5 py-0.5 text-xs text-[var(--color-trust-navy)]">
            {isEn ? `${matchedCount} matched` : `符合 ${matchedCount} 項`}
          </span>
        </div>

        {hasActiveFilter && (
          <button
            type="button"
            onClick={() => onChange({ mode: "all", commitment: "all", skill: "ALL" })}
            className="inline-flex items-center gap-1 text-xs font-bold text-[var(--color-ink-muted)] hover:text-[var(--color-trust-navy)] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isEn ? "Reset Filters" : "重設篩選"}</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-1.5">
          <div className="text-xs font-bold text-[var(--color-ink-muted)]">
            {isEn ? "Participation Mode" : "參與方式"}
          </div>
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
                {isEn ? opt.labelEn : opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="text-xs font-bold text-[var(--color-ink-muted)]">
            {isEn ? "Time Commitment" : "投入時間"}
          </div>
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
                {isEn ? opt.labelEn : opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="text-xs font-bold text-[var(--color-ink-muted)]">
            {isEn ? "Expertise" : "專長領域"}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {SKILL_OPTIONS.map((skill) => (
              <button
                key={skill.key}
                type="button"
                onClick={() => onChange({ ...filters, skill: skill.key })}
                className={`rounded-full px-3 py-1 text-xs font-bold transition-colors cursor-pointer ${
                  filters.skill === skill.key
                    ? "bg-[var(--color-eco-teal-deep)] text-white"
                    : "bg-slate-100 text-[var(--color-ink-secondary)] hover:bg-slate-200"
                }`}
              >
                {isEn ? skill.labelEn : skill.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
