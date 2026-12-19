"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AlertTriangle,
  Coins,
  Globe,
  LogIn,
  Search,
  Type,
  UserCheck,
  X,
} from "lucide-react";
import heroIssues from "@/config/hero-issues.json";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { useMemberPortal } from "@/components/auth/MemberPortalProvider";
import type { HeroIssueItem } from "@/types/issue";

const QUICK_ROUTES = [
  {
    label: "AI 資訊安全與 AI 詐騙專題頁",
    labelEn: "AI Security & Anti-Fraud Issue Hub",
    href: "/issues/ai-security-anti-fraud",
    category: "焦點議題",
    categoryEn: "Featured Issue",
  },
  {
    label: "去識別化 AI 詐騙快速通報",
    labelEn: "De-Identified AI Scam Report",
    href: "/report-scam",
    category: "緊急通報",
    categoryEn: "Urgent Report",
  },
  {
    label: "聯盟論壇討論廣場",
    labelEn: "Alliance Discussion Forum",
    href: "/forum",
    category: "聯盟論壇",
    categoryEn: "Forum",
  },
  {
    label: "專題工作小組（Working Groups）",
    labelEn: "Thematic Working Groups",
    href: "/forum/groups",
    category: "聯盟論壇",
    categoryEn: "Working Groups",
  },
  {
    label: "義工招募與任務篩選牆",
    labelEn: "Volunteer Task Wall & Passport",
    href: "/volunteer",
    category: "義工招募",
    categoryEn: "Volunteer",
  },
  {
    label: "雙邊共用點數中心與複式帳本",
    labelEn: "Bilateral Points Hub & Ledger",
    href: "/points",
    category: "點數生態",
    categoryEn: "Points",
  },
];

