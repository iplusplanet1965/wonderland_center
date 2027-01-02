"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BookOpenCheck,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Compass,
  Lock,
  MessageSquare,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
  X,
} from "lucide-react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { useMemberPortal } from "@/components/auth/MemberPortalProvider";
import { WaterMoonHero } from "@/components/home/WaterMoonHero";
import { SOCIAL_LINKS } from "@/config/socialLinks";
import {
  DynamicClaimModal,
  PENDING_CLAIM_TEMPLATE_KEY,
} from "@/components/home/DynamicClaimModal";
import { DualFlywheelEcosystem } from "@/components/ecosystem/DualFlywheelEcosystem";
import { getFriendlyRoleLabel, humanizePublicText } from "@/config/plainLanguage";
import type {
  HomepageApiPayload,
  IssueTrackSlug,
  ParticipationMode,
  TaskClaimRecord,
  TaskTemplateRecord,
} from "@/types/template";

const MODE_TABS: { id: "all" | ParticipationMode; label: string; labelEn: string }[] = [
  { id: "all", label: "全部行動任務", labelEn: "All Actions" },
  { id: "microtask", label: "新手與個人任務", labelEn: "Quick Actions" },
  { id: "ngo", label: "公益團體免費支援", labelEn: "For Nonprofits" },
  { id: "forum", label: "一起討論與投票", labelEn: "Community Talk" },
  { id: "group", label: "定期防詐小組", labelEn: "Action Groups" },
];

const MODE_COVER_TINT: Record<ParticipationMode, string> = {
  microtask: "from-[#0F2438] via-[#D97736]/20 to-transparent",
  ngo: "from-[#0F2438] via-[#0F9D8A]/25 to-transparent",
  forum: "from-[#0F2438] via-sky-500/20 to-transparent",
  group: "from-[#0F2438] via-[#C8B182]/25 to-transparent",
};

const MODE_BADGE_STYLE: Record<ParticipationMode, string> = {
  microtask: "bg-[#D97736]/85 border-orange-200/40 text-white",
  ngo: "bg-[#0F9D8A]/90 border-teal-200/40 text-white",
  forum: "bg-[#0D3B56]/90 border-sky-300/45 text-sky-100",
  group: "bg-[#103A40]/95 border-[#C8B182]/60 text-[#F5E9C8]",
};
const MODE_LABELS: Record<ParticipationMode, { zh: string; en: string }> = {
  microtask: { zh: "新手與個人任務", en: "Quick Action" },
  ngo: { zh: "公益團體免費支援", en: "For Nonprofits" },
  forum: { zh: "一起討論與投票", en: "Community Talk" },
  group: { zh: "定期防詐小組", en: "Action Group" },
};

const TOOLKIT_QUESTIONS = [
  {
    zh: "對方透過 LINE 或通訊軟體撥打視訊不到 5 秒就斷線，接著改傳語音訊息",
    en: "A video call drops within 5 seconds, followed immediately by urgent voice messages",
  },
  {
    zh: "語音聽起來像親友或主管，但堅持「現在不方便接電話，請立刻轉帳」",
    en: "Voice sounds like family or a manager, yet refuses a callback and demands urgent payment",
  },
  {
    zh: "對方要求點擊陌生連結填寫銀行帳號、信用卡或簡訊一次性驗證碼（OTP）",
    en: "Pushes an unfamiliar link asking for bank details, card numbers, or SMS OTP codes",
  },
  {
    zh: "自稱公益團體或社福機構進行急難勸募，卻要求匯入個人帳戶或虛擬錢包",
    en: "Claims to be an emergency charity appeal but asks for transfer to a personal account or wallet",
  },
  {
    zh: "畫面中的人臉在轉頭或眨眼時邊緣模糊、嘴型與聲音略有延遲",
    en: "Video caller's face blurs on side turns or audio lags behind lip movement",
  },
  {
    zh: "對方製造強烈時間壓力（「再不處理會出事」），並要求不要告訴其他家人",
    en: "Creates extreme urgency and instructs you not to verify with other family or colleagues",
  },
];

interface WaterMoonHomepageProps {
  initialPayload: HomepageApiPayload;
}

