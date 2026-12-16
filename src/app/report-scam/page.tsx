import type { Metadata } from "next";
import { ReportScamHeader, ScamReportForm } from "@/components/scam/ScamReportForm";

export const metadata: Metadata = {
  title: "Report AI Scam | 去識別化 AI 詐騙快速通報",
  description:
    "Anonymously submit AI voice-cloning, deepfake video, or phishing patterns with real-time PII detection and redaction.",
};

export default function ReportScamPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <ReportScamHeader />
      <ScamReportForm />
    </div>
  );
}
