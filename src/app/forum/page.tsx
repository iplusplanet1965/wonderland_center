import type { Metadata } from "next";
import { StaticParticipationIntro } from "@/components/StaticParticipationIntro";

export const metadata: Metadata = {
  title: "Alliance Forum Introduction | 聯盟論壇介紹",
  description: "Introduction to the wonderland.ngo anti-fraud forum. Online posting and replies are not yet open.",
};

export default function ForumPage() {
  return <StaticParticipationIntro kind="forum" />;
}
