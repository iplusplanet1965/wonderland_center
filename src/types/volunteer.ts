export type ParticipationMode = "remote" | "onsite" | "hybrid";
export type TimeCommitment = "micro_30m" | "weekly_2_4h" | "project";

export interface VolunteerTaskSummary {
  id: string;
  title: string;
  titleEn: string;
  organization: string;
  organizationEn: string;
  summary: string;
  summaryEn: string;
  issueSlug: string;
  mode: ParticipationMode;
  commitment: TimeCommitment;
  estimatedHours: string;
  estimatedHoursEn: string;
  skills: string[];
  skillsEn: string[];
  rewardPoints: number;
  spotsLeft: number;
  urgent?: boolean;
}
