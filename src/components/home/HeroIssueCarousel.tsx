"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  ShieldAlert,
  Sparkles,
  Users,
} from "lucide-react";
import heroIssuesData from "@/config/hero-issues.json";
import { useLocale } from "@/components/i18n/LocaleProvider";
import type { HeroIssueItem } from "@/types/issue";

const HERO_ISSUES = heroIssuesData as HeroIssueItem[];
const AUTOPLAY_INTERVAL_MS = 7500;

const ACCENT_STYLES: Record<
  HeroIssueItem["accentTone"],
  {
    badgeBg: string;
    panelBorder: string;
    riskPill: string;
  }
> = {
  crimson: {
    badgeBg: "bg-[var(--color-alert-crimson)] text-white",
    panelBorder: "border-red-300/35 bg-red-950/35",
    riskPill: "bg-red-500/20 text-red-100 border-red-300/40",
  },
  navy: {
    badgeBg: "bg-[var(--color-eco-teal)] text-white",
    panelBorder: "border-sky-300/30 bg-sky-950/35",
    riskPill: "bg-sky-500/20 text-sky-100 border-sky-300/40",
  },
  coral: {
    badgeBg: "bg-[var(--color-action-coral)] text-white",
    panelBorder: "border-orange-300/30 bg-orange-950/35",
    riskPill: "bg-orange-500/20 text-orange-100 border-orange-300/40",
  },
  teal: {
    badgeBg: "bg-[var(--color-eco-teal)] text-white",
    panelBorder: "border-teal-300/30 bg-teal-950/35",
    riskPill: "bg-teal-500/20 text-teal-100 border-teal-300/40",
  },
};

