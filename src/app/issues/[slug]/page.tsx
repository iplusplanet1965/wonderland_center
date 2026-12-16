import { notFound } from "next/navigation";
import heroIssuesData from "@/config/hero-issues.json";
import { IssueDetailClient } from "@/components/issues/IssuesViews";
import type { HeroIssueItem } from "@/types/issue";

const ISSUES = heroIssuesData as HeroIssueItem[];

export default async function IssueDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const issue = ISSUES.find((item) => item.slug === slug);
  if (!issue) notFound();

  return <IssueDetailClient issue={issue} />;
}
