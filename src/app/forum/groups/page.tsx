import type { Metadata } from "next";
import { WorkingGroupsClient } from "@/components/forum/ForumWorkspace";
import { FEATURED_WORKING_GROUPS } from "@/config/homeData";
import type { WorkingGroupSummary } from "@/types/forum";

export const metadata: Metadata = {
  title: "Working Groups | 專題工作小組",
  description:
    "Join standing working groups in AI fraud intelligence, NGO digital privacy clinics, senior education, and legal compliance.",
};

const ALL_WORKING_GROUPS: WorkingGroupSummary[] = [
  ...FEATURED_WORKING_GROUPS,
  {
    id: "wg-legal-compliance",
    name: "法律法遵與個資合規工作小組",
    nameEn: "Legal Compliance & Data Governance Group",
    focusArea: "政策倡議與法遵",
    focusAreaEn: "Policy & Legal Compliance",
    description: "彙整詐騙通報證據保全指引、個資法去識別合規建議與跨國點數治理法制研究。",
    descriptionEn:
      "Publishes fraud evidence preservation guides, privacy-law redaction checklists, and cross-border civic points governance briefs.",
    memberCount: 38,
    openTasks: 4,
    issueSlug: "digital-privacy-data-sovereignty",
    cadence: "每月第二週四 20:00 線上會議",
    cadenceEn: "2nd Thursday Monthly 20:00 Sync",
    status: "RECRUITING",
  },
];

export default function WorkingGroupsPage() {
  return <WorkingGroupsClient groups={ALL_WORKING_GROUPS} />;
}
