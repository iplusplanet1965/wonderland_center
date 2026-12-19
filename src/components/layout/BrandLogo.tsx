"use client";

import { useLocale } from "@/components/i18n/LocaleProvider";

interface BrandLogoProps {
  /** Use dark surface styling (Water-Moon homepage / Footer) vs light Header */
  dark?: boolean;
  /** Compact size for mobile or footer */
  compact?: boolean;
}

/**
 * Unified Scheme A Brand Logo shared across Header & Footer:
 * - Deep Navy rounded square (#0D3B56) + Jade corner (#0F9D8A) + bold white HH
 * - ZH-TW: 水月道場・希望之園 / 以幻修真・以界為度・以人為本
 * - EN:    Haven of Hope / Grounded in Truth · People First
 * - Never includes domain name in Header (domain lives in Footer copyright).
 */
export function BrandLogo({ dark = false, compact = false }: BrandLogoProps) {
  const { isEn } = useLocale();

  return (
    <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 h-[44px]">
      <svg
        viewBox="0 0 40 40"
        className={`${compact ? "w-9 h-9" : "w-10 h-10"} shrink-0 drop-shadow-xs`}
        aria-hidden="true"
      >
        <rect x="0" y="0" width="40" height="40" rx="10" fill="#0D3B56" />
        <path d="M26 40H30C35.5228 40 40 35.5228 40 30V26H32C28.6863 26 26 28.6863 26 32V40Z" fill="#0F9D8A" />
        <text
          x="20"
          y="25.5"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="15"
          fontWeight="800"
          fontFamily="Inter, Noto Sans TC, sans-serif"
          letterSpacing="-0.5"
        >
          HH
        </text>
      </svg>

      <div className="leading-tight min-w-0 flex flex-col justify-center">
        <div
          className={`text-[15px] sm:text-[17px] font-extrabold tracking-tight whitespace-nowrap truncate ${
            dark ? "text-[#F5F2EB]" : "text-[#0D3B56]"
          }`}
        >
          {isEn ? "Haven of Hope" : "水月道場・希望之園"}
        </div>
        <div
          className={`text-[11px] sm:text-[11.5px] font-normal tracking-wider whitespace-nowrap truncate ${
            dark ? "text-[#C8B182]" : "text-[#475569]"
          }`}
        >
          {isEn ? "Grounded in Truth · People First" : "以幻修真・以界為度・以人為本"}
        </div>
      </div>
    </div>
  );
}
