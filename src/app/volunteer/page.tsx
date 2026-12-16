import type { Metadata } from "next";
import { VolunteerHub, VolunteerPageHeader } from "@/components/volunteer/VolunteerHub";

export const metadata: Metadata = {
  title: "Volunteer Task Wall | 義工招募與任務篩選牆",
  description:
    "Filter civic and anti-fraud missions by remote/onsite mode, duration, and expertise, and track impact in your Volunteer Passport.",
};

export default function VolunteerPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      <VolunteerPageHeader />
      <VolunteerHub />
    </div>
  );
}
