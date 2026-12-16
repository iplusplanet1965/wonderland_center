"use client";

import { useState } from "react";
import { ArrowDownLeft, ArrowUpRight, BookOpenCheck } from "lucide-react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import type { LedgerSide, LedgerStatus, PointsLedgerEntry } from "@/types/points";

const SIDE_LABELS: Record<LedgerSide, { zh: string; en: string }> = {
  NGO_CORE: { zh: "NGO 核心激勵", en: "NGO Core" },
  PARTNER_ECOSYSTEM: { zh: "雙邊夥伴生態", en: "Partner Ecosystem" },
  FUTURE_TOKEN_BRIDGE: { zh: "台美幣橋接（鎖定）", en: "Token Bridge (Locked)" },
};

const STATUS_STYLE: Record<LedgerStatus, { zh: string; en: string; cls: string }> = {
  SETTLED: {
    zh: "已結算 SETTLED",
    en: "SETTLED",
    cls: "bg-[var(--color-eco-teal-soft)] text-[var(--color-eco-teal-deep)]",
  },
  PENDING: {
    zh: "審核中 PENDING",
    en: "PENDING",
    cls: "bg-amber-50 text-amber-800",
  },
  REVERSED: {
    zh: "已沖正 REVERSED",
    en: "REVERSED",
    cls: "bg-slate-200 text-slate-700",
  },
};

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
              {isEn
                ? "Immutable Double-Entry Ledger (Append-Only)"
                : "不可變複式記帳明細表（Append-Only Ledger）"}
            </span>
          </h2>
          <p className="text-xs text-[var(--color-ink-muted)]">
            {isEn
              ? "Every balance change appends an immutable row to `points_ledger_entry`; direct balance overwrites and deletions are blocked by SQL triggers."
              : "每筆點數異動均以獨立分錄寫入 `points_ledger_entry`，嚴禁直接覆寫餘額，全站可稽核。"}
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
              {s === "ALL" ? (isEn ? "All Sides" : "全部分類") : isEn ? SIDE_LABELS[s].en : SIDE_LABELS[s].zh}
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
              {st === "ALL" ? (isEn ? "All Statuses" : "全部狀態") : st}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[760px]">
          <thead>
            <tr className="bg-slate-50 border-b border-[var(--color-border-subtle)] text-[11px] font-bold uppercase tracking-wider text-[var(--color-ink-muted)]">
              <th className="py-3 px-4">{isEn ? "Timestamp / Entry ID" : "時間 / 編號"}</th>
              <th className="py-3 px-4">{isEn ? "Side" : "雙邊軌道"}</th>
              <th className="py-3 px-4">{isEn ? "Memo & Source Reference" : "說明與來源參考"}</th>
              <th className="py-3 px-4 text-right">{isEn ? "Delta" : "點數異動"}</th>
              <th className="py-3 px-4">{isEn ? "Status" : "狀態"}</th>
              <th className="py-3 px-4">{isEn ? "Settlement Rail" : "結算軌道"}</th>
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
                    <div className="text-[11px] font-mono text-[var(--color-ink-muted)] mt-0.5">
                      {entry.sourceType} · ref:{entry.referenceId}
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
                      {entry.amount.toLocaleString("en-US")} WP
                    </span>
                  </td>

                  <td className="py-3.5 px-4 align-top whitespace-nowrap">
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${st.cls}`}>
                      {isEn ? st.en : st.zh}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 align-top whitespace-nowrap">
                    <span className="font-mono text-[11px] text-[var(--color-ink-secondary)]">
                      {entry.settlementRail}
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
