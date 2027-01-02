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
  X,
} from "lucide-react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { humanizePublicText } from "@/config/plainLanguage";
import type { IssueTagTone, IssueTrackRecord, IssueTrackSlug } from "@/types/template";

interface MosaicActor {
  id: string;
  type: "volunteer" | "ngo";
  avatarUrl?: string;
  name: string;
  nameEn: string;
  role: string;
  roleEn: string;
  region: string;
  regionEn: string;
  issue: IssueTrackSlug;
  icon?: "home" | "shield" | "lock" | "search" | "sparkles" | "scale" | "heart" | "cpu" | "globe";
}

const ISSUE_RING: Record<IssueTrackSlug, string> = {
  "ai-fraud": "#EF4444",
  "digital-privacy": "#0F9D8A",
  "senior-shield": "#F59E0B",
  "fact-check": "#38BDF8",
  "global-civic-tech": "#C8B182",
};

// 4 staggered rows of pure-image nodes (12 illustrative volunteer avatars + rounded-square NGO badges)
const MOSAIC_ROWS: MosaicActor[][] = [
  [
    { id: "v01", type: "volunteer", avatarUrl: "/images/watermoon/avatars/v01.jpg", name: "防詐話術志工", nameEn: "Scam Script Vol.", role: "整理換臉與變聲詐騙提醒", roleEn: "Voice & Video Scam Notes", region: "遠端開放", regionEn: "Remote", issue: "ai-fraud" },
    { id: "n01", type: "ngo", name: "社區關懷據點", nameEn: "Senior Care Hubs", role: "長輩防詐大字教案推廣", roleEn: "Community Elder Kits", region: "歡迎申請", regionEn: "Open", issue: "senior-shield", icon: "home" },
    { id: "v02", type: "volunteer", avatarUrl: "/images/watermoon/avatars/v02.jpg", name: "法遵與隱私志工", nameEn: "Legal & Privacy", role: "整理防詐自保與報案步驟", roleEn: "Safety & Reporting Guides", region: "遠端開放", regionEn: "Remote", issue: "digital-privacy" },
    { id: "v03", type: "volunteer", avatarUrl: "/images/watermoon/avatars/v03.jpg", name: "無障礙設計師", nameEn: "A11y Designer", role: "長輩大字防詐折頁排版", roleEn: "Large-Print Flyers", region: "遠端開放", regionEn: "Remote", issue: "senior-shield" },
    { id: "n02", type: "ngo", name: "防詐拆解小組", nameEn: "Scam Breakdown Team", role: "每週三一起拆解新詐騙", roleEn: "Weekly Scam Review", region: "志工小隊", regionEn: "Action Group", issue: "ai-fraud", icon: "shield" },
    { id: "v04", type: "volunteer", avatarUrl: "/images/watermoon/avatars/v04.jpg", name: "多語翻譯志工", nameEn: "Translator", role: "翻譯各國防詐提醒卡片", roleEn: "Multilingual Safety Cards", region: "跨時區", regionEn: "Global", issue: "global-civic-tech" },
  ],
  [
    { id: "n03", type: "ngo", name: "公益信箱義診團", nameEn: "NGO Safety Clinic", role: "隔週二幫公益團體防假勸募信", roleEn: "Anti-Spoofing Checkups", region: "志工小隊", regionEn: "Action Group", issue: "digital-privacy", icon: "lock" },
    { id: "v05", type: "volunteer", avatarUrl: "/images/watermoon/avatars/v05.jpg", name: "公益信箱防護志工", nameEn: "Email Safety Vol.", role: "幫公益團體擋掉冒名信", roleEn: "Stop Spoofed Charity Mail", region: "遠端開放", regionEn: "Remote", issue: "digital-privacy" },
    { id: "v06", type: "volunteer", avatarUrl: "/images/watermoon/avatars/v06.jpg", name: "海外志工夥伴", nameEn: "Global Fellow", role: "跨地區防詐提醒協作", roleEn: "Cross-Border Sharing", region: "跨時區", regionEn: "Global", issue: "global-civic-tech" },
    { id: "n04", type: "ngo", name: "假消息查核小組", nameEn: "Fact-Check Team", role: "辨識假圖片與闢謠圖卡", roleEn: "Debunk Cards & Checks", region: "歡迎加入", regionEn: "Open", issue: "fact-check", icon: "search" },
    { id: "v07", type: "volunteer", avatarUrl: "/images/watermoon/avatars/v07.jpg", name: "多語有聲配音員", nameEn: "Voice Volunteer", role: "台客越印長輩防詐語音", roleEn: "Multilingual Audio Kits", region: "遠端錄音", regionEn: "Remote", issue: "senior-shield" },
    { id: "n05", type: "ngo", name: "水月道場・希望之園", nameEn: "Haven of Hope", role: "發起與公開透明平台", roleEn: "Founding Platform", region: "發起平台", regionEn: "Core", issue: "global-civic-tech", icon: "sparkles" },
  ],
  [
    { id: "v08", type: "volunteer", avatarUrl: "/images/watermoon/avatars/v08.jpg", name: "事實查核志工", nameEn: "Fact Checker", role: "查證假新聞與假截圖", roleEn: "Source Verification", region: "遠端開放", regionEn: "Remote", issue: "fact-check" },
    { id: "n06", type: "ngo", name: "法律與隱私夥伴", nameEn: "Legal NGO Track", role: "守護受害者個資與權益", roleEn: "Beneficiary Rights", region: "歡迎申請", regionEn: "Open", issue: "digital-privacy", icon: "scale" },
    { id: "v09", type: "volunteer", avatarUrl: "/images/watermoon/avatars/v09.jpg", name: "社工與長照志工", nameEn: "Care Worker", role: "帶長輩練習防詐通關密語", roleEn: "Family Safety Drills", region: "實體／線上", regionEn: "Hybrid", issue: "senior-shield" },
    { id: "n07", type: "ngo", name: "社福與長照據點", nameEn: "Welfare Hubs", role: "使用免費大字防詐折頁", roleEn: "Large-Print Kits", region: "歡迎申請", regionEn: "Open", issue: "senior-shield", icon: "heart" },
    { id: "v10", type: "volunteer", avatarUrl: "/images/watermoon/avatars/v10.jpg", name: "圖卡設計志工", nameEn: "Visual Designer", role: "製作好轉傳的防詐懶人包", roleEn: "Shareable Alert Cards", region: "遠端開放", regionEn: "Remote", issue: "fact-check" },
    { id: "n08", type: "ngo", name: "wonderland.expert", nameEn: "wonderland.expert", role: "隱私安全科技支持夥伴", roleEn: "Privacy Tech Supporter", region: "技術夥伴", regionEn: "Supporter", issue: "ai-fraud", icon: "cpu" },
  ],
  [
    { id: "v11", type: "volunteer", avatarUrl: "/images/watermoon/avatars/v11.jpg", name: "免費工具志工", nameEn: "Free Tools Vol.", role: "協助製作自動藏個資小工具", roleEn: "Privacy Helper Tools", region: "遠端協作", regionEn: "Remote", issue: "global-civic-tech" },
    { id: "n09", type: "ngo", name: "跨國防詐共享網", nameEn: "Global Safety Net", role: "跨國免費防詐教案共創", roleEn: "Shared Safety Guides", region: "歡迎申請", regionEn: "Open", issue: "global-civic-tech", icon: "globe" },
    { id: "v12", type: "volunteer", avatarUrl: "/images/watermoon/avatars/v12.jpg", name: "防詐實測志工", nameEn: "Scam Test Vol.", role: "測試假變聲與詐騙話術破綻", roleEn: "Voice & Script Testing", region: "遠端開放", regionEn: "Remote", issue: "ai-fraud" },
    { id: "n10", type: "ngo", name: "高齡社區教案組", nameEn: "Senior Safety Guild", role: "每月研發好懂的防詐教材", roleEn: "Monthly Workshop", region: "志工小隊", regionEn: "Action Group", issue: "senior-shield", icon: "home" },
    { id: "v01b", type: "volunteer", avatarUrl: "/images/watermoon/avatars/v01.jpg", name: "熱心社區引導員", nameEn: "Community Guide", role: "協助新加入志工快速上手", roleEn: "Helper Onboarding", region: "歡迎加入", regionEn: "Open", issue: "global-civic-tech" },
    { id: "n11", type: "ngo", name: "反詐聯盟夥伴", nameEn: "Anti-Fraud Partners", role: "匿名分享最新詐騙案例", roleEn: "Shared Scam Alerts", region: "歡迎申請", regionEn: "Open", issue: "ai-fraud", icon: "shield" },
  ],
];

