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
  const { member } = useMemberPortal();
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
    // 1/4 前不開放任務認領，也不從暫存恢復認領視窗。
    try {
      window.sessionStorage.removeItem(PENDING_CLAIM_TEMPLATE_KEY);
    } catch {
      // ignore storage errors
    }
  }, []);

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

      {/* 1/4 前不公開蜂群任務牆與認領入口 */}
      <section
        id="action-wall"
        ref={galleryRef}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12"
      >
        <div className="rounded-2xl border border-[#C8B182]/30 bg-[#0F2438]/70 p-6 sm:p-8 space-y-3">
          <h2 className="font-serif-tc text-2xl sm:text-3xl font-bold text-[#F5F2EB]">
            {isEn ? "About Volunteering" : "認識義工服務"}
          </h2>
          <p className="text-sm sm:text-base text-[#F5F2EB]/80 leading-relaxed">
            {isEn
              ? "This page currently introduces our volunteer service. Online registration and task claims are not yet open. This page does not collect personal data."
              : "目前先提供義工服務介紹，線上報名與任務認領尚未開放，本頁不收集個人資料。"}
          </p>
          <Link href="/volunteer" className="inline-block underline text-[#F5E9C8]">
            {isEn ? "Read the volunteer introduction" : "閱讀義工服務介紹"}
          </Link>
        </div>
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
                    ? "Whether you are an individual or run a local community center, you can learn about our anti-fraud volunteering service. Online registration is not yet open."
                    : "不論您是熱心民眾或守護社區的公益團體，都可以先了解打詐義工服務。目前線上登入與報名尚未開放。"}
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
                  <Link
                    href="/volunteer"
                    className="mt-4 w-full py-2 rounded-lg bg-[#D97736] hover:bg-[#BF6425] text-white text-xs font-semibold transition cursor-pointer text-center"
                  >
                    {isEn ? "About Volunteering" : "認識義工服務"}
                  </Link>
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
                  <Link
                    href="/forum/groups"
                    className="mt-4 w-full py-2 rounded-lg bg-[#C8B182]/20 hover:bg-[#C8B182]/30 border border-[#C8B182]/60 text-[#F5E9C8] text-xs font-semibold transition cursor-pointer text-center"
                  >
                    {isEn ? "About Nonprofit Participation" : "認識公益團體參與方式"}
                  </Link>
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

      {/* My Joined Actions Drawer */}
      {false && drawerOpen && (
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
                  window.location.href = "/volunteer";
                }}
                className="text-xs text-[#F5E9C8] hover:underline font-semibold cursor-pointer"
              >
                {isEn ? "Read the volunteer introduction →" : "閱讀義工服務介紹 →"}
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
