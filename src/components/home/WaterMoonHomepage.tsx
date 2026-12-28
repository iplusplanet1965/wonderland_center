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
import {
  DynamicClaimModal,
  PENDING_CLAIM_TEMPLATE_KEY,
} from "@/components/home/DynamicClaimModal";
import { DualFlywheelEcosystem } from "@/components/ecosystem/DualFlywheelEcosystem";
import type {
  HomepageApiPayload,
  IssueTrackSlug,
  ParticipationMode,
  TaskClaimRecord,
  TaskTemplateRecord,
} from "@/types/template";

const MODE_TABS: { id: "all" | ParticipationMode; label: string; labelEn: string }[] = [
  { id: "all", label: "全部模板", labelEn: "All Templates" },
  { id: "microtask", label: "個別義工模板", labelEn: "Volunteer Micro-Tasks" },
  { id: "ngo", label: "NGO 整團模板", labelEn: "NGO Packages" },
  { id: "forum", label: "論壇懸賞共筆", labelEn: "Forum Bounties" },
  { id: "group", label: "專題工作小組", labelEn: "Working Groups" },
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
  microtask: { zh: "個別義工模板", en: "Micro-Task" },
  ngo: { zh: "NGO 整團模板", en: "NGO Package" },
  forum: { zh: "論壇懸賞共筆", en: "Forum Bounty" },
  group: { zh: "專題工作小組", en: "Working Group" },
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
  const [searchQuery, setSearchQuery] = useState("");
  const [modalTemplate, setModalTemplate] = useState<TaskTemplateRecord | null>(null);
  const [myClaims, setMyClaims] = useState<TaskClaimRecord[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toolkitOpen, setToolkitOpen] = useState(false);
  const [toolkitChecked, setToolkitChecked] = useState<number[]>([]);
  const [toast, setToast] = useState<{ zh: string; en: string } | null>(null);

  const galleryRef = useRef<HTMLElement | null>(null);

  const issues = initialPayload.issue_tracks;
  const swarmRoleMap = useMemo(
    () => new Map((initialPayload.swarm_roles ?? []).map((r) => [r.code, r])),
    [initialPayload.swarm_roles]
  );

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
  }, [templates, activeMode, activeIssue, searchQuery]);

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
    scrollToGallery();
  }

  function handleHeroNgoMode() {
    setActiveMode("ngo");
    setActiveIssue("all");
    scrollToGallery();
  }

  function handleClaimed(claim: TaskClaimRecord, updatedTemplate: TaskTemplateRecord) {
    setTemplates((prev) =>
      prev.map((t) => (t.id === updatedTemplate.id ? updatedTemplate : t))
    );
    setMyClaims((prev) => [claim, ...prev]);
    const enTitle = updatedTemplate.extra_metadata?.i18n?.en?.title;
    showToast({
      en: `Claimed "${enTitle ?? updatedTemplate.title}"! Track it anytime in My Claims.`,
      zh: `已送出「${updatedTemplate.title}」認領申請！可隨時於「我的已認領」檢視。`,
    });
  }

  function toggleToolkitItem(idx: number) {
    setToolkitChecked((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  }

  const hasActiveFilters =
    activeMode !== "all" || activeIssue !== "all" || searchQuery.trim().length > 0;

  return (
    <div className="bg-[#0A1929] text-[#F5F2EB] min-h-screen">
      {/* UPPER HALF: 5-Slide Water-Moon Topic Carousel + Flowing Mosaic Wall */}
      <WaterMoonHero
        issues={issues}
        onFilterByIssue={handleHeroFilterByIssue}
        onFilterNgoMode={handleHeroNgoMode}
      />

      {/* COMPACT RAPID ANTI-FRAUD BAR + 4 TRUST PRINCIPLES */}
      <section
        id="rapid-response"
        className="bg-[#081523] border-b border-[#C8B182]/15"
        aria-label={isEn ? "Rapid anti-fraud response tools" : "AI 防詐快速回應區"}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <Link
              href="/issues/ai-security-anti-fraud#scam-patterns"
              className="text-left p-3.5 rounded-xl bg-[#DC2626]/10 hover:bg-[#DC2626]/20 border border-[#DC2626]/40 transition flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="text-[11px] font-semibold text-red-300">
                  {isEn ? "High-Risk Alert · Live Brief" : "高風險警報・最新手法"}
                </div>
                <div className="text-xs sm:text-sm font-bold text-[#F5F2EB] truncate mt-0.5">
                  {isEn
                    ? "Fake Charity Appeals & AI Voice-Clone Breakdown"
                    : "假冒社福勸募＋AI 語音克隆拆解"}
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
                  {isEn ? "3-Minute Self-Defense v2.1" : "3 分鐘自保工具 v2.1"}
                </div>
                <div className="text-xs sm:text-sm font-bold text-[#F5F2EB] truncate mt-0.5">
                  {isEn
                    ? "Stop-Verify-Ask 6-Point Deepfake Self-Check"
                    : "「停、查、問」6 題防詐自測清單"}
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
                  {isEn ? "Anonymous PII-Masked Intake · +150 WP" : "匿名 PII 去識別通報・+150 WP"}
                </div>
                <div className="text-xs sm:text-sm font-bold text-[#F5F2EB] truncate mt-0.5">
                  {isEn ? "Submit Suspicious AI Scam Sample in 30s" : "30 秒提交可疑 AI 詐騙樣本"}
                </div>
              </div>
              <Send className="w-4 h-4 text-orange-200 shrink-0" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs text-[#F5F2EB]/75 pt-1">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#C8B182] shrink-0" aria-hidden="true" />
              <span>
                <strong className="text-[#F5F2EB]">{isEn ? "Auto PII Masking" : "PII 自動遮罩"}</strong>
                {isEn ? " · Safe intel" : "・匿名安全情資"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#C8B182] shrink-0" aria-hidden="true" />
              <span>
                <strong className="text-[#F5F2EB]">{isEn ? "30-Min Start" : "30 分鐘起跳"}</strong>
                {isEn ? " · Remote-first" : "・免綁約即時認領"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <BookOpenCheck className="w-4 h-4 text-[#C8B182] shrink-0" aria-hidden="true" />
              <span>
                <strong className="text-[#F5F2EB]">{isEn ? "D1 Double-Entry" : "D1 複式帳本"}</strong>
                {isEn ? " · Auditable WP" : "・WP 與聲譽透明記帳"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#C8B182] shrink-0" aria-hidden="true" />
              <span>
                <strong className="text-[#F5F2EB]">{isEn ? "Off-Chain Isolated" : "純鏈下隔離"}</strong>
                {isEn ? " · Zero private keys" : "・絕不經手區塊鏈私鑰"}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* LOWER HALF: MICROWORKERS-STYLE CLAIMABLE TEMPLATE GALLERY */}
      <section
        id="action-wall"
        ref={galleryRef}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <div className="text-xs font-semibold uppercase tracking-widest text-[#C8B182]">
              Ready-to-Claim Volunteer &amp; NGO Templates
            </div>
            <h2 className="font-serif-tc text-2xl sm:text-3xl font-bold text-[#F5F2EB] mt-1">
              {isEn
                ? "Pick a Civic Template & Apply Immediately"
                : "直接挑選任務模板・加入並立即認領"}
            </h2>
            <p className="text-xs sm:text-sm text-[#F5F2EB]/75 mt-1.5 max-w-2xl">
              {isEn
                ? "We welcome mission-aligned volunteers and NGOs—applications open. Pick a structured template matching your expertise and submit a quick claim without starting from scratch."
                : "我們歡迎理念相同的義工與公益團體加入，接受申請中。挑一張符合專長的標準化模板，無須從零開始即可投入協作。"}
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
                  isEn ? "Search templates, skills, issues..." : "搜尋模板名稱、專長或議題..."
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
                {isEn ? `My Claims (${myClaims.length})` : `我的已認領 (${myClaims.length})`}
              </span>
            </button>
          </div>
        </div>

        {/* Filter Layer 1: Participation Mode Tabs */}
        <div
          className="flex flex-wrap items-center gap-2 pb-4 border-b border-[#C8B182]/15"
          role="tablist"
          aria-label={isEn ? "Filter by template mode" : "模板類型篩選"}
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
              {isEn ? "All Issues" : "全部議題"}
            </button>
            {issues.map((issue) => {
              const isSelected = activeIssue === issue.slug;
              const lbl = isEn && issue.i18n?.en ? issue.i18n.en.short_label : issue.short_label;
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
                  open templates
                </>
              ) : (
                <>
                  顯示 <strong className="text-[#F5E9C8]">{filteredTemplates.length}</strong>{" "}
                  組可認領模板
                </>
              )}
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setActiveMode("all");
                  setActiveIssue("all");
                  setSearchQuery("");
                }}
                className="text-[#C8B182] hover:text-[#F5E9C8] underline underline-offset-2 cursor-pointer"
              >
                {isEn ? "Reset" : "清除篩選"}
              </button>
            )}
          </div>
        </div>

        {/* 3-Column Claimable Template Wall */}
        {filteredTemplates.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredTemplates.map((tpl) => {
              const en = tpl.extra_metadata?.i18n?.en;
              const title = isEn && en ? en.title : tpl.title;
              const summary = isEn && en ? en.summary : tpl.summary;
              const timeLabel = isEn && en ? en.time_label : tpl.effort.time_label;
              const rewardLabel = isEn && en ? en.reward_label : tpl.incentive.reward_label;
              const skills = isEn && en?.skills_required ? en.skills_required : tpl.skills_required;
              const modeLabel = isEn
                ? MODE_LABELS[tpl.participation_mode].en
                : MODE_LABELS[tpl.participation_mode].zh;
              const remaining = Math.max(0, tpl.capacity.slots_total - tpl.capacity.slots_claimed);
              const pct = Math.min(
                100,
                Math.round((tpl.capacity.slots_claimed / Math.max(1, tpl.capacity.slots_total)) * 100)
              );
              const alreadyClaimed = claimedTemplateIds.has(tpl.id);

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
                              {(() => {
                                const rm = swarmRoleMap.get(tpl.extra_metadata.swarm_role);
                                if (!rm) return tpl.extra_metadata.swarm_role;
                                return isEn ? rm.label_en : rm.label_zh;
                              })()}
                            </span>
                          )}
                        </div>
                        <span className="tabular-nums-strict px-2.5 py-0.5 rounded-full bg-[#103A40]/90 backdrop-blur-sm border border-[#F5E9C8]/40 text-[#F5E9C8] font-bold shrink-0">
                          {rewardLabel}
                        </span>
                      </div>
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
                          ? "✓ Claimed — Apply Again / View"
                          : "✓ 已送出認領・檢視細節"
                        : isEn
                          ? "Claim Template"
                          : "直接認領"}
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
              {isEn ? "No matching templates found" : "找不到符合目前篩選條件的任務模板"}
            </p>
            <p className="text-xs text-[#F5F2EB]/65 mt-1">
              {isEn
                ? "Try switching issue pills or clearing your search keyword."
                : "請試著切換其他議題標籤或清除關鍵字。"}
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveMode("all");
                setActiveIssue("all");
                setSearchQuery("");
              }}
              className="mt-4 px-4 py-2 rounded-lg bg-[#C8B182]/20 hover:bg-[#C8B182]/30 border border-[#C8B182]/45 text-[#F5E9C8] text-xs font-semibold transition cursor-pointer"
            >
              {isEn ? "Show All Templates" : "顯示全部任務模板"}
            </button>
          </div>
        )}
      </section>

      {/* DUAL-TRACK CONVERGENCE, FORUM & SOCIAL COMMUNITY ONBOARDING + WONDERPOINTS */}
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
                      ? "Water-Moon convergence illustration of volunteers and NGOs collaborating"
                      : "水月道場・希望之園：個別義工與 NGO 社團沿金色水紋匯聚協作意象圖"
                  }
                  className="w-full h-auto block object-cover"
                />
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#F5F2EB]/70 px-1">
                <span>
                  {isEn
                    ? "Bilateral Double-Entry Ledger · WonderPoints"
                    : "雙邊共用複式帳本（Bilateral Points Ledger · WonderPoints）"}
                </span>
                <span className="px-2.5 py-0.5 rounded bg-[#0F2438] border border-[#C8B182]/30 text-[#C8B182] font-mono text-[11px]">
                  TAIUS_BRIDGE: LOCKED (Phase 2+)
                </span>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-5">
              <div>
                <div className="text-xs font-semibold uppercase tracking-widest text-[#C8B182]">
                  Individual × NGO Convergence &amp; Community Forum
                </div>
                <h2 className="font-serif-tc text-2xl sm:text-3xl font-bold text-[#F5F2EB] mt-1">
                  {isEn
                    ? "Individual Sparks & NGO Coalitions on One Open Ledger"
                    : "個人微光與團體力量，在同一個帳本累積"}
                </h2>
                <p className="text-sm text-[#F5F2EB]/75 mt-2 leading-relaxed">
                  {isEn
                    ? "We welcome mission-aligned volunteers and NGOs—applications open. Official communities are also rolling out on Facebook, Instagram, YouTube, and X (x.com), allowing members to apply for verified Alliance Forum accounts as they join."
                    : "我們歡迎理念相同的個人義工與公益團體加入，接受申請中。聯盟亦將於 Facebook、Instagram、YouTube 與 X（x.com）陸續推出公開社群，加入社群時即可同步申請論壇帳號，經審核通過後參與三欄式論壇共筆與工作小組。"}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-[#0F2438]/85 border border-[#C8B182]/25 flex flex-col justify-between">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5E9C8] mb-2">
                      <span className="w-2.5 h-2.5 rounded-full border border-[#C8B182] bg-[#19535B]" />
                      {isEn ? "Individual Volunteers" : "個別義工加入"}
                    </div>
                    <ul className="space-y-1.5 text-xs text-[#F5F2EB]/80">
                      <li>{isEn ? "• Claim 30-minute remote templates" : "• 30 分鐘遠端模板自由認領"}</li>
                      <li>{isEn ? "• Earn WP & non-transferable REP" : "• 累積 WP 點數與不可轉讓聲譽值"}</li>
                      <li>{isEn ? "• Join weekly thematic working groups" : "• 加入每週線上專題工作小組"}</li>
                    </ul>
                  </div>
                  <button
                    type="button"
                    onClick={() => openIntakeModal("individual_join")}
                    className="mt-4 w-full py-2 rounded-lg bg-[#D97736] hover:bg-[#BF6425] text-white text-xs font-semibold transition cursor-pointer"
                  >
                    {isEn ? "Onboard as Volunteer" : "填寫義工加入設定"}
                  </button>
                </div>

                <div className="p-4 rounded-xl bg-[#103A40]/50 border border-[#C8B182]/40 flex flex-col justify-between">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5E9C8] mb-2">
                      <span className="w-2.5 h-2.5 rounded-[3px] border border-[#C8B182] bg-[#C8B182]/30" />
                      {isEn ? "NGO Partner Onboarding" : "NGO 社團整團進駐"}
                    </div>
                    <ul className="space-y-1.5 text-xs text-[#F5F2EB]/80">
                      <li>{isEn ? "• Co-create frontline micro-task templates" : "• 提出前線痛點建立微任務模板"}</li>
                      <li>{isEn ? "• Request free DMARC & privacy clinics" : "• 免費申請防釣魚與案主隱私義診"}</li>
                      <li>{isEn ? "• Share CC BY-SA 4.0 community kits" : "• 共編 CC BY-SA 4.0 開放社區教案"}</li>
                    </ul>
                  </div>
                  <button
                    type="button"
                    onClick={() => openIntakeModal("ngo_onboarding")}
                    className="mt-4 w-full py-2 rounded-lg bg-[#C8B182]/20 hover:bg-[#C8B182]/30 border border-[#C8B182]/60 text-[#F5E9C8] text-xs font-semibold transition cursor-pointer"
                  >
                    {isEn ? "Apply as NGO Partner" : "申請 NGO 整團進駐"}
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
                    {isEn ? "3-Col Forum & Social" : "三欄論壇與社群導流"}
                  </div>
                </Link>
                <Link
                  href="/points"
                  className="p-3 rounded-xl bg-[#0A1929]/80 border border-[#C8B182]/20 hover:border-[#C8B182]/55 transition"
                >
                  <div className="text-[10px] font-mono text-[#C8B182]">02 VERIFY &amp; EARN</div>
                  <div className="text-xs font-semibold text-[#F5F2EB] mt-0.5">
                    {isEn ? "Double-Entry Ledger" : "複式帳本累積 WP"}
                  </div>
                </Link>
                <a
                  href="https://wonderland.expert/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 rounded-xl bg-[#0A1929]/80 border border-[#C8B182]/20 hover:border-[#C8B182]/55 transition"
                >
                  <div className="text-[10px] font-mono text-[#C8B182]">03 DUAL-TRACK</div>
                  <div className="text-xs font-semibold text-[#F5F2EB] mt-0.5">
                    {isEn ? "wonderland.expert ↗" : "科技夥伴生態 ↗"}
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
      />

      {/* My Claimed Templates Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={isEn ? "My claimed templates" : "我的已認領任務模板"}
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-[#0F2438] border border-[#C8B182]/45 shadow-2xl overflow-hidden max-h-[85vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-[#0A1929] border-b border-[#C8B182]/20 flex items-center justify-between">
              <div>
                <div className="text-[11px] text-[#C8B182] font-semibold uppercase tracking-wider">
                  My Claimed Templates
                </div>
                <h3 className="font-serif-tc text-lg font-bold text-[#F5F2EB]">
                  {isEn ? "My Claimed Templates" : "我的已認領任務模板"}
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
                    ? "You haven't claimed any templates in this session yet. Pick any card below to begin."
                    : "目前尚未認領任務模板，點擊首頁任一張模板卡即可快速申請加入。"}
                </div>
              ) : (
                myClaims.map((claim) => {
                  const tpl = templates.find((t) => t.id === claim.template_id);
                  const tplTitle =
                    isEn && tpl?.extra_metadata?.i18n?.en
                      ? tpl.extra_metadata.i18n.en.title
                      : tpl?.title ?? claim.template_id;
                  return (
                    <div
                      key={claim.claim_id}
                      className="p-3.5 rounded-xl bg-[#0A1929]/80 border border-[#C8B182]/25 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-mono text-emerald-300">
                          {claim.status.toUpperCase()} · {claim.claim_id}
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
                  ? `Points Ledger: ${initialPayload.wallet.pointsBalance.toLocaleString()} WP →`
                  : `點數帳本：${initialPayload.wallet.pointsBalance.toLocaleString()} WP →`}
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
          aria-label={isEn ? "3-Minute AI Anti-Fraud Self-Check" : "3 分鐘 AI 防詐自測清單"}
          onClick={() => setToolkitOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-[#0F2438] border border-[#C8B182]/50 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-[#0A1929] border-b border-[#C8B182]/25 flex items-center justify-between">
              <div>
                <div className="text-[11px] text-[#C8B182] font-semibold uppercase tracking-wider">
                  Anti-Fraud Toolkit v2.1
                </div>
                <h3 className="font-serif-tc text-lg font-bold text-[#F5F2EB]">
                  {isEn
                    ? "3-Minute Stop-Verify-Ask Self-Check"
                    : "3 分鐘「停、查、問」AI 防詐自測清單"}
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
                  : "勾選您剛才遭遇的情境，系統將即時給出處置建議："}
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

            <div className="px-5 py-3.5 bg-[#0A1929] border-t border-[#C8B182]/20 flex items-center justify-between gap-2">
              <Link
                href="/issues/ai-security-anti-fraud"
                className="text-xs text-[#C8B182] hover:text-[#F5E9C8] underline"
              >
                {isEn ? "Full Dual-Audience Playbook →" : "前往完整雙受眾防詐專題 →"}
              </Link>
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
