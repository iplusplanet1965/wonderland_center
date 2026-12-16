export type ForumPostType = "discussion" | "scam_report" | "poll" | "co_edit";

export interface ForumThreadSummary {
  id: string;
  board: "privacy_needs" | "co_action" | "ai_security" | "policy";
  postType: ForumPostType;
  title: string;
  excerpt: string;
  authorName: string;
  authorOrg?: string;
  tags: string[];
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
  focusArea: string;
  description: string;
  memberCount: number;
  openTasks: number;
  issueSlug: string;
  cadence: string;
  status: "RECRUITING" | "ACTIVE";
}
