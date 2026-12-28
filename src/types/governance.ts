export type OAuthProvider = "google" | "microsoft" | "email_magic";

export type IntakeFormKey = "individual_join" | "ngo_onboarding" | "issue_proposal";

export interface MemberProfile {
  member_id: string;
  oauth_provider: OAuthProvider;
  email: string;
  actor_type: "individual_volunteer" | "ngo_organization";
  display_name: string;
  org_name?: string | null;
  is_verified_ngo: boolean;
  skills: string[];
  effective_credit: number;
  interests: string[];
}

export interface IntakeFieldOption {
  value: string;
  label_zh: string;
  label_en: string;
}

export interface IntakeFieldDefinition {
  key: string;
  label_zh: string;
  label_en: string;
  type: "text" | "textarea" | "multiselect" | "checkbox" | "select";
  required?: boolean;
  placeholder_zh?: string;
  placeholder_en?: string;
  pii_sensitive?: boolean;
  options?: IntakeFieldOption[];
}

export interface IntakeFormDefinition {
  form_key: IntakeFormKey;
  schema_version: string;
  title_zh: string;
  title_en: string;
  description_zh: string;
  description_en: string;
  requires_oauth: boolean;
  min_credit_config: string | null;
  fields: IntakeFieldDefinition[];
}

export interface GovernanceConfigMap {
  credit_formula_mode: string;
  new_member_initial_credit: number;
  ngo_initial_credit: number;
  min_credit_to_endorse: number;
  min_credit_to_propose: number;
  promotion_weight_threshold: number;
  forum_upvote_credit_delta: number;
  [key: string]: string | number | boolean;
}

export interface IssueProposalRecord {
  proposal_id: string;
  submission_id?: string | null;
  proposer_member_id: string;
  proposer_name?: string;
  proposed_slug: string;
  title_zh: string;
  title_en?: string | null;
  pain_point_summary: string;
  initial_action_plan: string;
  forum_thread_id?: string | null;
  status: "deliberating" | "ready_for_review" | "promoted" | "archived";
  weighted_credit_sum: number;
  target_weight_threshold: number;
  promoted_issue_slug?: string | null;
  endorsed_by_me?: boolean;
  created_at: string;
}