export function TopUtilityBar() {
  const { isEn, toggleLocale } = useLocale();
  const { member, openAuthModal, openProfileModal } = useMemberPortal();
  const pathname = usePathname();
  const isHomeDark = pathname === "/";
  const [seniorMode, setSeniorMode] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  function toggleSeniorMode() {
    setSeniorMode((prev) => {
      const next = !prev;
      if (typeof document !== "undefined") {
        document.documentElement.classList.toggle("senior-mode", next);
      }
      return next;
    });
  }

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setSearchOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const issues = heroIssues as HeroIssueItem[];
  const trimmed = query.trim().toLowerCase();
  const baseRoutes = QUICK_ROUTES.map((r) => ({
    label: isEn ? r.labelEn : r.label,
    href: r.href,
    category: isEn ? r.categoryEn : r.category,
  }));

  const matchedRoutes = trimmed
    ? [
        ...baseRoutes.filter(
          (r) =>
            r.label.toLowerCase().includes(trimmed) ||
            r.category.toLowerCase().includes(trimmed)
        ),
        ...issues
          .filter(
            (i) =>
              i.title.toLowerCase().includes(trimmed) ||
              i.titleEn.toLowerCase().includes(trimmed) ||
              i.shortTabLabel.toLowerCase().includes(trimmed) ||
              i.shortTabLabelEn.toLowerCase().includes(trimmed)
          )
          .map((i) => ({
            label: isEn ? i.titleEn : i.title,
            href: i.href,
            category: isEn ? i.badgeEn : i.badge,
          })),
      ]
    : baseRoutes;

  return (
    <>
      <div
        className={`text-white text-xs border-b ${
          isHomeDark
            ? "bg-[#07111C] border-[#C8B182]/20"
            : "bg-[var(--color-trust-navy-deep)] border-white/10"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[36px] py-1.5 flex items-center justify-between gap-3">
          {/* Left: Breaking Focus Ticker */}
          <Link
            href="/issues/ai-security-anti-fraud#toolkit"
            className="flex items-center gap-2 min-w-0 hover:text-teal-200 transition-colors group"
          >
            <span className="inline-flex items-center gap-1 shrink-0 rounded bg-[var(--color-alert-crimson)] px-1.5 py-0.5 text-[11px] font-semibold tracking-wide text-white">
              <AlertTriangle className="w-3 h-3" aria-hidden="true" />
              {isEn ? "ALERT" : "本期快訊"}
            </span>
            <span className="truncate font-medium text-slate-100 group-hover:underline">
              {isEn
                ? "AI Voice Cloning & Deepfake Anti-Fraud Toolkit v2.1 is live — View the 3-minute checklist"
                : "AI 語音克隆與深偽視訊防詐急救包 v2.1 已上線 — 立即查看 3 分鐘自保檢核表"}
            </span>
          </Link>

          {/* Right: Search, Senior Mode, Locale, Points Preview, Auth */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={toggleSeniorMode}
              aria-pressed={seniorMode}
              className={`hidden md:inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 border transition-colors cursor-pointer ${
                seniorMode
                  ? "bg-[#C8B182]/25 border-[#F5E9C8] text-[#F5E9C8] font-semibold"
                  : "border-[#C8B182]/35 text-[#F5E9C8]/90 hover:bg-white/10"
              }`}
              title={isEn ? "Toggle 118% large readable text" : "切換 118% 長者友善大字模式"}
            >
              <Type className="w-3 h-3" aria-hidden="true" />
              <span>{isEn ? (seniorMode ? "Large Text On" : "Large Text") : seniorMode ? "大字已開" : "長者大字"}</span>
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center gap-1.5 rounded px-2 py-1 text-slate-200 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
              aria-label={isEn ? "Open site search" : "開啟全站搜尋"}
            >
              <Search className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden md:inline">{isEn ? "Search" : "全站搜尋"}</span>
              <kbd className="hidden lg:inline-block rounded border border-white/25 bg-white/10 px-1 text-[10px] font-mono text-slate-200">
                Ctrl K
              </kbd>
            </button>

            <button
              type="button"
              data-testid="locale-toggle-btn"
              onClick={toggleLocale}
              className="inline-flex items-center gap-1 rounded px-2 py-1 text-slate-200 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
              aria-label={isEn ? "Switch language to Traditional Chinese" : "切換語系為 English"}
              title={isEn ? "Switch to Traditional Chinese" : "切換為英文版 English"}
            >
              <Globe className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="font-semibold">{isEn ? "EN" : "繁中"}</span>
            </button>

            {member && (
              <Link
                href="/points"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[var(--color-eco-teal)]/25 border border-teal-300/40 px-2.5 py-0.5 text-teal-100 hover:bg-[var(--color-eco-teal)]/40 transition-colors"
                title={isEn ? "Open Bilateral Points Hub" : "檢視雙邊共用點數中心"}
              >
                <Coins className="w-3.5 h-3.5 text-teal-300" aria-hidden="true" />
                <span className="tabular-nums-strict font-semibold">
                  {member.effective_credit} Credit
                </span>
              </Link>
            )}

            <button
              type="button"
              onClick={() => (member ? openProfileModal() : openAuthModal())}
              data-testid="oauth-member-btn"
              className="inline-flex items-center gap-1 rounded px-2 py-1 text-slate-100 hover:bg-white/10 transition-colors cursor-pointer"
              title={
                member
                  ? isEn
                    ? "Open member profile & focus issues"
                    : "開啟會員個人頁與關注議題設定"
                  : isEn
                    ? "Sign in with Google or Microsoft OAuth"
                    : "使用 Google / Microsoft OAuth 登入"
              }
            >
              {member ? (
                <>
                  <UserCheck className="w-3.5 h-3.5 text-teal-300" aria-hidden="true" />
                  <span className="hidden sm:inline max-w-[110px] truncate">
                    {member.display_name}
                  </span>
                </>
              ) : (
                <>
                  <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isEn ? "OAuth Sign In" : "OAuth 登入"}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Accessible Global Search Modal */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-start justify-center pt-16 px-4"
          role="dialog"
          aria-modal="true"
          aria-label={isEn ? "Quick site search" : "全站快速搜尋"}
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-xl rounded-xl bg-white shadow-2xl border border-[var(--color-border-subtle)] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-4 py-3 border-b border-[var(--color-border-subtle)]">
              <Search className="w-5 h-5 text-[var(--color-ink-muted)] shrink-0" />
              <input
                type="search"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  isEn
                    ? "Search issues (AI scams, privacy), forum, volunteer tasks, or points..."
                    : "搜尋議題（如 AI 詐騙、高齡防詐）、論壇、義工任務或點數..."
                }
                className="w-full text-sm text-[var(--color-ink-primary)] placeholder:text-[var(--color-ink-muted)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-1 rounded-md text-[var(--color-ink-muted)] hover:bg-slate-100 cursor-pointer"
                aria-label={isEn ? "Close search" : "關閉搜尋"}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ul className="max-h-80 overflow-y-auto divide-y divide-slate-100 p-2">
              {matchedRoutes.length > 0 ? (
                matchedRoutes.map((item) => (
                  <li key={`${item.href}-${item.label}`}>
                    <Link
                      href={item.href}
                      onClick={() => setSearchOpen(false)}
                      className="flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-[var(--color-trust-navy-soft)] transition-colors"
                    >
                      <span className="font-medium text-[var(--color-ink-primary)]">
                        {item.label}
                      </span>
                      <span className="shrink-0 text-xs font-medium text-[var(--color-trust-navy)] bg-slate-100 px-2 py-0.5 rounded-full">
                        {item.category}
                      </span>
                    </Link>
                  </li>
                ))
              ) : (
                <li className="px-3 py-6 text-center text-sm text-[var(--color-ink-muted)]">
                  {isEn
                    ? `No results found for "${query}". Try "AI Scam", "Volunteer", or "Points".`
                    : `找不到符合「${query}」的項目，建議改搜尋「AI 詐騙」、「義工」或「點數」。`}
                </li>
              )}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}
