import type { Metadata } from "next";
import { VolunteerHub, VolunteerPageHeader } from "@/components/volunteer/VolunteerHub";
import { getHomepagePayload } from "@/lib/templates/templateService";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Anti-Fraud Swarm & Volunteer Hub | 打詐蜂群義工招募中心",
  description:
    "Join the Anti-Fraud Swarm with zero IT skills required. Pick a 5–10 minute starter task, sign in with Google or Microsoft, share your progress, and track your civic points in your Volunteer Passport.",
};

export default async function VolunteerPage() {
  const payload = await getHomepagePayload();
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      <VolunteerPageHeader storage={payload.storage} />
      <VolunteerHub initialPayload={payload} />
    </div>
  );
}
