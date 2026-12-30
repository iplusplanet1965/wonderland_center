"use client";

import { useState } from "react";
import { ArrowDownLeft, ArrowUpRight, BookOpenCheck } from "lucide-react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import type { LedgerSide, LedgerStatus, PointsLedgerEntry } from "@/types/points";

const SIDE_LABELS: Record<LedgerSide, { zh: string; en: string }> = {
  NGO_CORE: { zh: "反詐公益行動", en: "Anti-Fraud Action" },
  PARTNER_ECOSYSTEM: { zh: "公益兌換與投票", en: "Redeem & Voting" },
  FUTURE_TOKEN_BRIDGE: { zh: "外部互通（未開放）", en: "External (Disabled)" },
};

const STATUS_STYLE: Record<LedgerStatus, { zh: string; en: string; cls: string }> = {
  SETTLED: {
    zh: "已入帳",
    en: "Credited",
    cls: "bg-[var(--color-eco-teal-soft)] text-[var(--color-eco-teal-deep)]",
  },
  PENDING: {
    zh: "審核中",
    en: "Reviewing",
    cls: "bg-amber-50 text-amber-800",
  },
  REVERSED: {
    zh: "已取消",
    en: "Cancelled",
    cls: "bg-slate-200 text-slate-700",
  },
};

function getFriendlySourceLabel(sourceType: string, isEn: boolean): string {
  const key = sourceType.toUpperCase();
  if (key.includes("SCAM")) return isEn ? "Scam Report" : "防詐通報";
  if (key.includes("VOTE") || key.includes("GRANT")) return isEn ? "Project Vote" : "專案投票";
  if (key.includes("WORKSHOP") || key.includes("LEARNING")) return isEn ? "Workshop" : "學習活動";
  if (key.includes("REDEEM") || key.includes("PARTNER")) return isEn ? "Redemption" : "公益兌換";
  if (key.includes("VOLUNTEER") || key.includes("TASK") || key.includes("CLAIM"))
    return isEn ? "Volunteer Action" : "義工任務";
  if (key.includes("FORUM") || key.includes("CO_EDIT")) return isEn ? "Forum Contribution" : "論壇貢獻";
  return isEn ? "Civic Activity" : "公益紀錄";
}

function getFriendlyRailLabel(rail: string, isEn: boolean): string {
  if (rail === "INTERNAL_LEDGER") return isEn ? "Platform Log" : "站內公開紀錄";
  return isEn ? "Platform Log" : "站內公開紀錄";
}

