"use client";

import Link from "next/link";
import { ArrowLeft, FileText, Lock, Mail, ShieldCheck } from "lucide-react";
import { useLocale } from "@/components/i18n/LocaleProvider";

export interface LegalSection {
  headingZh: string;
  headingEn: string;
  paragraphsZh: string[];
  paragraphsEn: string[];
  bulletsZh?: string[];
  bulletsEn?: string[];
}

export function LegalDocumentView({
  kind,
  updatedDate,
  titleZh,
  titleEn,
  subtitleZh,
  subtitleEn,
  sections,
}: {
  kind: "privacy" | "terms";
  updatedDate: string;
  titleZh: string;
  titleEn: string;
  subtitleZh: string;
  subtitleEn: string;
  sections: LegalSection[];
}) {
  const { isEn } = useLocale();
  const Icon = kind === "privacy" ? Lock : FileText;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <div className="space-y-4 border-b border-[var(--color-border-subtle)] pb-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-trust-navy)] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{isEn ? "Back to Home" : "返回首頁"}</span>
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-eco-teal-soft)] px-3 py-1 text-[11px] font-bold text-[var(--color-eco-teal-deep)]">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>
              {isEn ? `Last Updated: ${updatedDate}` : `最後更新：${updatedDate}`}
            </span>
          </span>
        </div>

        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-[var(--color-trust-navy-soft)] p-2.5 text-[var(--color-trust-navy)] shrink-0 mt-0.5">
            <Icon className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--color-trust-navy)]">
              {isEn ? titleEn : titleZh}
            </h1>
            <p className="text-sm text-[var(--color-ink-secondary)] leading-relaxed">
              {isEn ? subtitleEn : subtitleZh}
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        {sections.map((section, idx) => (
          <section
            key={section.headingEn}
            className="ngo-card p-5 sm:p-6 space-y-3"
          >
            <h2 className="text-base sm:text-lg font-extrabold text-[var(--color-trust-navy)]">
              {idx + 1}. {isEn ? section.headingEn : section.headingZh}
            </h2>
            {(isEn ? section.paragraphsEn : section.paragraphsZh).map((para) => (
              <p
                key={para.slice(0, 32)}
                className="text-sm text-[var(--color-ink-secondary)] leading-relaxed"
              >
                {para}
              </p>
            ))}
            {(isEn ? section.bulletsEn : section.bulletsZh) && (
              <ul className="list-disc pl-5 space-y-1.5 text-sm text-[var(--color-ink-secondary)] leading-relaxed">
                {(isEn ? section.bulletsEn : section.bulletsZh)!.map((item) => (
                  <li key={item.slice(0, 32)}>{item}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      <div className="rounded-xl bg-[var(--color-trust-navy-soft)] border border-[var(--color-trust-navy)]/15 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-extrabold text-[var(--color-trust-navy)]">
            {isEn ? "Contact & Data Rights" : "聯絡窗口與資料權利申請"}
          </div>
          <p className="text-xs text-[var(--color-ink-secondary)] leading-relaxed">
            {isEn
              ? "For account removal, data export, or policy questions, contact our Secretariat:"
              : "若需刪除帳號、匯出個人資料或洽詢政策細節，請來信秘書處："}
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-lg bg-white border border-[var(--color-border-subtle)] px-3.5 py-2 text-sm font-bold text-[var(--color-trust-navy)] select-all shrink-0">
          <Mail className="w-4 h-4 text-[var(--color-eco-teal-deep)] shrink-0" />
          <span>service.contact@wonderland.ngo</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-[var(--color-trust-navy)] pt-2">
        <Link href="/privacy" className="hover:underline">
          {isEn ? "Privacy Policy" : "隱私權政策"}
        </Link>
        <span className="text-slate-300">·</span>
        <Link href="/terms" className="hover:underline">
          {isEn ? "Terms of Service" : "服務條款"}
        </Link>
        <span className="text-slate-300">·</span>
        <Link href="/report-scam" className="hover:underline">
          {isEn ? "De-Identified Scam Report" : "去識別化詐騙通報"}
        </Link>
      </div>
    </div>
  );
}
