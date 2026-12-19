"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  ChevronDown,
  ExternalLink,
  HeartHandshake,
  Menu,
  ShieldAlert,
  X,
} from "lucide-react";
import { HEADER_CTAS, MAIN_NAVIGATION, type NavItem } from "@/config/navigation";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { useMemberPortal } from "@/components/auth/MemberPortalProvider";
import { BrandLogo } from "@/components/layout/BrandLogo";

export function MainNavbar() {
  const { isEn } = useLocale();
  const { openIntakeModal } = useMemberPortal();
  const pathname = usePathname();
  const isHomeDark = pathname === "/";
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileExpandedId, setMobileExpandedId] = useState<string | null>("issues");
  const navRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenuId(null);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpenMenuId(null);
        setMobileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const activeNavItem: NavItem | undefined = MAIN_NAVIGATION.find(
    (item) => item.id === openMenuId
  );

  return (
    <header
      ref={navRef}
      className={`sticky top-0 z-40 backdrop-blur-md border-b ${
        isHomeDark
          ? "bg-[#0A1929]/95 border-[#C8B182]/25 text-[#F5F2EB]"
          : "bg-white/95 border-[var(--color-border-subtle)]"
      }`}
      onMouseLeave={() => setOpenMenuId(null)}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-2 sm:gap-4">
        {/* Brand Identity (Unified Scheme A Logo — no domain in Header) */}
        <Link href="/" className="min-w-0 shrink group">
          <BrandLogo dark={isHomeDark} />
        </Link>

        {/* Desktop 5-Item Navigation with Mega Menu */}
        <nav
          className="hidden lg:flex items-center gap-1"
          aria-label={isEn ? "Main navigation" : "主導覽選單"}
        >
          {MAIN_NAVIGATION.map((item) => {
            const isOpen = openMenuId === item.id;
            return (
              <div
                key={item.id}
                className="relative"
                onMouseEnter={() => setOpenMenuId(item.id)}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-haspopup="true"
                  onClick={() => setOpenMenuId(isOpen ? null : item.id)}
                  className={`inline-flex items-center gap-1 px-3.5 py-2 rounded-lg text-[15px] font-semibold transition-colors cursor-pointer ${
                    isHomeDark
                      ? isOpen
                        ? "bg-[#103A40] text-[#F5E9C8]"
                        : "text-[#F5F2EB]/85 hover:bg-white/10 hover:text-[#F5E9C8]"
                      : isOpen
                        ? "bg-[var(--color-trust-navy-soft)] text-[var(--color-trust-navy)]"
                        : "text-[var(--color-ink-secondary)] hover:bg-slate-100 hover:text-[var(--color-trust-navy)]"
                  }`}
                >
                  <span>{isEn ? item.labelEn : item.label}</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-150 ${
                      isOpen
                        ? isHomeDark
                          ? "rotate-180 text-[#F5E9C8]"
                          : "rotate-180 text-[var(--color-trust-navy)]"
                        : isHomeDark
                          ? "text-[#C8B182]/70"
                          : "text-slate-400"
                    }`}
                    aria-hidden="true"
                  />
                </button>
              </div>
            );
          })}
        </nav>

        {/* Desktop Dual CTAs */}
        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          <Link
            href={HEADER_CTAS.reportScam.href}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
              isHomeDark
                ? "border border-[#DC2626]/80 text-red-200 hover:bg-[#DC2626]/20"
                : "border-2 border-[var(--color-alert-crimson)] text-[var(--color-alert-crimson)] hover:bg-[var(--color-alert-crimson-soft)]"
            }`}
          >
            <ShieldAlert className="w-4 h-4" aria-hidden="true" />
            <span>{isEn ? HEADER_CTAS.reportScam.labelEn : HEADER_CTAS.reportScam.label}</span>
          </Link>
          <Link
            href={isHomeDark ? "/#action-wall" : HEADER_CTAS.joinVolunteer.href}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors ${
              isHomeDark
                ? "bg-[#D97736] hover:bg-[#BF6425]"
                : "bg-[var(--color-action-coral)] hover:bg-[var(--color-action-coral-hover)]"
            }`}
          >
            <HeartHandshake className="w-4 h-4" aria-hidden="true" />
            <span>
              {isHomeDark
                ? isEn
                  ? "Claim Templates"
                  : "認領模板"
                : isEn
                  ? HEADER_CTAS.joinVolunteer.labelEn
                  : HEADER_CTAS.joinVolunteer.label}
            </span>
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <div className="flex lg:hidden items-center gap-1.5 shrink-0">
          <Link
            href={HEADER_CTAS.reportScam.href}
            className={`inline-flex items-center gap-1 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
              isHomeDark
                ? "border border-[#DC2626]/80 text-red-200"
                : "border border-[var(--color-alert-crimson)] text-[var(--color-alert-crimson)]"
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>
              {isEn ? HEADER_CTAS.reportScam.labelShortEn : HEADER_CTAS.reportScam.labelShort}
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className={`p-2 rounded-lg border cursor-pointer ${
              isHomeDark
                ? "border-[#C8B182]/30 text-[#F5E9C8] hover:bg-white/10"
                : "border-[var(--color-border-subtle)] text-[var(--color-trust-navy)] hover:bg-slate-100"
            }`}
            aria-label={
              mobileOpen
                ? isEn
                  ? "Close navigation menu"
                  : "關閉導覽選單"
                : isEn
                  ? "Open navigation menu"
                  : "開啟導覽選單"
            }
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Desktop Mega Menu Panel */}
      {activeNavItem && (
        <div className="hidden lg:block absolute left-0 right-0 top-full bg-white border-b border-[var(--color-border-subtle)] shadow-[var(--shadow-popover)]">
          <div className="max-w-7xl mx-auto px-6 lg:px-8 py-6 grid grid-cols-12 gap-6">
            <div
              className={
                activeNavItem.featuredNote
                  ? "col-span-8 grid grid-cols-2 gap-3"
                  : "col-span-12 grid grid-cols-3 gap-3"
              }
            >
              {activeNavItem.children.map((sub) => {
                const isExternal = sub.href.startsWith("http");
                const isIntake = sub.href === "#intake-ngo";
                const badgeText = isEn ? sub.badgeEn : sub.badge;
                const content = (
                  <div className="h-full rounded-xl p-3.5 border border-transparent hover:border-[var(--color-border-subtle)] hover:bg-[var(--color-surface-canvas)] transition-colors">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[15px] text-[var(--color-trust-navy)]">
                        {isEn ? sub.labelEn : sub.label}
                      </span>
                      {badgeText && (
                        <span
                          className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                            sub.badge === "緊急" || sub.badge === "本期聚焦"
                              ? "bg-[var(--color-alert-crimson-soft)] text-[var(--color-alert-crimson)]"
                              : "bg-[var(--color-action-coral-soft)] text-[var(--color-action-coral)]"
                          }`}
                        >
                          {badgeText}
                        </span>
                      )}
                      {isExternal && (
                        <ExternalLink className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                      )}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--color-ink-muted)]">
                      {isEn ? sub.descriptionEn : sub.description}
                    </p>
                  </div>
                );

                if (isIntake) {
                  return (
                    <button
                      key={sub.href}
                      type="button"
                      onClick={() => {
                        setOpenMenuId(null);
                        openIntakeModal("ngo_onboarding");
                      }}
                      className="text-left w-full cursor-pointer"
                    >
                      {content}
                    </button>
                  );
                }

                return isExternal ? (
                  <a
                    key={sub.href}
                    href={sub.href}
                    target={sub.href.startsWith("http") ? "_blank" : undefined}
                    rel={sub.href.startsWith("http") ? "noopener noreferrer" : undefined}
                    onClick={() => setOpenMenuId(null)}
                  >
                    {content}
                  </a>
                ) : (
                  <Link key={sub.href} href={sub.href} onClick={() => setOpenMenuId(null)}>
                    {content}
                  </Link>
                );
              })}
            </div>

            {activeNavItem.featuredNote && (
              <div className="col-span-4 rounded-xl bg-[var(--color-trust-navy-soft)] p-5 flex flex-col justify-between border border-[var(--color-trust-navy)]/10">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[var(--color-trust-navy)]">
                    {isEn ? "Alliance Spotlight" : "聯盟焦點指引"}
                  </div>
                  <h3 className="mt-2 text-base font-bold text-[var(--color-trust-navy-deep)]">
                    {isEn ? activeNavItem.featuredNote.titleEn : activeNavItem.featuredNote.title}
                  </h3>
                  <p className="mt-2 text-sm text-[var(--color-ink-secondary)] leading-relaxed">
                    {isEn
                      ? activeNavItem.featuredNote.descriptionEn
                      : activeNavItem.featuredNote.description}
                  </p>
                </div>
                <Link
                  href={activeNavItem.featuredNote.href}
                  onClick={() => setOpenMenuId(null)}
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-[var(--color-trust-navy)] hover:text-[var(--color-action-coral)] transition-colors"
                >
                  <span>
                    {isEn
                      ? activeNavItem.featuredNote.ctaLabelEn
                      : activeNavItem.featuredNote.ctaLabel}
                  </span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[var(--color-border-subtle)] bg-white max-h-[calc(100vh-108px)] overflow-y-auto">
          <div className="px-4 py-4 space-y-2">
            {MAIN_NAVIGATION.map((item) => {
              const expanded = mobileExpandedId === item.id;
              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-[var(--color-border-subtle)] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setMobileExpandedId(expanded ? null : item.id)}
                    className="w-full px-4 py-3 flex items-center justify-between text-left font-semibold text-[var(--color-trust-navy)] bg-slate-50/70"
                  >
                    <span>{isEn ? item.labelEn : item.label}</span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform ${expanded ? "rotate-180" : ""}`}
                    />
                  </button>
                  {expanded && (
                    <div className="px-3 py-2 space-y-1 bg-white">
                      {item.children.map((sub) => {
                        const badgeText = isEn ? sub.badgeEn : sub.badge;
                        return (
                          <Link
                            key={sub.href}
                            href={sub.href}
                            onClick={() => setMobileOpen(false)}
                            className="block rounded-lg px-3 py-2 text-sm hover:bg-slate-50"
                          >
                            <div className="font-semibold text-[var(--color-ink-primary)] flex items-center gap-2">
                              <span>{isEn ? sub.labelEn : sub.label}</span>
                              {badgeText && (
                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[var(--color-alert-crimson-soft)] text-[var(--color-alert-crimson)]">
                                  {badgeText}
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-[var(--color-ink-muted)] mt-0.5">
                              {isEn ? sub.descriptionEn : sub.description}
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}

            <div className="pt-3 grid grid-cols-1 gap-2.5">
              <Link
                href={HEADER_CTAS.joinVolunteer.href}
                onClick={() => setMobileOpen(false)}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--color-action-coral)] px-4 py-3 text-sm font-bold text-white"
              >
                <HeartHandshake className="w-4 h-4" />
                <span>
                  {isEn ? HEADER_CTAS.joinVolunteer.labelEn : HEADER_CTAS.joinVolunteer.label}
                </span>
              </Link>
              <Link
                href={HEADER_CTAS.reportScam.href}
                onClick={() => setMobileOpen(false)}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg border-2 border-[var(--color-alert-crimson)] px-4 py-2.5 text-sm font-bold text-[var(--color-alert-crimson)]"
              >
                <ShieldAlert className="w-4 h-4" />
                <span>
                  {isEn ? HEADER_CTAS.reportScam.labelEn : HEADER_CTAS.reportScam.label}
                </span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
