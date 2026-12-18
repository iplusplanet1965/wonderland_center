"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Globe,
  Heart,
  Home,
  Layers,
  Lock,
  Pause,
  Play,
  Scale,
  Search,
  Shield,
  Sparkles,
} from "lucide-react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import type { IssueTagTone, IssueTrackRecord, IssueTrackSlug } from "@/types/template";

interface MosaicActor {
  type: "volunteer" | "ngo";
  name: string;
  nameEn: string;
  role: string;
  roleEn: string;
  region: string;
  regionEn: string;
  issue: IssueTrackSlug;
  bg?: string;
  shirt?: string;
  icon?: "home" | "shield" | "lock" | "search" | "sparkles" | "scale" | "heart" | "cpu" | "globe";
}

// Generic open-enrollment role archetypes & coalition tracks (zero fabricated unsigned NGOs)
const MOSAIC_ROWS: MosaicActor[][] = [
  [
    { type: "volunteer", name: "AI 資安志工", nameEn: "AI Security", role: "防詐話術拆解", roleEn: "Scam Analysis", region: "遠端開放", regionEn: "Remote", issue: "ai-fraud", bg: "#163A4A", shirt: "#C8B182" },
    { type: "ngo", name: "社區關懷據點", nameEn: "Senior Hub Track", role: "高齡教案推廣", roleEn: "Elder Kits", region: "歡迎申請", regionEn: "Open", issue: "senior-shield", icon: "home" },
    { type: "volunteer", name: "法遵與隱私志工", nameEn: "Legal & Privacy", role: "個資合規共筆", roleEn: "Privacy Co-Edit", region: "遠端開放", regionEn: "Remote", issue: "digital-privacy", bg: "#1E3A4C", shirt: "#4B8B94" },
    { type: "volunteer", name: "無障礙設計師", nameEn: "A11y Designer", role: "大字折頁排版", roleEn: "16pt+ Flyers", region: "遠端開放", regionEn: "Remote", issue: "senior-shield", bg: "#133740", shirt: "#E67E22" },
    { type: "ngo", name: "防詐情資實驗室", nameEn: "Fraud Intel Lab", role: "深偽樣本拆解", roleEn: "Deepfake Triage", region: "工作小組", regionEn: "Working Group", issue: "ai-fraud", icon: "shield" },
    { type: "volunteer", name: "多語翻譯志工", nameEn: "Translator", role: "跨國教案校對", roleEn: "Localization", region: "跨時區", regionEn: "Global", issue: "global-civic-tech", bg: "#1B3348", shirt: "#94A3B8" },
    { type: "volunteer", name: "社工與照護者", nameEn: "Care Worker", role: "工作坊引導", roleEn: "Workshops", region: "實體／線上", regionEn: "Hybrid", issue: "senior-shield", bg: "#143B42", shirt: "#D4A373" },
    { type: "ngo", name: "NGO 隱私義診團", nameEn: "Privacy Clinic", role: "DMARC 防釣魚", roleEn: "DMARC Audit", region: "工作小組", regionEn: "Working Group", issue: "digital-privacy", icon: "lock" },
  ],
  [
    { type: "ngo", name: "媒體識讀共筆軌", nameEn: "Media Literacy", role: "闢謠懶人包", roleEn: "Debunk Cards", region: "歡迎加入", regionEn: "Open", issue: "fact-check", icon: "search" },
    { type: "volunteer", name: "系統／DNS 工程師", nameEn: "DNS Engineer", role: "遠端網域健檢", roleEn: "Domain Checkup", region: "遠端開放", regionEn: "Remote", issue: "digital-privacy", bg: "#162F44", shirt: "#528B8B" },
    { type: "volunteer", name: "海外志工夥伴", nameEn: "Global Fellow", role: "跨國情資轉譯", roleEn: "Cross-Border", region: "跨時區", regionEn: "Global", issue: "global-civic-tech", bg: "#1B3F46", shirt: "#C8B182" },
    { type: "volunteer", name: "多語有聲配音", nameEn: "Voice Actor", role: "台客越印防詐", roleEn: "Audio Briefs", region: "遠端錄音", regionEn: "Remote", issue: "senior-shield", bg: "#173847", shirt: "#B5838D" },
    { type: "ngo", name: "水月希望之園", nameEn: "Haven of Hope", role: "開放帳本營運", roleEn: "Founding Hub", region: "發起平台", regionEn: "Core", issue: "global-civic-tech", icon: "sparkles" },
    { type: "volunteer", name: "事實查核研究員", nameEn: "Fact Checker", role: "生成式溯源", roleEn: "Provenance", region: "遠端開放", regionEn: "Remote", issue: "fact-check", bg: "#133142", shirt: "#6495ED" },
    { type: "ngo", name: "法律隱私夥伴軌", nameEn: "Legal NGO Track", role: "案主主權倡議", roleEn: "Data Rights", region: "歡迎申請", regionEn: "Open", issue: "digital-privacy", icon: "scale" },
    { type: "volunteer", name: "東南亞語協作者", nameEn: "SE Asia Voice", role: "移工照護宣導", roleEn: "Care Outreach", region: "跨時區", regionEn: "Global", issue: "senior-shield", bg: "#183C43", shirt: "#E67E22" },
  ],
  [
    { type: "volunteer", name: "企業志工聯絡人", nameEn: "Civic Advisor", role: "跨界資源媒合", roleEn: "Partner Match", region: "歡迎加入", regionEn: "Open", issue: "global-civic-tech", bg: "#153447", shirt: "#C8B182" },
    { type: "ngo", name: "社福與長照據點", nameEn: "Welfare Hubs", role: "大字折頁應用", roleEn: "Print Kits", region: "歡迎申請", regionEn: "Open", issue: "senior-shield", icon: "heart" },
    { type: "volunteer", name: "資訊視覺設計師", nameEn: "Visual Designer", role: "防詐圖卡製作", roleEn: "Alert Graphics", region: "遠端開放", regionEn: "Remote", issue: "fact-check", bg: "#193C46", shirt: "#5BA4A4" },
    { type: "volunteer", name: "開源程式開發者", nameEn: "OSS Developer", role: "去識別工具", roleEn: "PII Tooling", region: "GitHub", regionEn: "Open Source", issue: "global-civic-tech", bg: "#122E40", shirt: "#7C98AB" },
    { type: "ngo", name: "wonderland.expert", nameEn: "wonderland.expert", role: "隱私科技支持", roleEn: "Tech Supporter", region: "技術夥伴", regionEn: "Partner", issue: "ai-fraud", icon: "cpu" },
    { type: "volunteer", name: "醫護與長照志工", nameEn: "Health Volunteer", role: "家庭安全提醒", roleEn: "Family Safety", region: "社區共學", regionEn: "Community", issue: "senior-shield", bg: "#173A44", shirt: "#D98A4E" },
    { type: "volunteer", name: "AI 破綻測試員", nameEn: "Red-Team Vol.", role: "語音克隆比對", roleEn: "Voice Tests", region: "遠端開放", regionEn: "Remote", issue: "ai-fraud", bg: "#143345", shirt: "#C8B182" },
    { type: "ngo", name: "跨國公民科技網", nameEn: "Civic Tech Track", role: "CC BY-SA 共編", roleEn: "Open Co-Edit", region: "歡迎申請", regionEn: "Open", issue: "global-civic-tech", icon: "globe" },
  ],
];

