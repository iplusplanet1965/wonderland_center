"use client";

import Link from "next/link";
import { AlertOctagon, ArrowRight, ClipboardCheck, Send } from "lucide-react";
import { AI_FRAUD_QUICK_STATION, type QuickStationCard } from "@/config/homeData";
import { useLocale } from "@/components/i18n/LocaleProvider";

const CARD_STYLE: Record<
  QuickStationCard["severity"],
  {
    topBorder: string;
    pill: string;
    cta: string;
    icon: typeof AlertOctagon;
  }
> = {
  alert: {
    topBorder: "border-t-4 border-t-[var(--color-alert-crimson)]",
    pill: "bg-[var(--color-alert-crimson-soft)] text-[var(--color-alert-crimson)]",
    cta: "text-[var(--color-alert-crimson)] hover:underline",
    icon: AlertOctagon,
  },
  guide: {
    topBorder: "border-t-4 border-t-[var(--color-trust-navy)]",
    pill: "bg-[var(--color-trust-navy-soft)] text-[var(--color-trust-navy)]",
    cta: "text-[var(--color-trust-navy)] hover:underline",
    icon: ClipboardCheck,
  },
  action: {
    topBorder: "border-t-4 border-t-[var(--color-action-coral)]",
    pill: "bg-[var(--color-action-coral-soft)] text-[var(--color-action-coral)]",
    cta: "text-[var(--color-action-coral)] hover:underline",
    icon: Send,
  },
};

export function AiFraudQuickStation() {
  const { isEn } = useLocale();

  return (
    <section
      aria-labelledby="fraud-quick-station-heading"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-alert-crimson)]">
            AI Fraud Rapid Response Station
          </span>
          <h2
            id="fraud-quick-station-heading"
            className="text-2xl sm:text-3xl font-extrabold text-[var(--color-trust-navy)] mt-1"
          >
            {isEn ? "AI Anti-Fraud Triage & Rapid Reporting" : "AI 防詐快篩與緊急通報站"}
          </h2>
        </div>
        <Link
          href="/issues/ai-security-anti-fraud"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--color-trust-navy)] hover:text-[var(--color-action-coral)] transition-colors"
        >
          <span>
            {isEn ? "Explore Full AI Security Hub" : "前往 AI 資安與防詐完整專題"}
          </span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {AI_FRAUD_QUICK_STATION.map((card) => {
          const style = CARD_STYLE[card.severity];
          const Icon = style.icon;
          return (
            <article
              key={card.id}
              className={`ngo-card ${style.topBorder} p-6 flex flex-col justify-between gap-5`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${style.pill}`}
                  >
                    <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                    {isEn ? card.tagEn : card.tag}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-[var(--color-ink-primary)] leading-snug">
                  {isEn ? card.titleEn : card.title}
                </h3>
                <p className="text-sm text-[var(--color-ink-secondary)] leading-relaxed">
                  {isEn ? card.descriptionEn : card.description}
                </p>
              </div>

              <div className="pt-4 border-t border-[var(--color-border-subtle)] space-y-2.5">
                <div className="text-xs font-medium text-[var(--color-ink-muted)]">
                  {isEn ? card.metaEn : card.meta}
                </div>
                <Link
                  href={card.href}
                  className={`inline-flex items-center gap-1.5 text-sm font-bold ${style.cta}`}
                >
                  <span>{isEn ? card.ctaLabelEn : card.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
