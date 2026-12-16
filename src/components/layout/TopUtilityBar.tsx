"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Coins,
  Globe,
  LogIn,
  Search,
  UserCheck,
  X,
} from "lucide-react";
import heroIssues from "@/config/hero-issues.json";
import type { HeroIssueItem } from "@/types/issue";

const QUICK_ROUTES = [
  { label: "AI 資訊安全與 AI 詐騙專題頁", href: "/issues/ai-security-anti-fraud", category: "焦點議題" },
  { label: "去識別化 AI 詐騙快速通報", href: "/report-scam", category: "緊急通報" },
  { label: "聯盟論壇討論廣場", href: "/forum", category: "聯盟論壇" },
  { label: "專題工作小組（Working Groups）", href: "/forum/groups", category: "聯盟論壇" },
  { label: "義工招募與任務篩選牆", href: "/volunteer", category: "義工招募" },
  { label: "雙邊共用點數中心與複式帳本", href: "/points", category: "點數生態" },
];

export function TopUtilityBar() {
  const [locale, setLocale] = useState<"zh-TW" | "en">("zh-TW");
  const [signedIn, setSignedIn] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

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
  const matchedRoutes = trimmed
    ? [
        ...QUICK_ROUTES.filter(
          (r) =>
            r.label.toLowerCase().includes(trimmed) ||
            r.category.toLowerCase().includes(trimmed)
        ),
        ...issues
          .filter(
            (i) =>
              i.title.toLowerCase().includes(trimmed) ||
              i.titleEn.toLowerCase().includes(trimmed) ||
              i.shortTabLabel.toLowerCase().includes(trimmed)
          )
          .map((i) => ({
            label: i.title,
            href: i.href,
            category: i.badge,
          })),
      ]
    : QUICK_ROUTES;

  return (
    <>
      <div className="bg-[var(--color-trust-navy-deep)] text-white text-xs border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[36px] py-1.5 flex items-center justify-between gap-3">
          {/* Left: Breaking Focus Ticker */}
          <Link
            href="/issues/ai-security-anti-fraud#toolkit"
            className="flex items-center gap-2 min-w-0 hover:text-teal-200 transition-colors group"
          >
            <span className="inline-flex items-center gap-1 shrink-0 rounded bg-[var(--color-alert-crimson)] px-1.5 py-0.5 text-[11px] font-semibold tracking-wide text-white">
              <AlertTriangle className="w-3 h-3" aria-hidden="true" />
              {locale === "zh-TW" ? "本期快訊" : "ALERT"}
            </span>
            <span className="truncate font-medium text-slate-100 group-hover:underline">
              {locale === "zh-TW"
                ? "AI 語音克隆與深偽視訊防詐急救包 v2.1 已上線 — 立即查看 3 分鐘自保檢核表"
                : "AI Voice Cloning & Deepfake Anti-Fraud Toolkit v2.1 is live — View 3-min checklist"}
            </span>
          </Link>

          {/* Right: Search, Locale, Points Preview, Auth */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center gap-1.5 rounded px-2 py-1 text-slate-200 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
              aria-label="開啟全站搜尋"
            >
              <Search className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden md:inline">
                {locale === "zh-TW" ? "全站搜尋" : "Search"}
              </span>
              <kbd className="hidden lg:inline-block rounded border border-white/25 bg-white/10 px-1 text-[10px] font-mono text-slate-200">
                Ctrl K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => setLocale((prev) => (prev === "zh-TW" ? "en" : "zh-TW"))}
              className="inline-flex items-center gap-1 rounded px-2 py-1 text-slate-200 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
              aria-label="切換語系"
              title="切換繁體中文 / English"
            >
              <Globe className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="font-medium">{locale === "zh-TW" ? "繁中" : "EN"}</span>
            </button>

            {signedIn && (
              <Link
                href="/points"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[var(--color-eco-teal)]/25 border border-teal-300/40 px-2.5 py-0.5 text-teal-100 hover:bg-[var(--color-eco-teal)]/40 transition-colors"
                title="檢視雙邊共用點數中心"
              >
                <Coins className="w-3.5 h-3.5 text-teal-300" aria-hidden="true" />
                <span className="tabular-nums-strict font-semibold">1,250 WP</span>
              </Link>
            )}

            <button
              type="button"
              onClick={() => setSignedIn((prev) => !prev)}
              className="inline-flex items-center gap-1 rounded px-2 py-1 text-slate-100 hover:bg-white/10 transition-colors cursor-pointer"
              title={signedIn ? "切換為訪客檢視" : "示範登入義工帳號"}
            >
              {signedIn ? (
                <>
                  <UserCheck className="w-3.5 h-3.5 text-teal-300" aria-hidden="true" />
                  <span className="hidden sm:inline">義工帳戶</span>
                </>
              ) : (
                <>
                  <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{locale === "zh-TW" ? "登入／註冊" : "Sign in"}</span>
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
          aria-label="全站快速搜尋"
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
                placeholder="搜尋議題（如 AI 詐騙、高齡防詐）、論壇、義工任務或點數..."
                className="w-full text-sm text-[var(--color-ink-primary)] placeholder:text-[var(--color-ink-muted)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-1 rounded-md text-[var(--color-ink-muted)] hover:bg-slate-100 cursor-pointer"
                aria-label="關閉搜尋"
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
                  找不到符合「{query}」的項目，建議改搜尋「AI 詐騙」、「義工」或「點數」。
                </li>
              )}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}
