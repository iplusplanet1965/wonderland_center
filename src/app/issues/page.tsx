import type { Metadata } from "next";
import heroIssuesData from "@/config/hero-issues.json";
import { IssuesOverviewClient } from "@/components/issues/IssuesViews";
import type { HeroIssueItem } from "@/types/issue";

export const metadata: Metadata = {
  title: "Social Issues | 社會議題總覽",
  description: "Explore all five civil society advocacy tracks of Haven of Hope NGO Alliance.",
};

export default function IssuesOverviewPage() {
  return <IssuesOverviewClient issues={heroIssuesData as HeroIssueItem[]} />;
}
