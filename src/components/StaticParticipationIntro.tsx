"use client";

import Link from "next/link";
import { useLocale } from "@/components/i18n/LocaleProvider";

const CONTENT = {
  volunteer: {
    zh: {
      title: "認識打詐蜂群義工",
      notice: "目前先提供義工服務介紹，線上報名與任務認領尚未開放，本頁不收集個人資料。",
      body: "打詐蜂群義工協助蒐集詐騙話術、整理官方防詐資訊，讓一般民眾、長輩與公益團體更容易辨識及防範詐騙。",
      items: ["整理常見詐騙話術與防詐提醒。", "協助核對防詐資訊，並移除內容中的個人資料。", "將防詐知識整理成容易閱讀的公益宣導內容。"],
    },
    en: {
      title: "About the Anti-Fraud Volunteer Swarm",
      notice: "This page currently introduces our volunteer service. Online registration and task claims are not yet open. This page does not collect personal data.",
      body: "Anti-fraud volunteers collect scam scripts and organize official safety information to help people, seniors, and nonprofits recognize and prevent fraud.",
      items: ["Organize common scam scripts and safety reminders.", "Help review anti-fraud information and remove personal details.", "Turn safety knowledge into accessible public education materials."],
    },
  },
  forum: {
    zh: {
      title: "認識反詐交流廣場",
      notice: "目前先提供論壇介紹，線上登入、發文與留言尚未開放，本頁不收集個人資料。",
      body: "反詐交流廣場規劃讓民眾與公益團體交流防詐經驗、分享可疑話術，並共同討論公益議題。目前投票與連署功能也尚未開放。",
      items: [],
    },
    en: {
      title: "About the Anti-Fraud Discussion Forum",
      notice: "This page currently introduces the forum. Online sign-in, posting, and replies are not yet open. This page does not collect personal data.",
      body: "The forum is planned as a place for people and nonprofits to exchange safety experience, share suspicious scam patterns, and discuss public-interest issues. Voting and endorsements are also not yet open.",
      items: [],
    },
  },
  groups: {
    zh: {
      title: "認識防詐協作小組",
      notice: "目前先提供工作小組介紹，線上登入、小組報名與任務認領尚未開放，本頁不收集個人資料。",
      body: "防詐協作小組規劃涵蓋 AI 詐騙辨識、公益團體數位隱私、高齡防詐教育，以及法律與個資保護等領域。",
      items: [],
    },
    en: {
      title: "About Our Anti-Fraud Working Groups",
      notice: "This page currently introduces our working groups. Online sign-in, group registration, and task claims are not yet open. This page does not collect personal data.",
      body: "The planned working groups cover AI fraud detection, digital privacy for nonprofits, safety education for seniors, and legal and data protection.",
      items: [],
    },
  },
} as const;

export function StaticParticipationIntro({ kind }: { kind: keyof typeof CONTENT }) {
  const { isEn } = useLocale();
  const c = CONTENT[kind][isEn ? "en" : "zh"];
  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-6">
      <h1 className="text-3xl sm:text-4xl font-bold text-[var(--color-trust-navy)]">{c.title}</h1>
      <p className="rounded-xl border border-teal-200 bg-teal-50 p-4 text-slate-800 leading-relaxed">{c.notice}</p>
      <p className="text-slate-700 leading-relaxed">{c.body}</p>
      {c.items.length > 0 && (
        <ul className="list-disc pl-6 space-y-2 text-slate-700">
          {c.items.map((item) => <li key={item}>{item}</li>)}
        </ul>
      )}
      <nav className="flex flex-wrap gap-4 pt-2" aria-label={isEn ? "Related information" : "相關介紹"}>
        <Link href="/volunteer" className="underline">{isEn ? "Volunteer introduction" : "義工服務介紹"}</Link>
        <Link href="/forum" className="underline">{isEn ? "Forum introduction" : "論壇介紹"}</Link>
        <Link href="/forum/groups" className="underline">{isEn ? "Working groups" : "工作小組介紹"}</Link>
        <Link href="/issues" className="underline">{isEn ? "Anti-fraud guides" : "防詐專題"}</Link>
        <Link href="/" className="underline">{isEn ? "Home" : "首頁"}</Link>
      </nav>
    </article>
  );
}
