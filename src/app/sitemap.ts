import type { MetadataRoute } from "next";
import heroIssuesData from "@/config/hero-issues.json";
import type { HeroIssueItem } from "@/types/issue";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://wonderland.ngo";
  const issues = heroIssuesData as HeroIssueItem[];
  const now = new Date();

  const staticRoutes = [
    "",
    "/issues",
    "/issues/ai-security-anti-fraud",
    "/forum",
    "/forum/groups",
    "/volunteer",
    "/points",
    "/report-scam",
    "/privacy",
    "/terms",
  ];

  const issueRoutes = issues
    .filter((i) => i.slug !== "ai-security-anti-fraud")
    .map((i) => `/issues/${i.slug}`);

  return [...staticRoutes, ...issueRoutes].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: now,
    changeFrequency: route === "" ? "daily" : "weekly",
    priority: route === "" || route === "/issues/ai-security-anti-fraud" ? 1.0 : 0.8,
  }));
}
