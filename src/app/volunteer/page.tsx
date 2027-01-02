import type { Metadata } from "next";
import { StaticParticipationIntro } from "@/components/StaticParticipationIntro";

export const metadata: Metadata = {
  title: "Anti-Fraud Volunteer Introduction | 義工服務介紹",
  description: "Introduction to the wonderland.ngo anti-fraud volunteer service. Online registration is not yet open.",
};

export default function VolunteerPage() {
  return <StaticParticipationIntro kind="volunteer" />;
}
