import type { Metadata } from "next";
import { VolunteerHub } from "@/components/volunteer/VolunteerHub";

export const metadata: Metadata = {
  title: "義工招募與任務篩選牆",
  description:
    "依線上遠端／實體、30 分鐘微任務／專案制與 AI 資安、法律、寫作、設計、翻譯專長即時篩選公益任務。",
};

export default function VolunteerPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      <div className="border-b border-[var(--color-border-subtle)] pb-5 space-y-1.5">
        <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-action-coral)]">
          Volunteer Task Wall & Passport
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--color-trust-navy)]">
          義工招募與任務篩選牆
        </h1>
        <p className="text-sm text-[var(--color-ink-secondary)] max-w-3xl">
          從 30 分鐘遠端微任務到專題工作小組，每筆經驗證的投入皆會記錄於個人義工護照，並透過不可變複式帳本頒發 WonderPoints 與不可轉讓聲譽值。
        </p>
      </div>

      <VolunteerHub />
    </div>
  );
}