const SWARM_LEAD_SLIDE: IssueTrackRecord = {
  slug: "ai-fraud",
  sort_order: 0,
  short_label: "義工服務介紹",
  title: "痛恨詐騙嗎？不用懂電腦，也能先認識防詐義工在做什麼",
  subtitle:
    "義工協助整理可疑話術、長輩看得懂的防詐卡，以及公益團體防範假冒信件的提醒。目前先提供義工服務介紹，線上報名與任務認領尚未開放。",
  description:
    "本頁不收集個人資料。線上報名與任務認領尚未開放。",
  tag_label: "義工服務介紹・線上報名尚未開放",
  tag_tone: "alert",
  cover_image_url: "/images/watermoon/ai_fraud.jpg",
  metrics: [
    { val: "免電腦專長", lbl: "零門檻輕鬆加入", val_en: "No IT Needed", lbl_en: "Anyone Can Help" },
    { val: "10–30 分鐘", lbl: "隨時隨地遠端幫忙", val_en: "10–30 Mins", lbl_en: "Flexible & Remote" },
    { val: "完全透明", lbl: "每份貢獻公開記錄", val_en: "Transparent", lbl_en: "Public Impact Log" },
  ],
  i18n: {
    en: {
      short_label: "Volunteer Introduction",
      title: "Tired of Scams? No Tech Skills Needed to Learn How Volunteers Help",
      subtitle:
        "Volunteers organize suspicious scripts, easy-to-read family safety cards, and reminders that help nonprofits spot fake appeals. This page currently introduces the volunteer service. Online registration and task claims are not yet open.",
      description:
        "This page does not collect personal data. Online registration and task claims are not yet open.",
      tag_label: "Volunteer Introduction · Registration Not Open",
    },
  },
  is_active: true,
};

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
  onScrollToActionWall?: () => void;
}

