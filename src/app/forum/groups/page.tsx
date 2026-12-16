import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { WorkingGroupCard } from "@/components/forum/WorkingGroupCard";
import { FEATURED_WORKING_GROUPS } from "@/config/homeData";
import type { WorkingGroupSummary } from "@/types/forum";

export const metadata: Metadata = {
  title: "專題工作小組",
  description: "加入 AI 詐騙情資拆解、NGO 數位隱私義診、高齡防詐教案與法律法遵工作小組。",
};

const ALL_WORKING_GROUPS: WorkingGroupSummary[] = [
  ...FEATURED_WORKING_GROUPS,
  {
    id: "wg-legal-compliance",
    name: "法律法遵與個資合規工作小組",
    focusArea: "政策倡議與法遵",
    description: "彙整詐騙通報證據保全指引、個資法去識別合規建議與跨國點數治理法制研究。",
    memberCount: 38,
    openTasks: 4,
    issueSlug: "digital-privacy-data-sovereignty",
    cadence: "每月第二週四 20:00 線上會議",
    status: "RECRUITING",
  },
];

export default function WorkingGroupsPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <div className="space-y-2 border-b border-[var(--color-border-subtle)] pb-5">
        <Link
          href="/forum"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-trust-navy)] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>返回聯盟論壇</span>
        </Link>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--color-trust-navy)]">
          專題工作小組（Working Groups）
        </h1>
        <p className="text-sm text-[var(--color-ink-secondary)] max-w-3xl">
          工作小組為本聯盟常設協作單位，每組定期產出開源防詐情資、隱私健檢工具與社區教案，成員貢獻皆記入雙邊點數與不可轉讓聲譽值。
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {ALL_WORKING_GROUPS.map((group) => (
          <WorkingGroupCard key={group.id} group={group} />
        ))}
      </div>
    </div>
  );
}
