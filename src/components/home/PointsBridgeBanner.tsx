"use client";

import Link from "next/link";
import { ArrowRight, Coins, Lock, Repeat } from "lucide-react";
import { POINTS_BRIDGE_STEPS } from "@/config/homeData";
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
              <span>{isEn ? "Public Civic Points" : "公開透明公益點數"}</span>
            </div>
            <h2
              id="points-bridge-heading"
              className="text-2xl sm:text-3xl font-extrabold tracking-tight"
            >
              {isEn
                ? "Every Act of Help Is Clearly Recorded"
                : "您每一份反詐幫忙，都有清楚公開的紀錄"}
            </h2>
            <p className="text-sm sm:text-base text-slate-100/90 leading-relaxed">
              {isEn
                ? "Every verified scam report, guide improvement, and volunteer hour earns transparent Civic Points and non-transferable Trust Score—all kept cleanly inside this platform."
                : "每一次匿名回報詐騙、整理防詐指南與義工投入，都會透明記錄為「公益點數」與「不可轉讓榮譽積分」，用來支持防詐專案與學習活動。"}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/points"
              className="inline-flex items-center gap-2 rounded-lg bg-white text-[var(--color-trust-navy-deep)] hover:bg-slate-100 px-5 py-2.5 text-sm font-bold shadow-xs transition-colors"
            >
              <Coins className="w-4 h-4 text-[var(--color-eco-teal-deep)]" aria-hidden="true" />
              <span>{isEn ? "View Points Hub" : "前往公益點數中心"}</span>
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
                ? "Safety Pledge: Civic points only—this site never handles financial custody or cryptocurrency private keys."
                : "安全承諾：純公益點數紀錄，不涉金錢交易，絕不生成、儲存或索取任何虛擬貨幣私鑰。"}
            </span>
          </div>
          <span className="shrink-0 text-[11px] font-semibold rounded bg-white/10 px-2.5 py-0.5 text-teal-200">
            {isEn ? "Non-Financial · Protected" : "純公益・獨立安全隔離"}
          </span>
        </div>
      </div>
    </section>
  );
}
