import type {
  GovernanceConfigMap,
  IntakeFormDefinition,
  IssueProposalRecord,
} from "@/types/governance";

export const DEFAULT_GOVERNANCE_CONFIG: GovernanceConfigMap = {
  credit_formula_mode: "phase1_d1_stub",
  new_member_initial_credit: 0,
  ngo_initial_credit: 300,
  min_credit_to_endorse: 50,
  min_credit_to_propose: 200,
  promotion_weight_threshold: 1500,
  forum_upvote_credit_delta: 5,
};

const ISSUE_OPTIONS = [
  { value: "ai-fraud", label_zh: "AI 資安與防詐", label_en: "AI Security & Anti-Fraud" },
  { value: "digital-privacy", label_zh: "數位隱私與資料主權", label_en: "Digital Privacy & Data Sovereignty" },
  { value: "senior-shield", label_zh: "高齡防詐守護", label_en: "Senior Anti-Fraud Protection" },
  { value: "fact-check", label_zh: "假訊息查核與識讀", label_en: "Fact-Checking & Media Literacy" },
  { value: "global-civic-tech", label_zh: "跨國公民科技協作", label_en: "Cross-Border Civic Tech" },
];

export const SEED_FORM_DEFINITIONS: IntakeFormDefinition[] = [
  {
    form_key: "individual_join",
    schema_version: "1.0.0",
    title_zh: "個別義工加入與關注設定",
    title_en: "Individual Volunteer Onboarding",
    description_zh: "完成設定即可認領微任務並累積貢獻點數；關注議題日後可於個人頁隨時切換。",
    description_en:
      "Set up your volunteer profile to claim micro-tasks and earn Credit. You can switch focus issues anytime.",
    requires_oauth: true,
    min_credit_config: null,
    fields: [
      {
        key: "display_name",
        label_zh: "公開代號（匿名顯示）",
        label_en: "Public Alias",
        type: "text",
        required: true,
        placeholder_zh: "例如：林小光 / CivicGuard",
        placeholder_en: "e.g., Alex_Civic / CivicGuard",
      },
      {
        key: "focus_issues",
        label_zh: "目前關注議題（可複選，日後可隨時變更）",
        label_en: "Focus Issues (editable anytime)",
        type: "multiselect",
        required: true,
        options: ISSUE_OPTIONS,
      },
      {
        key: "skills",
        label_zh: "專長與可協助項目",
        label_en: "Skills & Interests",
        type: "text",
        required: false,
        placeholder_zh: "例如：AI 資安、無障礙排版、多語配音、法律",
        placeholder_en: "e.g., AI Security, A11y Design, Legal, Translation",
      },
      {
        key: "pii_pledge",
        label_zh: "我同意遵守平台去識別化與隱私保護規範",
        label_en: "I agree to the PII-masking & privacy guidelines",
        type: "checkbox",
        required: true,
      },
    ],
  },
  {
    form_key: "ngo_onboarding",
    schema_version: "1.0.0",
    title_zh: "NGO / 公益社團整團進駐申請",
    title_en: "NGO Organization Alliance Application",
    description_zh:
      "通過審核後將建立組織識別徽章並獲得初始基準 Credit，並於 Phase 2 接軌跨組織協作空間。",
    description_en:
      "Approved organizations receive an alliance emblem, baseline Credit, and cross-org collaboration access.",
    requires_oauth: true,
    min_credit_config: null,
    fields: [
      {
        key: "org_name",
        label_zh: "組織 / 社團全銜",
        label_en: "Organization Name",
        type: "text",
        required: true,
      },
      {
        key: "org_region",
        label_zh: "主要服務地區與語系",
        label_en: "Primary Region & Languages",
        type: "text",
        required: true,
        placeholder_zh: "例如：台灣台北／繁中、台語",
        placeholder_en: "e.g., Taipei / Traditional Chinese, English",
      },
      {
        key: "focus_issues",
        label_zh: "核心關注議題（可複選）",
        label_en: "Core Focus Issues",
        type: "multiselect",
        required: true,
        options: ISSUE_OPTIONS,
      },
      {
        key: "support_needed",
        label_zh: "希望獲得聯盟協助之項目",
        label_en: "Support Needed from Alliance",
        type: "textarea",
        required: true,
      },
      {
        key: "resources_offered",
        label_zh: "組織可共同貢獻或開放共享之資源",
        label_en: "Resources You Can Contribute",
        type: "textarea",
        required: false,
      },
      {
        key: "contact_email",
        label_zh: "組織窗口聯絡信箱（不公開）",
        label_en: "Official Contact Email (Private)",
        type: "text",
        required: true,
        pii_sensitive: true,
      },
    ],
  },
  {
    form_key: "issue_proposal",
    schema_version: "1.0.0",
    title_zh: "發起新社會議題提案（送入論壇審議）",
    title_en: "Propose a New Issue Track (Forum Deliberation)",
    description_zh:
      "需達提案 Credit 門檻方可送出；送出後自動建立論壇提案審議串，累積足夠貢獻權重即可升格為正式軌道。",
    description_en:
      "Requires minimum Credit threshold. Automatically opens a Forum proposal thread for Credit-weighted endorsement.",
    requires_oauth: true,
    min_credit_config: "min_credit_to_propose",
    fields: [
      {
        key: "title_zh",
        label_zh: "建議新議題名稱",
        label_en: "Proposed Issue Title",
        type: "text",
        required: true,
      },
      {
        key: "pain_point_summary",
        label_zh: "想解決的社會痛點與受影響群體",
        label_en: "Social Pain Point & Impacted Communities",
        type: "textarea",
        required: true,
      },
      {
        key: "initial_action_plan",
        label_zh: "建議拆解出的首批微任務或 NGO 協作方向",
        label_en: "Suggested Initial Micro-Tasks / NGO Actions",
        type: "textarea",
        required: true,
      },
      {
        key: "willing_to_lead",
        label_zh: "我願意擔任此議題初期召集人或共筆維護者",
        label_en: "I am willing to help coordinate this track",
        type: "checkbox",
        required: false,
      },
    ],
  },
];

export const SEED_ISSUE_PROPOSALS: IssueProposalRecord[] = [
  {
    proposal_id: "prop-youth-ai-bullying",
    submission_id: null,
    proposer_member_id: "mem-haven-seed",
    proposer_name: "水月道場編輯組",
    proposed_slug: "youth-deepfake-safety",
    title_zh: "青少年校園 Deepfake 影像濫用防護與輔導支援",
    title_en: "Youth Deepfake Abuse Prevention & School Response Kits",
    pain_point_summary:
      "校園與未成年族群面對合成不雅影像勒索時，缺乏低門檻的匿名證據保全與緊急下架指引。",
    initial_action_plan:
      "徵求兒少法務志工與心理輔導 NGO 共編「24 小時校園應變懶人包」與家長溝通手冊。",
    forum_thread_id: "thread-youth-deepfake-proposal",
    status: "deliberating",
    weighted_credit_sum: 680,
    target_weight_threshold: 1500,
    promoted_issue_slug: null,
    created_at: "2026-12-18T10:00:00Z",
  },
];
