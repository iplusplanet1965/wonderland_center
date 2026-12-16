"use client";

import Link from "next/link";
import { ArrowRight, Coins, Lock, Repeat } from "lucide-react";
import { POINTS_BRIDGE_STEPS } from "@/config/homeData";
import { FEATURE_FLAGS } from "@/config/featureFlags";
import { useLocale } from "@/components/i18n/LocaleProvider";

export function PointsBridgeBanner() {
  const { isEn } = useLocale();

  return (
    <section
      aria-labelledby="points-bridge-heading"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16"
    >
      <div className="rounded-2xl bg-gradient-to-br from-[var(--color-trust-navy)] via-[#10496f] to-[var(--color-eco-teal-deep)] text-white p-6 sm:p-8 lg:p-10 shadow-md border border-white/10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-8 border-b border-white/15">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-teal-200">
              <Repeat className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Bilateral Points Ledger · WonderPoints</span>
            </div>
            <h2
              id="points-bridge-heading"
              className="text-2xl sm:text-3xl font-extrabold tracking-tight"
            >
              {isEn
                ? "Bilateral Civic Points & Immutable Double-Entry Ledger"
                : "雙邊共用點數生態與不可竄改複式帳本"}
            </h2>
            <p className="text-sm sm:text-base text-slate-100/90 leading-relaxed">
              {isEn
                ? "Every verified scam report, playbook co-edit, and volunteer hour is transparently recorded—separating non-transferable Reputation from bilateral WonderPoints, with a feature-flagged boundary reserved for future TaiUS Coin interoperability."
                : "讓每一次防詐通報、研究共筆與義工投入都有透明紀錄：區分「不可轉讓聲譽值」與「雙邊流通公益點數」，並預留未來與台美幣（TaiUS Coin）合規互通橋接介面。"}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/points"
              className="inline-flex items-center gap-2 rounded-lg bg-white text-[var(--color-trust-navy-deep)] hover:bg-slate-100 px-5 py-2.5 text-sm font-bold shadow-xs transition-colors"
            >
              <Coins className="w-4 h-4 text-[var(--color-eco-teal-deep)]" aria-hidden="true" />
              <span>{isEn ? "Open Points Hub & Ledger" : "前往點數中心與帳本"}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-8">
          {POINTS_BRIDGE_STEPS.map((item) => (
            <div
              key={item.step}
              className="rounded-xl bg-white/10 border border-white/15 p-5 space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="tabular-nums-strict text-2xl font-extrabold text-teal-300">
                  {item.step}
                </span>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-200">
                  {item.subtitle}
                </span>
              </div>
              <h3 className="text-lg font-bold text-white">
                {isEn ? item.titleEn : item.title}
              </h3>
              <p className="text-sm text-slate-200 leading-relaxed">
                {isEn ? item.descriptionEn : item.description}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6 rounded-xl bg-black/20 border border-white/15 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-200">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-teal-300 shrink-0" aria-hidden="true" />
            <span>
              {isEn
                ? "Compliance Isolation: Phase 1 operates strictly off-chain. The core site never generates, stores, or handles any blockchain private keys."
                : "合規安全隔離：Phase 1 採純鏈下複式記帳，核心網站絕不生成、儲存或經手任何區塊鏈私鑰。"}
            </span>
          </div>
          <span className="shrink-0 font-mono text-[11px] rounded bg-white/10 px-2 py-0.5 text-teal-200">
            TAIUS_BRIDGE: {FEATURE_FLAGS.ENABLE_TAIUS_COIN_BRIDGE ? "ENABLED" : "LOCKED (Phase 2+)"}
          </span>
        </div>
      </div>
    </section>
  );
}
