"use client";

import { Building2, Coins, ShieldCheck, Users } from "lucide-react";
import { IMPACT_METRICS, type ImpactMetric } from "@/config/homeData";
import { useLocale } from "@/components/i18n/LocaleProvider";

const METRIC_ICONS: Record<ImpactMetric["id"], typeof Building2> = {
  partners: Building2,
  volunteers: Users,
  "scams-analyzed": ShieldCheck,
  "points-circulated": Coins,
};

const TONE_BADGE: Record<ImpactMetric["tone"], string> = {
  navy: "bg-[var(--color-trust-navy-soft)] text-[var(--color-trust-navy)]",
  teal: "bg-[var(--color-eco-teal-soft)] text-[var(--color-eco-teal-deep)]",
  crimson: "bg-[var(--color-alert-crimson-soft)] text-[var(--color-alert-crimson)]",
  coral: "bg-[var(--color-action-coral-soft)] text-[var(--color-action-coral)]",
};

export function ImpactMetricsStrip() {
  const { isEn } = useLocale();

  return (
    <section
      aria-label={isEn ? "Alliance key impact metrics" : "聯盟影響力關鍵指標"}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-4 relative z-10"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {IMPACT_METRICS.map((metric) => {
          const Icon = METRIC_ICONS[metric.id] ?? ShieldCheck;
          return (
            <div
              key={metric.id}
              className="ngo-card p-5 flex items-start gap-4 hover:border-[var(--color-border-strong)] transition-colors"
            >
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${TONE_BADGE[metric.tone]}`}
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div className="flex items-baseline gap-1.5 flex-wrap">
                  <span className="tabular-nums-strict text-xl font-extrabold text-[var(--color-trust-navy)]">
                    {isEn ? metric.valueEn : metric.value}
                  </span>
                  <span className="text-xs font-bold text-[var(--color-ink-muted)]">
                    {isEn ? metric.unitEn : metric.unit}
                  </span>
                </div>
                <div className="text-sm font-bold text-[var(--color-ink-primary)] mt-0.5">
                  {isEn ? metric.labelEn : metric.label}
                </div>
                <p className="text-xs text-[var(--color-ink-muted)] mt-1 leading-snug">
                  {isEn ? metric.sublabelEn : metric.sublabel}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