export function WaterMoonHomepage({ initialPayload }: WaterMoonHomepageProps) {
  const { isEn } = useLocale();
  const { member, openIntakeModal } = useMemberPortal();
  const [templates, setTemplates] = useState<TaskTemplateRecord[]>(initialPayload.task_templates);
  const [activeMode, setActiveMode] = useState<"all" | ParticipationMode>("all");
  const [activeIssue, setActiveIssue] = useState<"all" | IssueTrackSlug>("all");
  const [activeRole, setActiveRole] = useState<string>("all");
  const [onlyStarter, setOnlyStarter] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [modalTemplate, setModalTemplate] = useState<TaskTemplateRecord | null>(null);
  const [myClaims, setMyClaims] = useState<TaskClaimRecord[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toolkitOpen, setToolkitOpen] = useState(false);
  const [toolkitChecked, setToolkitChecked] = useState<number[]>([]);
  const [toast, setToast] = useState<{ zh: string; en: string } | null>(null);

  const galleryRef = useRef<HTMLElement | null>(null);

  const issues = initialPayload.issue_tracks;
  const swarmRoles = useMemo(
    () => initialPayload.swarm_roles ?? [],
    [initialPayload.swarm_roles]
  );
  const swarmRoleMap = useMemo(
    () => new Map(swarmRoles.map((r) => [r.code, r])),
    [swarmRoles]
  );

  // Support deep links like /?role=scout
  useEffect(() => {
    if (typeof window === "undefined") return;
    const roleParam = new URLSearchParams(window.location.search).get("role");
    if (roleParam && swarmRoleMap.has(roleParam)) {
      setActiveRole(roleParam);
      galleryRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [swarmRoleMap]);

  useEffect(() => {
    if (!member) {
      setMyClaims([]);
      return;
    }
    void fetch("/api/v1/members/me/claims", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((raw) => {
        const data = raw as { claims?: TaskClaimRecord[] } | null;
        if (data?.claims) setMyClaims(data.claims);
      })
      .catch(() => {
        // ignore offline
      });
  }, [member]);

  useEffect(() => {
    if (typeof window === "undefined" || !member) return;
    try {
      const pendingId = window.sessionStorage.getItem(PENDING_CLAIM_TEMPLATE_KEY);
      if (!pendingId) return;
      const target = templates.find((t) => t.id === pendingId);
      if (target) {
        window.sessionStorage.removeItem(PENDING_CLAIM_TEMPLATE_KEY);
        setModalTemplate(target);
      }
    } catch {
      // ignore storage errors
    }
  }, [member, templates]);

  const claimedTemplateIds = useMemo(
    () => new Set(myClaims.map((c) => c.template_id)),
    [myClaims]
  );

  const filteredTemplates = useMemo(() => {
    const kw = searchQuery.trim().toLowerCase();
    return templates.filter((tpl) => {
      if (activeMode !== "all" && tpl.participation_mode !== activeMode) return false;
      if (activeIssue !== "all" && tpl.issue_slug !== activeIssue) return false;
      if (activeRole !== "all" && tpl.extra_metadata?.swarm_role !== activeRole) return false;
      if (onlyStarter && tpl.effort.difficulty !== "starter") return false;
      if (kw) {
        const en = tpl.extra_metadata?.i18n?.en;
        const hay = [
          tpl.title,
          tpl.summary,
          ...tpl.skills_required,
          en?.title ?? "",
          en?.summary ?? "",
          ...(en?.skills_required ?? []),
        ]
          .join(" ")
          .toLowerCase();
        return hay.includes(kw);
      }
      return true;
    });
  }, [templates, activeMode, activeIssue, activeRole, onlyStarter, searchQuery]);

  function showToast(msg: { zh: string; en: string }) {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 4500);
  }

  function scrollToGallery() {
    galleryRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function handleHeroFilterByIssue(slug: IssueTrackSlug) {
    setActiveIssue(slug);
    setActiveMode("all");
    setActiveRole("all");
    setOnlyStarter(false);
    scrollToGallery();
  }

  function handleHeroNgoMode() {
    setActiveMode("ngo");
    setActiveIssue("all");
    setActiveRole("all");
    setOnlyStarter(false);
    scrollToGallery();
  }

  function handleClaimed(claim: TaskClaimRecord, updatedTemplate: TaskTemplateRecord) {
    setTemplates((prev) =>
      prev.map((t) => (t.id === updatedTemplate.id ? updatedTemplate : t))
    );
    setMyClaims((prev) => [claim, ...prev]);
    const enTitle = updatedTemplate.extra_metadata?.i18n?.en?.title;
    showToast({
      en: `Joined "${humanizePublicText(enTitle ?? updatedTemplate.title, true)}"! View it anytime in My Joined Actions.`,
      zh: `已送出「${humanizePublicText(updatedTemplate.title, false)}」加入申請！可隨時於「我的已加入」檢視。`,
    });
  }

  function toggleToolkitItem(idx: number) {
    setToolkitChecked((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  }

  const hasActiveFilters =
    activeMode !== "all" ||
    activeIssue !== "all" ||
    activeRole !== "all" ||
    onlyStarter ||
    searchQuery.trim().length > 0;

  return (
    <div className="bg-[#0A1929] text-[#F5F2EB] min-h-screen">
      {/* UPPER HALF: Anti-Fraud Swarm Lead Slide + 5 Issue Slides + Mosaic Wall */}
      <WaterMoonHero
        issues={issues}
        onFilterByIssue={handleHeroFilterByIssue}
        onFilterNgoMode={handleHeroNgoMode}
        onScrollToActionWall={scrollToGallery}
      />


      {/* Compact social links near hero (CMD-122/123) */}
      <div className="bg-[#0A1929] border-b border-[#C8B182]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-[#C8B182] font-medium">{isEn ? "Connect:" : "連結："}</span>
          {SOCIAL_LINKS.filter(link => !link.locales || link.locales.includes(isEn ? "en" : "zh")).map((link) => (
            <a
              key={link.url}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#F5F2EB]/80 hover:text-white underline-offset-2 hover:underline"
            >
              {link.icon && <span>{link.icon}</span>}
              <span>{isEn ? link.labelEn : link.labelZh}</span>
            </a>
          ))}
        </div>
      </div>

      {/* COMPACT RAPID ANTI-FRAUD BAR + 4 TRUST PRINCIPLES */}
      <section
        id="rapid-response"
        className="bg-[#081523] border-b border-[#C8B182]/15"
        aria-label={isEn ? "Rapid anti-fraud response tools" : "防詐快速自救與回報區"}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <Link
              href="/issues/ai-security-anti-fraud#scam-patterns"
              className="text-left p-3.5 rounded-xl bg-[#DC2626]/10 hover:bg-[#DC2626]/20 border border-[#DC2626]/40 transition flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="text-[11px] font-semibold text-red-300">
                  {isEn ? "Latest Scam Alert" : "最新詐騙警報"}
                </div>
                <div className="text-xs sm:text-sm font-bold text-[#F5F2EB] truncate mt-0.5">
                  {isEn
                    ? "Fake Charity & AI Voice-Clone Breakdown"
                    : "假冒公益勸募＋AI 變聲借錢手法拆解"}
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-red-300 shrink-0" aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={() => setToolkitOpen(true)}
              className="text-left p-3.5 rounded-xl bg-[#103A40]/55 hover:bg-[#103A40]/85 border border-[#C8B182]/40 transition flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="min-w-0">
                <div className="text-[11px] font-semibold text-[#F5E9C8]">
                  {isEn ? "3-Minute Self-Check" : "3 分鐘自我檢查"}
                </div>
                <div className="text-xs sm:text-sm font-bold text-[#F5F2EB] truncate mt-0.5">
                  {isEn
                    ? "Stop-Verify-Ask 6-Point Scam Check"
                    : "遇到怪電話怎麼辦？「停、查、問」6 題快篩"}
                </div>
              </div>
              <ShieldAlert className="w-4 h-4 text-[#F5E9C8] shrink-0" aria-hidden="true" />
            </button>

            <Link
              href="/report-scam"
              className="text-left p-3.5 rounded-xl bg-[#D97736]/15 hover:bg-[#D97736]/25 border border-[#D97736]/45 transition flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="text-[11px] font-semibold text-orange-200">
                  {isEn ? "Anonymous Report · +150 pts" : "匿名分享詐騙話術・+150 點"}
                </div>
                <div className="text-xs sm:text-sm font-bold text-[#F5F2EB] truncate mt-0.5">
                  {isEn ? "Share Suspicious Scam Script in 30s" : "30 秒匿名回報可疑詐騙（自動藏個資）"}
                </div>
              </div>
              <Send className="w-4 h-4 text-orange-200 shrink-0" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs text-[#F5F2EB]/75 pt-1">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#C8B182] shrink-0" aria-hidden="true" />
              <span>
                <strong className="text-[#F5F2EB]">{isEn ? "Auto Privacy Mask" : "自動隱藏個資"}</strong>
                {isEn ? " · Safe sharing" : "・電話帳號自動打碼"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#C8B182] shrink-0" aria-hidden="true" />
              <span>
                <strong className="text-[#F5F2EB]">{isEn ? "Start in 10 Mins" : "10 分鐘起跳"}</strong>
                {isEn ? " · Flexible & remote" : "・免綁約隨時幫忙"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <BookOpenCheck className="w-4 h-4 text-[#C8B182] shrink-0" aria-hidden="true" />
              <span>
                <strong className="text-[#F5F2EB]">{isEn ? "Transparent Points" : "公開透明點數"}</strong>
                {isEn ? " · Every action logged" : "・每份貢獻清楚記錄"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#C8B182] shrink-0" aria-hidden="true" />
              <span>
                <strong className="text-[#F5F2EB]">{isEn ? "Pure Civic Points" : "純公益不涉金錢"}</strong>
                {isEn ? " · Zero crypto keys" : "・不碰虛擬貨幣私鑰"}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* LOWER HALF: BEGINNER-FRIENDLY ACTION GALLERY */}
      <section
        id="action-wall"
        ref={galleryRef}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <div className="text-xs font-semibold uppercase tracking-widest text-[#C8B182]">
              {isEn ? "Anti-Fraud Swarm · Action Wall" : "打詐蜂群行動牆"}
            </div>
            <h2 className="font-serif-tc text-2xl sm:text-3xl font-bold text-[#F5F2EB] mt-1">
              {isEn
                ? "No Tech Skills Needed—Pick an Anti-Fraud Action"
                : "不懂電腦也能幫忙！挑一個防詐行動馬上開始"}
            </h2>
            <p className="text-xs sm:text-sm text-[#F5F2EB]/75 mt-1.5 max-w-2xl">
              {isEn
                ? "Not sure where to start? Pick a defense squad below or tap Beginner to see easy 10-minute actions anyone can do."
                : "不知道從哪裡開始？先點下方最有共鳴的「防詐分隊」，或直接篩選「免電腦專長・新手推薦」的 10 分鐘小任務，一起把詐騙擋在門外。"}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full md:w-auto">
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-[#C8B182]/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  isEn ? "Search actions, skills, topics..." : "搜尋想幫忙的任務或主題..."
                }
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#0F2438] border border-[#C8B182]/30 text-sm text-[#F5F2EB] placeholder-[#F5F2EB]/45 focus:outline-none focus:border-[#F5E9C8] transition"
              />
            </div>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#103A40]/80 hover:bg-[#19535B] border border-[#C8B182]/45 text-[#F5E9C8] text-xs font-semibold transition cursor-pointer shrink-0"
            >
              <ClipboardCheck className="w-4 h-4 text-[#C8B182]" />
              <span>
                {isEn ? `My Actions (${myClaims.length})` : `我的已加入 (${myClaims.length})`}
              </span>
            </button>
          </div>
        </div>

        {/* Filter Layer 0: 6 Swarm Squads + Beginner Quick Filter */}
        {swarmRoles.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pb-4 border-b border-[#C8B182]/15">
            <button
              type="button"
              onClick={() => setOnlyStarter((prev) => !prev)}
              aria-pressed={onlyStarter}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                onlyStarter
                  ? "bg-emerald-600 border-emerald-400 text-white shadow-sm"
                  : "bg-emerald-950/50 border-emerald-500/40 text-emerald-200 hover:border-emerald-300"
              }`}
            >
              {isEn ? "★ Beginner · No IT Needed" : "★ 免電腦專長・新手推薦"}
            </button>
            <button
              type="button"
              onClick={() => setActiveRole("all")}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                activeRole === "all"
                  ? "bg-[#C8B182] border-[#C8B182] text-[#0A1929]"
                  : "bg-[#0F2438] border-[#C8B182]/25 text-[#F5F2EB]/80 hover:border-[#C8B182]/60"
              }`}
            >
              {isEn ? "All Squads" : "全部分隊"}
            </button>
            {swarmRoles.map((role) => {
              const selected = activeRole === role.code;
              return (
                <button
                  key={role.code}
                  type="button"
                  onClick={() => setActiveRole(role.code)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                    selected
                      ? "bg-[#C8B182] border-[#C8B182] text-[#0A1929]"
                      : "bg-[#0F2438] border-[#C8B182]/25 text-[#F5F2EB]/85 hover:border-[#C8B182]/60"
                  }`}
                >
                  {isEn ? role.label_en : role.label_zh}
                </button>
              );
            })}
          </div>
        )}

        {/* Filter Layer 1: Participation Mode Tabs */}
        <div
          className="flex flex-wrap items-center gap-2 py-4 border-b border-[#C8B182]/15"
          role="tablist"
          aria-label={isEn ? "Filter by action type" : "任務類型篩選"}
        >
          {MODE_TABS.map((tab) => {
            const isSelected = activeMode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveMode(tab.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold border transition cursor-pointer ${
                  isSelected
                    ? "bg-[#D97736] border-[#D97736] text-white shadow-sm"
                    : "bg-[#0F2438] border-[#C8B182]/25 text-[#F5F2EB]/80 hover:border-[#C8B182]/60 hover:text-[#F5E9C8]"
                }`}
              >
                {isEn ? tab.labelEn : tab.label}
              </button>
            );
          })}
        </div>

        {/* Filter Layer 2: Five Issue Pills + Count */}
        <div className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div
            className="flex flex-wrap items-center gap-2"
            aria-label={isEn ? "Filter by social issue" : "五大社會議題篩選"}
          >
            <button
              type="button"
              onClick={() => setActiveIssue("all")}
              className={`px-3 py-1 rounded-full text-xs font-medium border transition cursor-pointer ${
                activeIssue === "all"
                  ? "bg-[#C8B182]/25 border-[#C8B182] text-[#F5E9C8]"
                  : "bg-[#0F2438]/70 border-[#C8B182]/20 text-[#F5F2EB]/70 hover:border-[#C8B182]/50"
              }`}
            >
              {isEn ? "All Topics" : "全部主題"}
            </button>
            {issues.map((issue) => {
              const isSelected = activeIssue === issue.slug;
              const lbl = humanizePublicText(
                isEn && issue.i18n?.en ? issue.i18n.en.short_label : issue.short_label,
                isEn
              );
              return (
                <button
                  key={issue.slug}
                  type="button"
                  onClick={() => setActiveIssue(issue.slug)}
                  className={`px-3 py-1 rounded-full text-xs font-medium border transition cursor-pointer ${
                    isSelected
                      ? "bg-[#C8B182]/25 border-[#C8B182] text-[#F5E9C8]"
                      : "bg-[#0F2438]/70 border-[#C8B182]/20 text-[#F5F2EB]/70 hover:border-[#C8B182]/50"
                  }`}
                >
                  {lbl}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 text-xs text-[#F5F2EB]/75">
            <span>
              {isEn ? (
                <>
                  Showing <strong className="text-[#F5E9C8]">{filteredTemplates.length}</strong>{" "}
                  open actions
                </>
              ) : (
                <>
                  顯示 <strong className="text-[#F5E9C8]">{filteredTemplates.length}</strong>{" "}
                  個可加入任務
                </>
              )}
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setActiveMode("all");
                  setActiveIssue("all");
                  setActiveRole("all");
                  setOnlyStarter(false);
                  setSearchQuery("");
                }}
                className="text-[#C8B182] hover:text-[#F5E9C8] underline underline-offset-2 cursor-pointer"
              >
                {isEn ? "Reset" : "清除篩選"}
              </button>
            )}
          </div>
        </div>

        {/* 3-Column Action Card Wall */}
        {filteredTemplates.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredTemplates.map((tpl) => {
              const en = tpl.extra_metadata?.i18n?.en;
              const title = humanizePublicText(isEn && en ? en.title : tpl.title, isEn);
              const summary = humanizePublicText(isEn && en ? en.summary : tpl.summary, isEn);
              const timeLabel = humanizePublicText(isEn && en ? en.time_label : tpl.effort.time_label, isEn);
              const rewardLabel = humanizePublicText(isEn && en ? en.reward_label : tpl.incentive.reward_label, isEn);
              const skills = (isEn && en?.skills_required ? en.skills_required : tpl.skills_required).map((s) =>
                humanizePublicText(s, isEn)
              );
              const modeLabel = isEn
                ? MODE_LABELS[tpl.participation_mode].en
                : MODE_LABELS[tpl.participation_mode].zh;
              const remaining = Math.max(0, tpl.capacity.slots_total - tpl.capacity.slots_claimed);
              const pct = Math.min(
                100,
                Math.round((tpl.capacity.slots_claimed / Math.max(1, tpl.capacity.slots_total)) * 100)
              );
              const alreadyClaimed = claimedTemplateIds.has(tpl.id);
              const isStarter = tpl.effort.difficulty === "starter";

              return (
                <article
                  key={tpl.id}
                  className="rounded-2xl bg-[#0F2438] border border-[#C8B182]/25 hover:border-[#C8B182]/60 overflow-hidden flex flex-col justify-between transition shadow-md"
                >
                  <div>
                    {/* Full-bleed Theme Cover + Glass Badges */}
                    <div className="relative aspect-[16/9] bg-[#0A1929] overflow-hidden border-b border-[#C8B182]/20">
                      <img
                        src={tpl.cover_image_url}
                        alt={title}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                      <div
                        className={`absolute inset-0 bg-gradient-to-t ${
                          MODE_COVER_TINT[tpl.participation_mode]
                        }`}
                      />
                      <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 text-[11px]">
                        <div className="flex flex-wrap items-center gap-1">
                          <span
                            className={`px-2.5 py-0.5 rounded-full backdrop-blur-sm border font-semibold ${
                              MODE_BADGE_STYLE[tpl.participation_mode]
                            }`}
                          >
                            {modeLabel}
                          </span>
                          {tpl.extra_metadata?.swarm_role && (
                            <span className="px-2 py-0.5 rounded-full bg-[#0A1929]/85 backdrop-blur-sm border border-[#C8B182]/45 text-[#F5E9C8] font-semibold">
                              {getFriendlyRoleLabel(tpl.extra_metadata.swarm_role, isEn, swarmRoleMap)}
                            </span>
                          )}
                        </div>
                        <span className="tabular-nums-strict px-2.5 py-0.5 rounded-full bg-[#103A40]/90 backdrop-blur-sm border border-[#F5E9C8]/40 text-[#F5E9C8] font-bold shrink-0">
                          {rewardLabel}
                        </span>
                      </div>
                      {isStarter && (
                        <div className="absolute bottom-2 left-2.5">
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-700/90 backdrop-blur-sm border border-emerald-300/45 text-[10px] font-bold text-white">
                            {isEn ? "Beginner · No IT Needed" : "免電腦專長・新手推薦"}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="p-5 space-y-3">
                      <h3 className="font-serif-tc text-base font-bold text-[#F5F2EB] leading-snug line-clamp-2">
                        {title}
                      </h3>
                      <p className="text-xs text-[#F5F2EB]/75 leading-relaxed line-clamp-2">
                        {summary}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {skills.map((s) => (
                          <span
                            key={s}
                            className="px-2 py-0.5 rounded-md bg-[#103A40]/60 border border-[#C8B182]/20 text-[11px] text-[#F5E9C8]/90"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Capacity Progress & Direct Claim CTA */}
                  <div className="px-5 pb-5 pt-3 border-t border-[#C8B182]/15 space-y-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] text-[#F5F2EB]/70">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-[#C8B182]" />
                          {timeLabel}
                        </span>
                        <span className="tabular-nums-strict text-emerald-300 font-medium">
                          {isEn
                            ? `${remaining} / ${tpl.capacity.slots_total} open`
                            : `開放名額 ${remaining} / ${tpl.capacity.slots_total}`}
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[#0A1929] overflow-hidden border border-[#C8B182]/15">
                        <div
                          className="h-full bg-gradient-to-r from-[#C8B182] to-[#F5E9C8] transition-all"
                          style={{ width: `${Math.max(6, pct)}%` }}
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setModalTemplate(tpl)}
                      className={`w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer ${
                        alreadyClaimed
                          ? "bg-[#103A40] border border-[#F5E9C8]/50 text-[#F5E9C8]"
                          : "bg-[#D97736] hover:bg-[#BF6425] text-white shadow-sm"
                      }`}
                    >
                      {alreadyClaimed
                        ? isEn
                          ? "✓ Joined — View Details"
                          : "✓ 已加入・檢視細節"
                        : isEn
                          ? "Count Me In"
                          : "我要幫忙"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-14 px-4 rounded-2xl border border-dashed border-[#C8B182]/30 bg-[#0F2438]/40">
            <Compass className="w-10 h-10 text-[#C8B182]/70 mx-auto mb-3" />
            <p className="text-base font-semibold text-[#F5F2EB]">
              {isEn ? "No matching actions found" : "找不到符合目前條件的任務"}
            </p>
            <p className="text-xs text-[#F5F2EB]/65 mt-1">
              {isEn
                ? "Try switching squads, turning off the filter, or clearing your search."
                : "請試著切換其他防詐分隊或清除關鍵字。"}
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveMode("all");
                setActiveIssue("all");
                setActiveRole("all");
                setOnlyStarter(false);
                setSearchQuery("");
              }}
              className="mt-4 px-4 py-2 rounded-lg bg-[#C8B182]/20 hover:bg-[#C8B182]/30 border border-[#C8B182]/45 text-[#F5E9C8] text-xs font-semibold transition cursor-pointer"
            >
              {isEn ? "Show All Actions" : "顯示全部任務"}
            </button>
          </div>
        )}
      </section>

      {/* DUAL-TRACK CONVERGENCE, FORUM & CIVIC POINTS */}
      <section
        id="dual-track"
        className="bg-gradient-to-b from-[#0A1929] via-[#0C2532] to-[#0A1929] border-t border-[#C8B182]/20 py-14"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6">
              <div className="rounded-2xl overflow-hidden border border-[#C8B182]/35 shadow-2xl bg-[#0A1929]">
                <img
                  src="/images/watermoon/convergence.jpg"
                  alt={
                    isEn
                      ? "Water-Moon convergence illustration of volunteers and nonprofits collaborating"
                      : "水月道場・希望之園：熱心民眾與公益團體沿金色水紋匯聚協作意象圖"
                  }
                  className="w-full h-auto block object-cover"
                />
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#F5F2EB]/70 px-1">
                <span>
                  {isEn
                    ? "Transparent Public Civic Points"
                    : "公開透明公益點數紀錄"}
                </span>
                <span className="px-2.5 py-0.5 rounded bg-[#0F2438] border border-[#C8B182]/30 text-[#C8B182] text-[11px]">
                  {isEn ? "Pure Civic Points · Non-Financial" : "純公益點數紀錄・不涉金錢交易"}
                </span>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-5">
              <div>
                <div className="text-xs font-semibold uppercase tracking-widest text-[#C8B182]">
                  {isEn ? "Citizens × Nonprofits Together" : "個人力量 × 團體攜手"}
                </div>
                <h2 className="font-serif-tc text-2xl sm:text-3xl font-bold text-[#F5F2EB] mt-1">
                  {isEn
                    ? "Individual Sparks & Nonprofit Teams, Side by Side"
                    : "個人微光與團體力量，一起守護更多家庭"}
                </h2>
                <p className="text-sm text-[#F5F2EB]/75 mt-2 leading-relaxed">
                  {isEn
                    ? "Whether you have 10 spare minutes as an individual or run a local community center, you can join free with your existing Google or Microsoft account—no IT skills required."
                    : "不論您只是想利用 10 分鐘出一份力的熱心民眾，或是守護社區的公益團體，只要用現有的 Google 或 Microsoft 帳號免費登入，就能一起把詐騙擋在門外。"}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-[#0F2438]/85 border border-[#C8B182]/25 flex flex-col justify-between">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5E9C8] mb-2">
                      <span className="w-2.5 h-2.5 rounded-full border border-[#C8B182] bg-[#19535B]" />
                      {isEn ? "Everyday Volunteers" : "熱心民眾加入"}
                    </div>
                    <ul className="space-y-1.5 text-xs text-[#F5F2EB]/80">
                      <li>{isEn ? "• Start with 10-minute beginner actions" : "• 從 10 分鐘新手小任務輕鬆開始"}</li>
                      <li>{isEn ? "• Earn Civic Points & Trust Score" : "• 累積公益點數與不可轉讓榮譽積分"}</li>
                      <li>{isEn ? "• Join friendly weekly online chats" : "• 自由參加每週線上防詐小隊"}</li>
                    </ul>
                  </div>
                  <button
                    type="button"
                    onClick={() => openIntakeModal("individual_join")}
                    className="mt-4 w-full py-2 rounded-lg bg-[#D97736] hover:bg-[#BF6425] text-white text-xs font-semibold transition cursor-pointer"
                  >
                    {isEn ? "Join as a Volunteer" : "填寫義工加入資料"}
                  </button>
                </div>

                <div className="p-4 rounded-xl bg-[#103A40]/50 border border-[#C8B182]/40 flex flex-col justify-between">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5E9C8] mb-2">
                      <span className="w-2.5 h-2.5 rounded-[3px] border border-[#C8B182] bg-[#C8B182]/30" />
                      {isEn ? "Nonprofits & Community Hubs" : "公益團體／社區據點"}
                    </div>
                    <ul className="space-y-1.5 text-xs text-[#F5F2EB]/80">
                      <li>{isEn ? "• Share frontline scam needs safely" : "• 提出第一線遇過的詐騙難題"}</li>
                      <li>{isEn ? "• Request free email-spoofing checkups" : "• 免費申請防冒名詐騙信與隱私健檢"}</li>
                      <li>{isEn ? "• Get free printable large-print kits" : "• 免費使用大字版社區防詐折頁"}</li>
                    </ul>
                  </div>
                  <button
                    type="button"
                    onClick={() => openIntakeModal("ngo_onboarding")}
                    className="mt-4 w-full py-2 rounded-lg bg-[#C8B182]/20 hover:bg-[#C8B182]/30 border border-[#C8B182]/60 text-[#F5E9C8] text-xs font-semibold transition cursor-pointer"
                  >
                    {isEn ? "Partner as a Nonprofit" : "申請公益團體免費支援"}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5 pt-1">
                <Link
                  href="/forum"
                  className="p-3 rounded-xl bg-[#0A1929]/80 border border-[#C8B182]/20 hover:border-[#C8B182]/55 transition"
                >
                  <div className="text-[10px] font-mono text-[#C8B182] flex items-center gap-1">
                    <MessageSquare className="w-3 h-3" /> 01 FORUM
                  </div>
                  <div className="text-xs font-semibold text-[#F5F2EB] mt-0.5">
                    {isEn ? "Community Forum" : "反詐交流廣場"}
                  </div>
                </Link>
                <Link
                  href="/points"
                  className="p-3 rounded-xl bg-[#0A1929]/80 border border-[#C8B182]/20 hover:border-[#C8B182]/55 transition"
                >
                  <div className="text-[10px] font-mono text-[#C8B182]">02 POINTS</div>
                  <div className="text-xs font-semibold text-[#F5F2EB] mt-0.5">
                    {isEn ? "Public Points Log" : "公開透明公益點數"}
                  </div>
                </Link>
                <a
                  href="https://wonderland.expert/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 rounded-xl bg-[#0A1929]/80 border border-[#C8B182]/20 hover:border-[#C8B182]/55 transition"
                >
                  <div className="text-[10px] font-mono text-[#C8B182]">03 PARTNER</div>
                  <div className="text-xs font-semibold text-[#F5F2EB] mt-0.5">
                    {isEn ? "wonderland.expert ↗" : "技術支持夥伴 ↗"}
                  </div>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <DualFlywheelEcosystem variant="dark" />

      {/* Dynamic Quick-Claim Modal */}
      <DynamicClaimModal
        template={modalTemplate}
        onClose={() => setModalTemplate(null)}
        onClaimed={handleClaimed}
        roleMap={swarmRoleMap}
      />

      {/* My Joined Actions Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={isEn ? "My joined actions" : "我的已加入任務"}
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-[#0F2438] border border-[#C8B182]/45 shadow-2xl overflow-hidden max-h-[85vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-[#0A1929] border-b border-[#C8B182]/20 flex items-center justify-between">
              <div>
                <div className="text-[11px] text-[#C8B182] font-semibold uppercase tracking-wider">
                  {isEn ? "My Joined Actions" : "我的反詐行動"}
                </div>
                <h3 className="font-serif-tc text-lg font-bold text-[#F5F2EB]">
                  {isEn ? "My Joined Actions" : "我的已加入任務"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-1.5 rounded-lg text-[#F5F2EB]/60 hover:text-white cursor-pointer"
                aria-label={isEn ? "Close" : "關閉"}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-3 text-xs sm:text-sm">
              {myClaims.length === 0 ? (
                <div className="text-center py-8 text-[#F5F2EB]/65">
                  {isEn
                    ? "You haven't joined any actions yet. Pick any card below to begin."
                    : "目前尚未加入任何任務，點選首頁任一張卡片就能馬上開始幫忙。"}
                </div>
              ) : (
                myClaims.map((claim) => {
                  const tpl = templates.find((t) => t.id === claim.template_id);
                  const tplTitle = humanizePublicText(
                    isEn && tpl?.extra_metadata?.i18n?.en
                      ? tpl.extra_metadata.i18n.en.title
                      : tpl?.title ?? claim.template_id,
                    isEn
                  );
                  return (
                    <div
                      key={claim.claim_id}
                      className="p-3.5 rounded-xl bg-[#0A1929]/80 border border-[#C8B182]/25 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-emerald-300">
                          {claim.status === "approved"
                            ? isEn ? "Approved" : "已通過"
                            : claim.status === "submitted"
                              ? isEn ? "Submitted · Under Review" : "已送出・審核中"
                              : claim.status === "under_review"
                                ? isEn ? "Under Review" : "審核中"
                                : claim.status === "revision_requested"
                                  ? isEn ? "Needs Update" : "待補充修改"
                                  : claim.status === "cancelled"
                                    ? isEn ? "Cancelled" : "已取消"
                                    : isEn ? "Joined" : "已報名"}{" "}
                          · {claim.claim_id}
                        </span>
                        <span className="text-[11px] text-[#C8B182]">
                          {claim.actor_display_name}
                        </span>
                      </div>
                      <div className="font-semibold text-[#F5F2EB]">{tplTitle}</div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="px-5 py-3.5 bg-[#0A1929] border-t border-[#C8B182]/20 flex items-center justify-between text-xs">
              <Link href="/points" className="text-[#F5E9C8] hover:underline">
                {isEn
                  ? `Civic Points: ${initialPayload.wallet.pointsBalance.toLocaleString()} pts →`
                  : `公益點數：${initialPayload.wallet.pointsBalance.toLocaleString()} 點 →`}
              </Link>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="px-4 py-1.5 rounded-lg bg-[#C8B182]/20 hover:bg-[#C8B182]/30 border border-[#C8B182]/50 text-[#F5E9C8] font-semibold cursor-pointer"
              >
                {isEn ? "Close" : "關閉"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3-Minute Interactive Anti-Fraud Toolkit Modal */}
      {toolkitOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={isEn ? "3-Minute Anti-Fraud Self-Check" : "3 分鐘防詐自我檢查"}
          onClick={() => setToolkitOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-[#0F2438] border border-[#C8B182]/50 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-[#0A1929] border-b border-[#C8B182]/25 flex items-center justify-between">
              <div>
                <div className="text-[11px] text-[#C8B182] font-semibold uppercase tracking-wider">
                  {isEn ? "Quick Self-Check" : "3 分鐘快速自救"}
                </div>
                <h3 className="font-serif-tc text-lg font-bold text-[#F5F2EB]">
                  {isEn
                    ? "3-Minute Stop-Verify-Ask Self-Check"
                    : "3 分鐘「停、查、問」防詐自測"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setToolkitOpen(false)}
                className="p-1.5 rounded-lg text-[#F5F2EB]/60 hover:text-white cursor-pointer"
                aria-label={isEn ? "Close" : "關閉"}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-3 text-xs sm:text-sm">
              <p className="text-[#F5F2EB]/75 text-xs">
                {isEn
                  ? "Check any warning signs you encountered to receive immediate guidance:"
                  : "勾選您剛才遇到的狀況，馬上判斷是否可能是詐騙："}
              </p>
              <div className="space-y-2">
                {TOOLKIT_QUESTIONS.map((q, idx) => {
                  const checked = toolkitChecked.includes(idx);
                  return (
                    <label
                      key={idx}
                      className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition ${
                        checked
                          ? "bg-[#DC2626]/15 border-[#DC2626]/55 text-[#F5F2EB]"
                          : "bg-[#0A1929]/70 border-[#C8B182]/20 text-[#F5F2EB]/85"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleToolkitItem(idx)}
                        className="mt-0.5 accent-amber-500 w-4 h-4 shrink-0"
                      />
                      <span className="text-xs leading-relaxed">{isEn ? q.en : q.zh}</span>
                    </label>
                  );
                })}
              </div>
              <div className="p-3.5 rounded-xl bg-[#103A40]/60 border border-[#C8B182]/35 text-xs leading-relaxed">
                {isEn ? (
                  <>
                    Checked{" "}
                    <strong className="text-[#F5E9C8]">{toolkitChecked.length} / 6</strong> warning
                    signals.{" "}
                    {toolkitChecked.length >= 2
                      ? "High scam probability! Stop immediately, hang up, and call back via a trusted phone number or dial your local anti-fraud hotline."
                      : "Stay cautious: always verify urgent money requests via a second independent channel."}
                  </>
                ) : (
                  <>
                    目前勾選{" "}
                    <strong className="text-[#F5E9C8]">{toolkitChecked.length} / 6</strong>{" "}
                    項風險訊號。
                    {toolkitChecked.length >= 2
                      ? "高度疑似 AI 詐騙！請立即停止轉帳與點擊連結，改撥原留聯絡電話或 165 反詐騙專線查證。"
                      : "建議保持警覺，凡涉及急難轉帳務必以第二管道回撥核實。"}
                  </>
                )}
              </div>
            </div>

            <div className="px-5 py-3.5 bg-[#0A1929] border-t border-[#C8B182]/20 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setToolkitOpen(false);
                  setOnlyStarter(true);
                  scrollToGallery();
                }}
                className="text-xs text-[#F5E9C8] hover:underline font-semibold cursor-pointer"
              >
                {isEn ? "Want to help warn others? Pick a 10-min action →" : "想幫別人躲過詐騙？挑 1 個 10 分鐘任務 →"}
              </button>
              <button
                type="button"
                onClick={() => setToolkitOpen(false)}
                className="px-4 py-2 rounded-lg bg-[#C8B182]/20 hover:bg-[#C8B182]/30 border border-[#C8B182]/50 text-[#F5E9C8] text-xs font-semibold cursor-pointer"
              >
                {isEn ? "Done" : "完成檢核"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 max-w-sm rounded-xl bg-[#103A40] border border-[#C8B182]/60 text-[#F5F2EB] px-4 py-3 shadow-2xl flex items-start gap-2.5 text-xs sm:text-sm"
        >
          <CheckCircle2 className="w-4 h-4 text-[#F5E9C8] shrink-0 mt-0.5" />
          <span>{isEn ? toast.en : toast.zh}</span>
        </div>
      )}
    </div>
  );
}
