export type KnownIssueTrackSlug =
  | "ai-fraud"
  | "digital-privacy"
  | "senior-shield"
  | "fact-check"
  | "global-civic-tech";

export type IssueTrackSlug = KnownIssueTrackSlug | (string & {});

export type IssueTagTone = "alert" | "gold" | "orange" | "sky" | "emerald";

export type SwarmMetadataCategory = "swarm_role" | "field_preset" | "taxonomy";

export interface SwarmMetadataRecord {
  category: SwarmMetadataCategory;
  code: string;
  label_zh: string;
  label_en: string;
  description_zh: string;
  description_en: string;
  badge_tone: IssueTagTone;
  icon_key: string;
  sort_order: number;
  is_active: boolean;
  extra?: Record<string, unknown>;
}

export type TemplateStatus = "draft" | "published" | "paused" | "archived";

export type ParticipationMode = "microtask" | "ngo" | "forum" | "group";

export type ActorType = "individual_volunteer" | "ngo_organization";

export type DynamicFieldType =
  | "text"
  | "textarea"
  | "select"
  | "multiselect"
  | "checkbox"
  | "checklist"
  | "number"
  | "url"
  | "date"
  | "file";

export interface DynamicFieldOption {
  value: string;
  label: string;
  label_en?: string;
}

export interface DynamicFieldValidation {
  min_length?: number;
  max_length?: number;
  pattern?: string;
  accepted_mime_types?: string[];
  max_file_mb?: number;
}

export interface DynamicFieldDefinition {
  key: string;
  label: string;
  label_en?: string;
  type: DynamicFieldType;
  required?: boolean;
  placeholder?: string;
  placeholder_en?: string;
  help_text?: string;
  help_text_en?: string;
  options?: DynamicFieldOption[];
  validation?: DynamicFieldValidation;
  pii_sensitive?: boolean;
}

export interface IssueTrackMetric {
  val: string;
  lbl: string;
  val_en?: string;
  lbl_en?: string;
}

export interface IssueTrackI18nEn {
  short_label: string;
  title: string;
  subtitle: string;
  description: string;
  tag_label: string;
}

export interface IssueTrackRecord {
  slug: IssueTrackSlug;
  sort_order: number;
  short_label: string;
  title: string;
  subtitle: string;
  description: string;
  tag_label: string;
  tag_tone: IssueTagTone;
  cover_image_url: string;
  metrics: IssueTrackMetric[];
  i18n?: {
    en?: IssueTrackI18nEn;
  };
  is_active?: boolean;
}

export interface TaskTemplateI18nEn {
  title: string;
  summary: string;
  time_label: string;
  reward_label: string;
  skills_required?: string[];
  steps?: string[];
}

export interface TaskTemplateRecord {
  id: string;
  schema_version: string;
  status: TemplateStatus;
  issue_slug: IssueTrackSlug;
  participation_mode: ParticipationMode;
  title: string;
  summary: string;
  cover_image_url: string;
  effort: {
    time_label: string;
    estimated_minutes: number | null;
    cadence: "one_time" | "weekly" | "biweekly" | "monthly" | "async_ongoing";
    difficulty: "starter" | "intermediate" | "specialist";
  };
  incentive: {
    reward_label: string;
    wp_value: number;
    reputation_points: number;
    is_free_ngo_support: boolean;
  };
  capacity: {
    slots_total: number;
    slots_claimed: number;
    allow_multiple_claims_per_actor: boolean;
    actor_eligibility: ActorType[];
  };
  skills_required: string[];
  steps: string[];
  governance: {
    license: string;
    pii_policy: "strict_masked" | "org_contact_only" | "anonymous_allowed";
    review_mode: "peer_review" | "working_group_lead" | "auto_approve";
  };
  claim_form_fields: DynamicFieldDefinition[];
  submission_fields: DynamicFieldDefinition[];
  extra_metadata: Record<string, unknown> & {
    swarm_role?: string;
    field_preset?: string;
    source_system?: "seed" | "admin" | "m365_sharepoint";
    external_item_id?: string;
    i18n?: {
      en?: TaskTemplateI18nEn;
    };
  };
  sort_order: number;
}

export type ClaimStatus =
  | "claimed"
  | "submitted"
  | "under_review"
  | "approved"
  | "revision_requested"
  | "cancelled";

export interface TaskClaimRecord {
  claim_id: string;
  template_id: string;
  template_schema_version: string;
  actor_id: string;
  actor_type: ActorType;
  actor_display_name: string;
  org_name?: string | null;
  status: ClaimStatus;
  claim_payload: Record<string, unknown>;
  submission_payload?: Record<string, unknown> | null;
  reviewer_notes?: string | null;
  ledger_entry_id?: string | null;
  claimed_at: string;
  submitted_at?: string | null;
  reviewed_at?: string | null;
}

export interface MemberClaimItem extends TaskClaimRecord {
  template_title: string;
  template_title_en?: string;
  issue_slug: IssueTrackSlug;
  swarm_role?: string;
  wp_value: number;
  reputation_points: number;
  estimated_minutes: number | null;
  time_label: string;
  time_label_en?: string;
  submission_fields: DynamicFieldDefinition[];
}

export interface HomepageApiPayload {
  schema_version: string;
  storage: "d1" | "memory-fallback";
  issue_tracks: IssueTrackRecord[];
  task_templates: TaskTemplateRecord[];
  swarm_roles?: SwarmMetadataRecord[];
  wallet: {
    pointsBalance: number;
    pendingPoints: number;
    reputationScore: number;
  };
}
