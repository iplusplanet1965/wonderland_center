import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import heroIssuesData from "@/config/hero-issues.json";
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

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <Link
        href="/issues"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-trust-navy)] hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>返回所有社會議題</span>
      </Link>

      <div className="ngo-card p-6 sm:p-8 space-y-5">
        <span className="inline-flex rounded-full bg-[var(--color-trust-navy-soft)] text-[var(--color-trust-navy)] px-3 py-1 text-xs font-bold">
          {issue.badge}
        </span>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-[var(--color-trust-navy)]">
          {issue.title}
        </h1>
        <p className="text-base sm:text-lg text-[var(--color-ink-secondary)]">{issue.subtitle}</p>
        <p className="text-sm sm:text-base text-[var(--color-ink-secondary)] leading-relaxed">
          {issue.summary}
        </p>

        <div className="pt-4 border-t border-[var(--color-border-subtle)] space-y-2.5">
          <h2 className="text-base font-bold text-[var(--color-trust-navy)]">本議題核心行動重點</h2>
          <ul className="space-y-2">
            {issue.highlights.map((h) => (
              <li key={h} className="flex items-start gap-2 text-sm text-[var(--color-ink-primary)]">
                <CheckCircle2 className="w-4 h-4 text-[var(--color-eco-teal)] shrink-0 mt-1" />
                <span>{h}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
