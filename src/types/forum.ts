export type ForumPostType = "discussion" | "scam_report" | "poll" | "co_edit";

export interface ForumThreadSummary {
  id: string;
  board: "privacy_needs" | "co_action" | "ai_security" | "policy";
  postType: ForumPostType;
  title: string;
  titleEn: string;
  excerpt: string;
  excerptEn: string;
  authorName: string;
  authorNameEn: string;
  authorOrg?: string;
  authorOrgEn?: string;
  tags: string[];
  tagsEn: string[];
  issueSlug: string;
  replyCount: number;
  bountyPoints?: number;
  verified: boolean;
  pinned?: boolean;
  createdAt: string;
}

export interface WorkingGroupSummary {
  id: string;
  name: string;
  nameEn: string;
  focusArea: string;
  focusAreaEn: string;
  description: string;
  descriptionEn: string;
  memberCount: number;
  openTasks: number;
  issueSlug: string;
  cadence: string;
  cadenceEn: string;
  status: "RECRUITING" | "ACTIVE";
}
