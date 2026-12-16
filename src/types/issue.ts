export interface IssueCta {
  label: string;
  labelEn: string;
  href: string;
  variant: "primary" | "secondary";
}

export interface HeroIssueItem {
  id: string;
  slug: string;
  badge: string;
  badgeEn: string;
  shortTabLabel: string;
  shortTabLabelEn: string;
  title: string;
  titleEn: string;
  subtitle: string;
  subtitleEn: string;
  summary: string;
  summaryEn: string;
  riskLevel: "CRITICAL" | "HIGH" | "MEDIUM";
  accentTone: "crimson" | "navy" | "teal" | "coral";
  stats: {
    activeTasks: number;
    verifiedReports: number;
    workingGroups: number;
  };
  highlights: string[];
  highlightsEn: string[];
  primaryCta: IssueCta;
  secondaryCta: IssueCta;
  href: string;
}