export function HeroIssueCarousel() {
  const { isEn } = useLocale();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isUserPaused, setIsUserPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const total = HERO_ISSUES.length;
  const activeIssue = HERO_ISSUES[activeIndex] ?? HERO_ISSUES[0];
  const accent = ACCENT_STYLES[activeIssue.accentTone];

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  useEffect(() => {
    if (isHovered || isUserPaused || total <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, AUTOPLAY_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [isHovered, isUserPaused, total]);

  function handleKeyDown(e: React.KeyboardEvent<HTMLElement>) {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goPrev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      goNext();
    } else if (e.key === "Home") {
      e.preventDefault();
      setActiveIndex(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setActiveIndex(total - 1);
    }
  }

  function handleTouchStart(e: React.TouchEvent<HTMLElement>) {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  }

  function handleTouchEnd(e: React.TouchEvent<HTMLElement>) {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = touchStartX.current - endX;
    touchStartX.current = null;
    if (Math.abs(delta) < 40) return;
    if (delta > 0) goNext();
    else goPrev();
  }

  const riskLabel =
    activeIssue.riskLevel === "CRITICAL"
      ? isEn
        ? "Threat Level: Critical (Priority)"
        : "威脅等級：極高（優先防禦）"
      : activeIssue.riskLevel === "HIGH"
        ? isEn
          ? "Priority: High"
          : "優先度：高"
        : isEn
          ? "Standing Advocacy Track"
          : "常設倡議主軸";

  const highlights = isEn ? activeIssue.highlightsEn : activeIssue.highlights;

  return (
    <section
      aria-roledescription="carousel"
      aria-label={isEn ? "Alliance social issue spotlight carousel" : "聯盟社會議題焦點輪播"}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative bg-gradient-to-br from-[var(--color-trust-navy-deep)] via-[var(--color-trust-navy)] to-[#124e73] text-white border-b border-white/10 focus:outline-none"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)",
          backgroundSize: "28px 28px",
        }}
        aria-hidden="true"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-6 lg:pt-12 lg:pb-8">
        <div
          role="tabpanel"
          id={`hero-slide-${activeIssue.slug}`}
          aria-labelledby={`hero-tab-${activeIssue.slug}`}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
        >
          {/* Left 7 Cols: Narrative & Dual CTAs */}
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold tracking-wide shadow-xs ${accent.badgeBg}`}
              >
                {activeIndex === 0 ? (
                  <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                {isEn ? activeIssue.badgeEn : activeIssue.badge}
              </span>
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${accent.riskPill}`}
              >
                {riskLabel}
              </span>
              <span className="tabular-nums-strict text-xs font-medium text-slate-300">
                0{activeIndex + 1} / 0{total}
              </span>
            </div>

            <div className="space-y-3">
              <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight leading-[1.2] text-white">
                {isEn ? activeIssue.titleEn : activeIssue.title}
              </h1>
              <p className="text-base sm:text-lg text-slate-100 font-medium leading-relaxed">
                {isEn ? activeIssue.subtitleEn : activeIssue.subtitle}
              </p>
              <p className="text-sm sm:text-[15px] text-slate-200/90 leading-relaxed max-w-2xl">
                {isEn ? activeIssue.summaryEn : activeIssue.summary}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href={activeIssue.primaryCta.href}
                className="inline-flex items-center gap-2 rounded-lg bg-[var(--color-action-coral)] hover:bg-[var(--color-action-coral-hover)] px-5 py-3 text-sm sm:text-[15px] font-bold text-white shadow-sm transition-colors"
              >
                <span>
                  {isEn ? activeIssue.primaryCta.labelEn : activeIssue.primaryCta.label}
                </span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                href={activeIssue.secondaryCta.href}
                className="inline-flex items-center gap-2 rounded-lg border border-white/40 bg-white/10 hover:bg-white/20 px-5 py-3 text-sm sm:text-[15px] font-bold text-white transition-colors"
              >
                <span>
                  {isEn ? activeIssue.secondaryCta.labelEn : activeIssue.secondaryCta.label}
                </span>
              </Link>
            </div>
          </div>

          {/* Right 5 Cols: Issue Intelligence & Highlights Panel */}
          <div className="lg:col-span-5">
            <div
              className={`rounded-xl border p-5 sm:p-6 backdrop-blur-sm space-y-5 ${accent.panelBorder}`}
            >
              <div className="flex items-center justify-between gap-2 border-b border-white/15 pb-3">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-teal-200">
                    Issue Action Snapshot
                  </div>
                  <div className="text-sm font-bold text-white mt-0.5">
                    {isEn
                      ? `${activeIssue.shortTabLabelEn} · Live Status`
                      : `${activeIssue.shortTabLabel}・即時協作狀態`}
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-xs font-semibold text-teal-200">
                  <Users className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="tabular-nums-strict">
                    {isEn
                      ? `${activeIssue.stats.workingGroups} Groups`
                      : `${activeIssue.stats.workingGroups} 個小組`}
                  </span>
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="rounded-lg bg-white/10 px-2 py-3">
                  <div className="tabular-nums-strict text-xl sm:text-2xl font-extrabold text-white">
                    {activeIssue.stats.verifiedReports}
                  </div>
                  <div className="text-[11px] text-slate-200 mt-0.5">
                    {isEn ? "Verified Intel" : "已驗證情資"}
                  </div>
                </div>
                <div className="rounded-lg bg-white/10 px-2 py-3">
                  <div className="tabular-nums-strict text-xl sm:text-2xl font-extrabold text-teal-300">
                    {activeIssue.stats.activeTasks}
                  </div>
                  <div className="text-[11px] text-slate-200 mt-0.5">
                    {isEn ? "Open Tasks" : "開放義工任務"}
                  </div>
                </div>
                <div className="rounded-lg bg-white/10 px-2 py-3">
                  <div className="tabular-nums-strict text-xl sm:text-2xl font-extrabold text-amber-200">
                    {activeIssue.stats.workingGroups}
                  </div>
                  <div className="text-[11px] text-slate-200 mt-0.5">
                    {isEn ? "Working Groups" : "運作工作小組"}
                  </div>
                </div>
              </div>

              <ul className="space-y-2.5">
                {highlights.map((point) => (
                  <li key={point} className="flex items-start gap-2.5 text-sm text-slate-100">
                    <CheckCircle2
                      className="w-4 h-4 text-teal-300 shrink-0 mt-1"
                      aria-hidden="true"
                    />
                    <span className="leading-snug">{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Controls */}
        <div className="mt-8 pt-4 border-t border-white/15 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label={isEn ? "Switch featured social issue" : "切換社會議題"}
            className="flex items-center gap-2 min-w-0 max-w-full overflow-x-auto pb-1 lg:pb-0"
          >
            {HERO_ISSUES.map((issue, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={issue.id}
                  id={`hero-tab-${issue.slug}`}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  aria-controls={`hero-slide-${issue.slug}`}
                  onClick={() => setActiveIndex(idx)}
                  className={`shrink-0 inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    selected
                      ? "bg-white text-[var(--color-trust-navy-deep)] border-white shadow-sm"
                      : "bg-white/10 text-slate-100 border-white/20 hover:bg-white/20"
                  }`}
                >
                  <span
                    className={`tabular-nums-strict inline-flex items-center justify-center w-5 h-5 rounded-full text-[11px] font-bold ${
                      selected
                        ? idx === 0
                          ? "bg-[var(--color-alert-crimson)] text-white"
                          : "bg-[var(--color-trust-navy)] text-white"
                        : "bg-white/15 text-slate-100"
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <span>{isEn ? issue.shortTabLabelEn : issue.shortTabLabel}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0 self-end lg:self-auto">
            <button
              type="button"
              onClick={() => setIsUserPaused((prev) => !prev)}
              className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/10 hover:bg-white/20 px-3 py-1.5 text-xs font-medium text-slate-100 transition-colors cursor-pointer"
              aria-label={
                isUserPaused
                  ? isEn
                    ? "Resume autoplay"
                    : "繼續自動輪播"
                  : isEn
                    ? "Pause autoplay"
                    : "暫停自動輪播"
              }
            >
              {isUserPaused || isHovered ? (
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Pause className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">
                {isUserPaused
                  ? isEn
                    ? "Paused"
                    : "已暫停"
                  : isHovered
                    ? isEn
                      ? "Hover Pause"
                      : "懸停暫停"
                    : isEn
                      ? "Playing"
                      : "輪播中"}
              </span>
            </button>
            <button
              type="button"
              onClick={goPrev}
              className="w-8 h-8 rounded-full border border-white/25 bg-white/10 hover:bg-white/25 flex items-center justify-center text-white transition-colors cursor-pointer"
              aria-label={isEn ? "Previous issue" : "上一則議題"}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={goNext}
              className="w-8 h-8 rounded-full border border-white/25 bg-white/10 hover:bg-white/25 flex items-center justify-center text-white transition-colors cursor-pointer"
              aria-label={isEn ? "Next issue" : "下一則議題"}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
