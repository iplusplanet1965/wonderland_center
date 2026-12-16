import type { Metadata } from "next";
import { AiSecurityHubClient } from "@/components/issues/IssuesViews";

export const metadata: Metadata = {
  title: "AI Security & Anti-Fraud Hub | AI 資訊安全與 AI 詐騙專題",
  description:
    "Featured issue hub: dual-audience defense toolkits for citizens and NGOs, deepfake checklist, and threat-intel discussions.",
};

export default function AiSecurityAntiFraudPage() {
  return <AiSecurityHubClient />;
}
