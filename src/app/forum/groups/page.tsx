import type { Metadata } from "next";
import { StaticParticipationIntro } from "@/components/StaticParticipationIntro";

export const metadata: Metadata = {
  title: "Working Groups Introduction | 專題工作小組介紹",
  description: "Introduction to the wonderland.ngo anti-fraud working groups. Online registration is not yet open.",
};

export default function WorkingGroupsPage() {
  return <StaticParticipationIntro kind="groups" />;
}
