import type { Metadata } from "next";
import { notFound } from "next/navigation";
import heroIssuesData from "@/config/hero-issues.json";
import { IssueDetailClient } from "@/components/issues/IssuesViews";
import type { HeroIssueItem } from "@/types/issue";

const ISSUES = heroIssuesData as HeroIssueItem[];

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const issue = ISSUES.find((item) => item.slug === slug);
  if (!issue) return {};
  return {
    title: `${issue.title} | ${issue.titleEn}`,
    description: issue.summary,
    openGraph: {
      title: `${issue.title} | ${issue.titleEn}`,
      description: issue.summary,
      images: [{ url: "/images/watermoon/ai_fraud.jpg", width: 1200, height: 630, alt: issue.title }],
    },
  };
}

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