export function LedgerTable({ entries }: { entries: PointsLedgerEntry[] }) {
  const { isEn } = useLocale();
  const [sideFilter, setSideFilter] = useState<"ALL" | LedgerSide>("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | LedgerStatus>("ALL");

  const filtered = entries.filter((e) => {
    if (sideFilter !== "ALL" && e.side !== sideFilter) return false;
    if (statusFilter !== "ALL" && e.status !== statusFilter) return false;
    return true;
  });

  return (
    <section id="ledger" className="ngo-card overflow-hidden">
      <div className="p-5 sm:p-6 border-b border-[var(--color-border-subtle)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-lg font-extrabold text-[var(--color-trust-navy)] flex items-center gap-2">
            <BookOpenCheck className="w-5 h-5 text-[var(--color-eco-teal-deep)]" />
            <span>
              {isEn ? "Public Points Activity Log" : "公開點數明細表"}
            </span>
          </h2>
          <p className="text-xs text-[var(--color-ink-muted)]">
            {isEn
              ? "Every point earned or redeemed is recorded line-by-line for full transparency and cannot be silently edited."
              : "每一筆點數獲得與兌換都會逐筆公開留存，絕不私自修改餘額，讓公益過程完全透明。"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          {(["ALL", "NGO_CORE", "PARTNER_ECOSYSTEM"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSideFilter(s)}
              className={`rounded-full px-3 py-1 font-bold cursor-pointer transition-colors ${
                sideFilter === s
                  ? "bg-[var(--color-trust-navy)] text-white"
                  : "bg-slate-100 text-[var(--color-ink-secondary)] hover:bg-slate-200"
              }`}
            >
              {s === "ALL" ? (isEn ? "All Types" : "全部分類") : isEn ? SIDE_LABELS[s].en : SIDE_LABELS[s].zh}
            </button>
          ))}
          {(["ALL", "SETTLED", "PENDING"] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-full px-3 py-1 font-bold cursor-pointer transition-colors ${
                statusFilter === st
                  ? "bg-[var(--color-eco-teal-deep)] text-white"
                  : "bg-slate-100 text-[var(--color-ink-secondary)] hover:bg-slate-200"
              }`}
            >
              {st === "ALL"
                ? isEn
                  ? "All Statuses"
                  : "全部狀態"
                : isEn
                  ? STATUS_STYLE[st].en
                  : STATUS_STYLE[st].zh}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[720px]">
          <thead>
            <tr className="bg-slate-50 border-b border-[var(--color-border-subtle)] text-[11px] font-bold uppercase tracking-wider text-[var(--color-ink-muted)]">
              <th className="py-3 px-4">{isEn ? "Date / Receipt" : "時間 / 編號"}</th>
              <th className="py-3 px-4">{isEn ? "Category" : "分類"}</th>
              <th className="py-3 px-4">{isEn ? "Activity Description" : "內容說明"}</th>
              <th className="py-3 px-4 text-right">{isEn ? "Points" : "點數異動"}</th>
              <th className="py-3 px-4">{isEn ? "Status" : "狀態"}</th>
              <th className="py-3 px-4">{isEn ? "Record Type" : "紀錄方式"}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border-subtle)] text-sm">
            {filtered.map((entry) => {
              const st = STATUS_STYLE[entry.status];
              const isCredit = entry.direction === "CREDIT";
              return (
                <tr key={entry.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3.5 px-4 align-top whitespace-nowrap">
                    <div className="tabular-nums-strict text-xs font-semibold text-[var(--color-ink-primary)]">
                      {entry.createdAt.slice(0, 16).replace("T", " ")}
                    </div>
                    <div className="font-mono text-[11px] text-[var(--color-ink-muted)]">
                      {entry.id}
                    </div>
                  </td>

                  <td className="py-3.5 px-4 align-top whitespace-nowrap">
                    <span className="inline-block rounded-md bg-slate-100 px-2 py-0.5 text-xs font-bold text-[var(--color-trust-navy)]">
                      {isEn ? SIDE_LABELS[entry.side].en : SIDE_LABELS[entry.side].zh}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 align-top max-w-md">
                    <div className="font-semibold text-[var(--color-ink-primary)] leading-snug">
                      {isEn ? entry.memoEn ?? entry.memo : entry.memo}
                    </div>
                    <div className="text-[11px] text-[var(--color-ink-muted)] mt-0.5">
                      {getFriendlySourceLabel(entry.sourceType, isEn)}
                    </div>
                  </td>

                  <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                    <span
                      className={`tabular-nums-strict inline-flex items-center gap-1 font-extrabold ${
                        isCredit
                          ? "text-[var(--color-eco-teal-deep)]"
                          : "text-[var(--color-action-coral)]"
                      }`}
                    >
                      {isCredit ? (
                        <ArrowDownLeft className="w-3.5 h-3.5" />
                      ) : (
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      )}
                      {isCredit ? "+" : "-"}
                      {entry.amount.toLocaleString("en-US")} {isEn ? "pts" : "點"}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 align-top whitespace-nowrap">
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${st.cls}`}>
                      {isEn ? st.en : st.zh}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 align-top whitespace-nowrap">
                    <span className="text-xs text-[var(--color-ink-secondary)]">
                      {getFriendlyRailLabel(entry.settlementRail, isEn)}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
