import type { Metadata } from "next";
import { StaticParticipationIntro } from "@/components/StaticParticipationIntro";

export const metadata: Metadata = {
  title: "Anti-Fraud Volunteer Introduction | 打詐蜂群義工介紹",
  description: "Introduction to the wonderland.ngo anti-fraud volunteer service. Online registration is not yet open.",
};

export default function VolunteerPage() {
  return <StaticParticipationIntro kind="volunteer" />;
}
