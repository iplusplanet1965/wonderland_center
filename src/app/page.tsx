import { HeroIssueCarousel } from "@/components/home/HeroIssueCarousel";
import { ImpactMetricsStrip } from "@/components/home/ImpactMetricsStrip";
import { AiFraudQuickStation } from "@/components/home/AiFraudQuickStation";
import { ForumGroupsPreview } from "@/components/home/ForumGroupsPreview";
import { VolunteerPreviewWall } from "@/components/home/VolunteerPreviewWall";
import { PointsBridgeBanner } from "@/components/home/PointsBridgeBanner";

export default function HomePage() {
  return (
    <>
      <HeroIssueCarousel />
      <ImpactMetricsStrip />
      <AiFraudQuickStation />
      <ForumGroupsPreview />
      <VolunteerPreviewWall />
      <PointsBridgeBanner />
    </>
  );
}