export function WaterMoonHero({
  issues,
  onFilterByIssue,
  onFilterNgoMode,
  onScrollToActionWall,
}: WaterMoonHeroProps) {
  const { isEn } = useLocale();
  const slides = [SWARM_LEAD_SLIDE, ...issues];
  const [activeIdx, setActiveIdx] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [isMarqueePaused, setIsMarqueePaused] = useState(false);
  const [hoveredActor, setHoveredActor] = useState<MosaicActor | null>(null);
  const [popoverActor, setPopoverActor] = useState<MosaicActor | null>(null);
  const touchStartX = useRef<number | null>(null);

  const total = slides.length;
  const active = slides[activeIdx] ?? slides[0];
  const isLeadSlide = activeIdx === 0;

  const goNext = useCallback(() => {
    setActiveIdx((prev) => (prev + 1) % total);
  }, [total]);

  const goPrev = useCallback(() => {
    setActiveIdx((prev) => (prev - 1 + total) % total);
  }, [total]);

  useEffect(() => {
    if (!isAutoPlaying || total <= 1) return;
    const timer = window.setInterval(goNext, 9000);
    return () => window.clearInterval(timer);
  }, [isAutoPlaying, goNext, total]);

  if (!active) return null;

  const en = active.i18n?.en;
  const shortLabel = humanizePublicText(isEn && en ? en.short_label : active.short_label, isEn);
  const title = humanizePublicText(isEn && en ? en.title : active.title, isEn);
  const subtitle = humanizePublicText(isEn && en ? en.subtitle : active.subtitle, isEn);
  const tagLabel = humanizePublicText(isEn && en ? en.tag_label : active.tag_label, isEn);

  const statusLineActor = popoverActor ?? hoveredActor;
  const statusLineText = statusLineActor
    ? isEn
      ? `${statusLineActor.nameEn} · ${statusLineActor.roleEn} (${statusLineActor.regionEn})`
      : `${statusLineActor.name}・${statusLineActor.role}（${statusLineActor.region}）`
    : isEn
      ? "Hover to preview · Click any icon to see matching actions"
      : "滑過看看有哪些幫忙方式 · 點一下直接跳到相關任務";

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
          {/* LEFT 6 COLS: 5-Slide Topic Carousel (text-balance prevents orphan character wrapping) */}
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

            <div key={active.slug} className="wm-slide-fade space-y-3.5 min-h-[235px]">
              <div className="flex flex-col sm:flex-row items-start gap-4">
                <div className="w-full sm:w-44 aspect-[4/3] shrink-0 rounded-xl overflow-hidden border border-[#C8B182]/45 shadow-lg bg-[#0A1929]">
                  <img
                    src={active.cover_image_url}
                    alt={title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="space-y-2 min-w-0">
                  <h1 className="font-serif-tc text-xl sm:text-2xl xl:text-[1.7rem] font-bold leading-snug text-[#F5F2EB] tracking-tight text-balance">
                    {title}
                  </h1>
                  <p className="text-xs sm:text-sm text-[#F5E9C8]/90 font-medium leading-relaxed">
                    {subtitle}
                  </p>
                </div>
              </div>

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

            <div className="flex flex-wrap items-center gap-3 pt-4">
              <button
                type="button"
                onClick={() => {
                  if (isLeadSlide && onScrollToActionWall) {
                    onScrollToActionWall();
                  } else {
                    onFilterByIssue(active.slug);
                  }
                }}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#D97736] hover:bg-[#BF6425] text-white font-semibold text-sm shadow-lg shadow-[#D97736]/20 transition cursor-pointer"
              >
                <Layers className="w-4 h-4" aria-hidden="true" />
                <span>
                  {isLeadSlide
                    ? isEn
                      ? "See How I Can Help"
                      : "看看我可以怎麼幫忙"
                    : isEn
                      ? `Explore "${shortLabel}" Actions`
                      : `查看「${shortLabel}」任務`}
                </span>
              </button>
              <button
                type="button"
                onClick={onFilterNgoMode}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-[#103A40]/85 hover:bg-[#19535B] border border-[#C8B182]/55 text-[#F5E9C8] font-semibold text-sm transition cursor-pointer"
              >
                <Building2 className="w-4 h-4" aria-hidden="true" />
                <span>{isEn ? "Nonprofits & Hubs" : "公益團體／社區據點加入"}</span>
              </button>
            </div>
          </div>

          {/* RIGHT 6 COLS: Pure-Image 4-Row Circular Avatar × Rounded-Square NGO Badge Wall */}
          <div className="lg:col-span-6 relative z-10 min-w-0">
            <div className="flex items-center justify-between gap-2 mb-2 px-1">
              <div className="flex flex-wrap items-center gap-3 text-xs text-[#F5F2EB]/80">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full border border-[#C8B182] bg-[#19535B]" />
                  {isEn ? "Circle: Everyday Volunteers" : "圓形：熱心公民義工"}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-[3px] border border-[#C8B182] bg-[#103A40]" />
                  {isEn ? "Square: Nonprofits & Hubs" : "方形：公益團體與合作據點"}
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
              className={`wm-marquee-container wm-marquee-mask overflow-hidden space-y-2.5 py-1.5 select-none relative ${
                isMarqueePaused || popoverActor ? "is-paused" : ""
              }`}
              aria-label={
                isEn
                  ? "Volunteer and community partner mosaic"
                  : "熱心義工與公益夥伴流動牆"
              }
            >
              {MOSAIC_ROWS.map((row, rowIdx) => {
                const trackClass =
                  rowIdx % 2 === 0
                    ? rowIdx === 0
                      ? "wm-marquee-left"
                      : "wm-marquee-left-slow"
                    : "wm-marquee-right";
                const doubled = [...row, ...row];
                return (
                  <div key={`m-row-${rowIdx}`} className={`wm-marquee-track ${trackClass}`}>
                    {doubled.map((actor, idx) => {
                      const isMatch = isLeadSlide || actor.issue === active.slug;
                      const NgoIcon = actor.icon ? NGO_ICONS[actor.icon] : Globe;
                      const ringColor = ISSUE_RING[actor.issue] ?? "#C8B182";
                      return (
                        <button
                          key={`${rowIdx}-${idx}-${actor.id}`}
                          type="button"
                          aria-label={isEn ? `${actor.nameEn} - ${actor.roleEn}` : `${actor.name} - ${actor.role}`}
                          onMouseEnter={() => setHoveredActor(actor)}
                          onMouseLeave={() => setHoveredActor((curr) => (curr?.id === actor.id ? null : curr))}
                          onClick={() => setPopoverActor(actor)}
                          className={`relative shrink-0 transition-transform duration-200 hover:scale-110 focus:scale-110 cursor-pointer ${
                            actor.type === "volunteer" ? "rounded-full" : "rounded-xl"
                          } ${isMatch ? "opacity-100" : "opacity-65 hover:opacity-100"}`}
                        >
                          {actor.type === "volunteer" ? (
                            <div
                              className="w-12 h-12 sm:w-14 sm:h-14 rounded-full p-[2px] shadow-md"
                              style={{
                                border: `2px solid ${isMatch ? "#F5E9C8" : ringColor}`,
                                boxShadow: isMatch ? "0 0 14px rgba(245,233,200,0.38)" : undefined,
                              }}
                            >
                              <img
                                src={actor.avatarUrl}
                                alt={isEn ? actor.nameEn : actor.name}
                                className="w-full h-full rounded-full object-cover"
                              />
                            </div>
                          ) : (
                            <div
                              className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-[#103A40] flex items-center justify-center relative overflow-hidden shadow-md"
                              style={{
                                border: `2px solid ${isMatch ? "#F5E9C8" : "rgba(200,177,130,0.45)"}`,
                                boxShadow: isMatch ? "0 0 14px rgba(245,233,200,0.35)" : undefined,
                              }}
                            >
                              <NgoIcon className="w-5 h-5 sm:w-6 sm:h-6 text-[#F5E9C8]" aria-hidden="true" />
                              <span
                                className="absolute bottom-0 right-0 w-3 h-3 rounded-tl-md bg-[#0F9D8A]"
                                aria-hidden="true"
                              />
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                );
              })}

              {/* Click / Tap Floating Popover Micro-Card */}
              {popoverActor && (
                <div
                  role="dialog"
                  aria-label={isEn ? popoverActor.nameEn : popoverActor.name}
                  className="absolute inset-x-4 bottom-2 z-30 rounded-xl bg-[#0F2438]/95 backdrop-blur-md border border-[#F5E9C8]/55 p-3.5 shadow-2xl flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#F5E9C8]">
                      <span>{isEn ? popoverActor.nameEn : popoverActor.name}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#103A40] border border-[#C8B182]/40 text-[#F5F2EB]/85">
                        {isEn ? popoverActor.regionEn : popoverActor.region}
                      </span>
                    </div>
                    <p className="text-xs text-[#F5F2EB]/80 mt-0.5 truncate">
                      {isEn ? popoverActor.roleEn : popoverActor.role}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        const idx = slides.findIndex((i, n) => n > 0 && i.slug === popoverActor.issue);
                        if (idx >= 0) setActiveIdx(idx);
                        onFilterByIssue(popoverActor.issue);
                        setPopoverActor(null);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#D97736] hover:bg-[#BF6425] text-white text-xs font-semibold cursor-pointer"
                    >
                      {isEn ? "See Actions →" : "看相關任務 →"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPopoverActor(null)}
                      className="p-1 text-[#F5F2EB]/60 hover:text-white cursor-pointer"
                      aria-label={isEn ? "Close card" : "關閉小卡"}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Single-line Hover / Status Bar */}
            <div className="mt-2 wm-glass-panel rounded-xl px-4 py-2.5 flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-2 h-2 rounded-full bg-[#0F9D8A] shrink-0 animate-pulse" />
                <span className="text-[#F5F2EB]/90 truncate">{statusLineText}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Carousel Switcher Pills (Lead Campaign + 5 Issue Tracks) */}
        <div
          className="mt-7 pt-4 border-t border-[#C8B182]/20 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2"
          role="tablist"
          aria-label={isEn ? "Switch spotlight topic" : "焦點主題切換"}
        >
          {slides.map((slide, idx) => {
            const isSelected = idx === activeIdx;
            const lbl = humanizePublicText(
              isEn && slide.i18n?.en ? slide.i18n.en.short_label : slide.short_label,
              isEn
            );
            return (
              <button
                key={`${slide.slug}-${idx}`}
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
                  src={slide.cover_image_url}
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
