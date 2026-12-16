export type ParticipationMode = "remote" | "onsite" | "hybrid";
export type TimeCommitment = "micro_30m" | "weekly_2_4h" | "project";

export interface VolunteerTaskSummary {
  id: string;
  title: string;
  organization: string;
  summary: string;
  issueSlug: string;
  mode: ParticipationMode;
  commitment: TimeCommitment;
  estimatedHours: string;
  skills: string[];
  rewardPoints: number;
  spotsLeft: number;
  urgent?: boolean;
}