const NGO_ICONS = {
  home: Home,
  shield: Shield,
  lock: Lock,
  search: Search,
  sparkles: Sparkles,
  scale: Scale,
  heart: Heart,
  cpu: Cpu,
  globe: Globe,
};

const TAG_TONE_CLASSES: Record<IssueTagTone, string> = {
  alert: "bg-red-500/20 border-red-400/45 text-red-200",
  gold: "bg-[#19535B]/75 border-[#C8B182]/45 text-[#F5E9C8]",
  orange: "bg-[#D97736]/20 border-[#D97736]/45 text-orange-200",
  sky: "bg-sky-900/55 border-sky-400/45 text-sky-200",
  emerald: "bg-emerald-900/50 border-emerald-400/45 text-emerald-200",
};

interface WaterMoonHeroProps {
  issues: IssueTrackRecord[];
  onFilterByIssue: (issueSlug: IssueTrackSlug) => void;
  onFilterNgoMode: () => void;
}

export function WaterMoonHero({
  issues,
  onFilterByIssue,
  onFilterNgoMode,
}: WaterMoonHeroProps) {
  const { isEn } = useLocale();
  const [activeIdx, setActiveIdx] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [isMarqueePaused, setIsMarqueePaused] = useState(false);
  const [selectedActor, setSelectedActor] = useState<MosaicActor | null>(null);
  const touchStartX = useRef<number | null>(null);

  const total = issues.length;
  const active = issues[activeIdx] ?? issues[0];

  const goNext = useCallback(() => {
    setActiveIdx((prev) => (prev + 1) % total);
  }, [total]);

  const goPrev = useCallback(() => {
    setActiveIdx((prev) => (prev - 1 + total) % total);
  }, [total]);

  useEffect(() => {
    if (!isAutoPlaying || total <= 1) return;
    const timer = window.setInterval(goNext, 7500);
    return () => window.clearInterval(timer);
  }, [isAutoPlaying, goNext, total]);

  if (!active) return null;

  const en = active.i18n?.en;
  const shortLabel = isEn && en ? en.short_label : active.short_label;
  const title = isEn && en ? en.title : active.title;
  const subtitle = isEn && en ? en.subtitle : active.subtitle;
  const tagLabel = isEn && en ? en.tag_label : active.tag_label;

  function handleSelectActor(actor: MosaicActor) {
    const idx = issues.findIndex((i) => i.slug === actor.issue);
    if (idx >= 0) setActiveIdx(idx);
    setSelectedActor(actor);
    onFilterByIssue(actor.issue);
  }

  const spotlightReadout = selectedActor
    ? isEn
      ? `${selectedActor.nameEn} · ${selectedActor.roleEn} (${selectedActor.regionEn}) — filtered templates below`
      : `${selectedActor.name}・${selectedActor.role}（${selectedActor.region}）— 已同步切換主題並篩選下方模板`
    : isEn
      ? "Welcoming mission-aligned volunteers & NGOs (applications open). Click any tile to filter templates."
      : "歡迎理念相同的義工與公益團體加入（接受申請中）；點擊任一角色可同步切換主題並篩選模板";

  return (
    <section
      id="hero"
      aria-roledescription="carousel"
      aria-label={isEn ? "Five social issue spotlight carousel" : "五大社會議題焦點輪播"}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const delta = touchStartX.current - (e.changedTouches[0]?.clientX ?? touchStartX.current);
        touchStartX.current = null;
        if (Math.abs(delta) < 40) return;
        if (delta > 0) goNext();
        else goPrev();
      }}
      className="wm-hero-bg relative overflow-hidden border-b border-[#C8B182]/25 text-[#F5F2EB]"
    >
      {/* Moonlit Halo & Golden Water Ripple SVG */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div
          className="absolute -top-10 left-1/2 -translate-x-1/2 w-72 h-72 rounded-full opacity-25 blur-2xl"
          style={{
            background:
              "radial-gradient(circle, #F5E9C8 0%, rgba(200, 177, 130, 0.35) 45%, transparent 72%)",
          }}
        />
        <svg
          className="absolute bottom-0 left-0 w-full h-24 opacity-35"
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
        >
          <ellipse cx="680" cy="92" rx="460" ry="28" fill="none" stroke="#C8B182" strokeWidth="0.9" strokeOpacity="0.55" />
          <ellipse cx="680" cy="92" rx="320" ry="18" fill="none" stroke="#F5E9C8" strokeWidth="0.9" strokeOpacity="0.65" />
          <ellipse cx="680" cy="92" rx="185" ry="11" fill="none" stroke="#C8B182" strokeWidth="1" strokeOpacity="0.8" />
        </svg>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-8 lg:pt-11 lg:pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center">
          {/* LEFT 6 COLS: 5-Slide Rotating Social Issue Topic Carousel */}
          <div className="lg:col-span-6 z-10">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="tabular-nums-strict px-2.5 py-0.5 rounded-full bg-[#C8B182]/20 border border-[#C8B182]/55 text-[#F5E9C8] font-mono font-bold">
                  0{activeIdx + 1} / 0{total}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full border font-semibold ${
                    TAG_TONE_CLASSES[active.tag_tone] ?? TAG_TONE_CLASSES.gold
                  }`}
                >
                  {tagLabel}
                </span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={goPrev}
                  className="p-1.5 rounded-lg bg-[#102438]/80 border border-[#C8B182]/30 text-[#F5E9C8] hover:bg-[#C8B182]/15 transition cursor-pointer"
                  aria-label={isEn ? "Previous issue" : "上一個主題"}
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsAutoPlaying((prev) => !prev)}
                  aria-pressed={!isAutoPlaying}
                  className="px-2.5 py-1 rounded-lg bg-[#102438]/80 border border-[#C8B182]/30 text-[11px] text-[#F5E9C8] hover:bg-[#C8B182]/15 transition inline-flex items-center gap-1 cursor-pointer"
                >
                  {isAutoPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                  <span className="hidden sm:inline">
                    {isAutoPlaying
                      ? isEn
                        ? "Playing"
                        : "主題輪播中"
                      : isEn
                        ? "Paused"
                        : "已暫停"}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  className="p-1.5 rounded-lg bg-[#102438]/80 border border-[#C8B182]/30 text-[#F5E9C8] hover:bg-[#C8B182]/15 transition cursor-pointer"
                  aria-label={isEn ? "Next issue" : "下一個主題"}
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Dynamic Slide Body */}
            <div key={active.slug} className="wm-slide-fade space-y-3.5 min-h-[240px]">
              <div className="flex flex-col sm:flex-row items-start gap-4">
                <div className="w-full sm:w-44 aspect-[4/3] shrink-0 rounded-xl overflow-hidden border border-[#C8B182]/45 shadow-lg bg-[#0A1929]">
                  <img
                    src={active.cover_image_url}
                    alt={title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="space-y-2 min-w-0">
                  <h1 className="font-serif-tc text-2xl sm:text-[1.7rem] lg:text-[1.9rem] font-bold leading-snug text-[#F5F2EB] tracking-tight">
                    {title}
                  </h1>
                  <p className="text-xs sm:text-sm text-[#F5E9C8]/90 font-medium leading-relaxed">
                    {subtitle}
                  </p>
                </div>
              </div>

              {/* 3 Slide Metrics */}
              <div className="grid grid-cols-3 gap-2.5 pt-1">
                {active.metrics.slice(0, 3).map((m, i) => (
                  <div
                    key={`${active.slug}-m-${i}`}
                    className="rounded-xl bg-[#102438]/85 border border-[#C8B182]/25 px-3 py-2"
                  >
                    <div className="tabular-nums-strict text-sm sm:text-base font-bold text-[#F5E9C8] truncate">
                      {isEn && m.val_en ? m.val_en : m.val}
                    </div>
                    <div className="text-[11px] text-[#F5F2EB]/65 truncate">
                      {isEn && m.lbl_en ? m.lbl_en : m.lbl}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Dual-Track CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-4">
              <button
                type="button"
                onClick={() => onFilterByIssue(active.slug)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#D97736] hover:bg-[#BF6425] text-white font-semibold text-sm shadow-lg shadow-[#D97736]/20 transition cursor-pointer"
              >
                <Layers className="w-4 h-4" aria-hidden="true" />
                <span>
                  {isEn ? `Claim "${shortLabel}" Templates` : `認領「${shortLabel}」模板`}
                </span>
              </button>
              <button
                type="button"
                onClick={onFilterNgoMode}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-[#103A40]/85 hover:bg-[#19535B] border border-[#C8B182]/55 text-[#F5E9C8] font-semibold text-sm transition cursor-pointer"
              >
                <Building2 className="w-4 h-4" aria-hidden="true" />
                <span>{isEn ? "NGO Partner Tracks" : "NGO 社團整團進駐"}</span>
              </button>
            </div>
          </div>

          {/* RIGHT 6 COLS: Slowly Flowing Dual-Track Mosaic Wall */}
          <div className="lg:col-span-6 relative z-10 min-w-0">
            <div className="flex items-center justify-between gap-2 mb-2 px-1">
              <div className="flex flex-wrap items-center gap-3 text-xs text-[#F5F2EB]/80">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full border border-[#C8B182] bg-[#19535B]" />
                  {isEn ? "Circle: Volunteer Roles" : "圓框：個別義工角色"}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-[3px] border border-[#C8B182] bg-[#C8B182]/25" />
                  {isEn ? "Square: NGO Tracks" : "方框：NGO 合作軌道"}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsMarqueePaused((prev) => !prev)}
                aria-pressed={isMarqueePaused}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#102438]/90 border border-[#C8B182]/30 text-[11px] text-[#F5E9C8] hover:bg-[#C8B182]/15 transition cursor-pointer shrink-0"
              >
                {isMarqueePaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
                <span>
                  {isMarqueePaused
                    ? isEn
                      ? "Resume"
                      : "繼續流動"
                    : isEn
                      ? "Pause Wall"
                      : "暫停牆面"}
                </span>
              </button>
            </div>

            <div
              className={`wm-marquee-container wm-marquee-mask overflow-hidden space-y-2.5 py-1.5 select-none ${
                isMarqueePaused ? "is-paused" : ""
              }`}
              aria-label={isEn ? "Open volunteer and NGO role mosaic" : "開放義工角色與 NGO 合作軌道流動牆"}
            >
              {MOSAIC_ROWS.map((row, rowIdx) => {
                const trackClass =
                  rowIdx === 0
                    ? "wm-marquee-left"
                    : rowIdx === 1
                      ? "wm-marquee-right"
                      : "wm-marquee-left-slow";
                const doubled = [...row, ...row];
                return (
                  <div key={`m-row-${rowIdx}`} className={`wm-marquee-track ${trackClass}`}>
                    {doubled.map((actor, idx) => {
                      const isMatch = actor.issue === active.slug;
                      const NgoIcon = actor.icon ? NGO_ICONS[actor.icon] : Globe;
                      return (
                        <button
                          key={`${rowIdx}-${idx}-${actor.name}`}
                          type="button"
                          onClick={() => handleSelectActor(actor)}
                          className={`group flex items-center gap-2.5 px-3 py-2 border transition-all cursor-pointer shrink-0 ${
                            actor.type === "volunteer" ? "rounded-full" : "rounded-xl"
                          } ${
                            isMatch
                              ? "bg-[#103A40]/95 border-[#F5E9C8] shadow-[0_0_14px_rgba(245,233,200,0.3)] opacity-100"
                              : "bg-[#0F2438]/85 border-[#C8B182]/25 opacity-65 hover:opacity-100 hover:border-[#F5E9C8]"
                          }`}
                        >
                          {actor.type === "volunteer" ? (
                            <span
                              className="w-7 h-7 rounded-full border border-[#C8B182]/60 flex items-center justify-center shrink-0 text-[11px] font-bold text-[#F5E9C8]"
                              style={{ backgroundColor: actor.bg ?? "#163A4A" }}
                              aria-hidden="true"
                            >
                              <span
                                className="w-3 h-3 rounded-full"
                                style={{ backgroundColor: actor.shirt ?? "#C8B182" }}
                              />
                            </span>
                          ) : (
                            <span
                              className="w-7 h-7 rounded-lg bg-[#C8B182]/20 border border-[#C8B182]/50 flex items-center justify-center shrink-0 text-[#F5E9C8]"
                              aria-hidden="true"
                            >
                              <NgoIcon className="w-3.5 h-3.5" />
                            </span>
                          )}
                          <div className="text-left leading-tight">
                            <div className="text-xs font-bold text-[#F5F2EB] whitespace-nowrap">
                              {isEn ? actor.nameEn : actor.name}
                            </div>
                            <div className="text-[10px] text-[#F5E9C8]/75 whitespace-nowrap">
                              {isEn ? actor.roleEn : actor.role}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>

            <div className="mt-2 wm-glass-panel rounded-xl px-4 py-2.5 flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0 animate-pulse" />
                <span className="text-[#F5F2EB]/90 truncate">
                  {spotlightReadout}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom 5-Topic Carousel Switcher Pills */}
        <div
          className="mt-7 pt-4 border-t border-[#C8B182]/20 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2"
          role="tablist"
          aria-label={isEn ? "Switch featured social issue" : "五大聚焦社會議題輪播切換"}
        >
          {issues.map((issue, idx) => {
            const isSelected = idx === activeIdx;
            const lbl = isEn && issue.i18n?.en ? issue.i18n.en.short_label : issue.short_label;
            return (
              <button
                key={issue.slug}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveIdx(idx)}
                className={`p-2 rounded-xl text-left transition border flex items-center gap-2.5 cursor-pointer ${
                  isSelected
                    ? "bg-[#C8B182]/20 border-[#C8B182] text-[#F5E9C8] shadow-sm"
                    : "bg-[#102438]/60 border-[#C8B182]/15 text-[#F5F2EB]/70 hover:border-[#C8B182]/45 hover:text-[#F5F2EB]"
                }`}
              >
                <img
                  src={issue.cover_image_url}
                  alt=""
                  className="w-9 h-7 rounded-md object-cover shrink-0 border border-[#C8B182]/30"
                />
                <div className="min-w-0 leading-tight">
                  <div
                    className={`text-[10px] font-mono ${
                      isSelected ? "text-[#F5E9C8] font-bold" : "text-[#C8B182]/70"
                    }`}
                  >
                    0{idx + 1}
                  </div>
                  <div className="text-xs font-medium truncate">{lbl}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
