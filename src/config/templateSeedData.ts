import type { IssueTrackRecord, TaskTemplateRecord } from "@/types/template";

/**
 * Bilingual baseline seed data for wonderland.ngo Water-Moon Template Gallery.
 * Aligned with `_handoff/wonderland_ngo_antigravity_handoff/schema/seed_data.json`
 * with `/images/watermoon/*.jpg` paths, honest `slots_claimed: 0` initial state,
 * natural open-enrollment wording, and complete English (`i18n.en`) translations.
 */
export const SEED_ISSUE_TRACKS: IssueTrackRecord[] = [
  {
    slug: "ai-fraud",
    sort_order: 1,
    short_label: "AI 資安與防詐",
    title: "AI 資訊安全與 AI 詐騙防禦行動",
    subtitle:
      "拆解 Deepfake 深偽視訊、語音克隆與生成式釣魚，打造民眾與 NGO 都能上手的公民防線。",
    description:
      "整合資安、法律與社福前線力量，建立去識別化樣本情資庫與雙受眾急救手冊；歡迎理念相同的個人義工與公益團體直接認領下方模板。",
    tag_label: "威脅等級：極高（優先防禦）",
    tag_tone: "alert",
    cover_image_url: "/images/watermoon/ai_fraud.jpg",
    metrics: [
      { val: "開放認領", lbl: "防詐任務模板", val_en: "Open", lbl_en: "Defense Templates" },
      { val: "工作小組", lbl: "每週線上協作", val_en: "Weekly Sync", lbl_en: "Working Group" },
      { val: "+150~200 WP", lbl: "情資與拆解激勵", val_en: "+150–200 WP", lbl_en: "Intel Rewards" },
    ],
    i18n: {
      en: {
        short_label: "AI Security & Anti-Fraud",
        title: "AI Cybersecurity & Anti-Fraud Defense Alliance",
        subtitle:
          "Dismantling deepfake video calls, voice cloning, and generative phishing with open civic toolkits for citizens and NGOs.",
        description:
          "Uniting security specialists, legal volunteers, and frontline welfare teams around de-identified threat intelligence and dual-audience playbooks. Individuals and NGOs can claim templates directly below.",
        tag_label: "Threat Level: Critical (Priority)",
      },
    },
    is_active: true,
  },
  {
    slug: "digital-privacy",
    sort_order: 2,
    short_label: "數位隱私與資料主權",
    title: "數位隱私保護與案主資料主權",
    subtitle:
      "協助資源有限的公益團體導入開源去識別工具、DMARC 防釣魚義診與 15 分鐘應變 SOP。",
    description:
      "針對 NGO 最常遭遇的假冒勸募信與案主個資風險，透過標準化檢核模板與遠端工程師協作，快速補強第一線防護。",
    tag_label: "中小型 NGO 防護軌道",
    tag_tone: "gold",
    cover_image_url: "/images/watermoon/privacy.jpg",
    metrics: [
      { val: "開放預約", lbl: "NGO 隱私義診", val_en: "Open", lbl_en: "NGO Privacy Clinic" },
      { val: "隔週二駐診", lbl: "遠端資安健檢", val_en: "Bi-Weekly", lbl_en: "Remote Checkups" },
      { val: "+300~450 WP", lbl: "義診與共筆激勵", val_en: "+300–450 WP", lbl_en: "Clinic Rewards" },
    ],
    i18n: {
      en: {
        short_label: "Digital Privacy",
        title: "Digital Privacy & Beneficiary Data Sovereignty",
        subtitle:
          "Helping grassroots NGOs adopt open PII redaction, DMARC anti-spoofing clinics, and 15-minute phishing response SOPs.",
        description:
          "Standardized privacy checklists and paired remote engineering clinics built to defend small nonprofits against spoofed charity appeals and accidental data exposure.",
        tag_label: "Grassroots NGO Defense Track",
      },
    },
    is_active: true,
  },
  {
    slug: "senior-shield",
    sort_order: 3,
    short_label: "高齡防詐守護",
    title: "高齡長輩防詐守護與社區教案網",
    subtitle:
      "結合社區關懷據點推動「停、查、問」工作坊、大字體折頁與台／客／越／印多語有聲教案。",
    description:
      "歡迎設計師、社工與多語配音志工認領無障礙排版與錄音模板，讓社區據點與家庭照護者都能免費下載使用。",
    tag_label: "社區長輩守護軌道",
    tag_tone: "orange",
    cover_image_url: "/images/watermoon/senior.jpg",
    metrics: [
      { val: "大字體版", lbl: "WCAG AA 折頁", val_en: "16pt+ Print", lbl_en: "WCAG AA Flyers" },
      { val: "4 種語言", lbl: "有聲教案票選", val_en: "4 Languages", lbl_en: "Audio Kit Poll" },
      { val: "+100~500 WP", lbl: "排版與配音激勵", val_en: "+100–500 WP", lbl_en: "Creator Rewards" },
    ],
    i18n: {
      en: {
        short_label: "Senior Protection",
        title: "Senior Anti-Fraud Protection & Community Kits",
        subtitle:
          "Delivering Stop-Verify-Ask workshops, large-print flyers, and multilingual audio guides for community care centers.",
        description:
          "Inviting designers, social workers, and multilingual voice volunteers to craft accessible, low-anxiety anti-fraud kits licensed openly for families and caregivers.",
        tag_label: "Community Elder Care Track",
      },
    },
    is_active: true,
  },
  {
    slug: "fact-check",
    sort_order: 4,
    short_label: "假訊息查核與識讀",
    title: "假訊息查核與生成式媒體識讀",
    subtitle:
      "串聯查核志工與前線夥伴，產出開放式查核筆記與可即時轉傳的闢謠圖卡懶人包。",
    description:
      "針對生成式圖片、偽造公文與社群流言，透過標準化查核模板將辨識經驗沉澱為全民共享的開放知識庫。",
    tag_label: "媒體識讀共創軌道",
    tag_tone: "sky",
    cover_image_url: "/images/watermoon/factcheck.jpg",
    metrics: [
      { val: "開放共筆", lbl: "查核筆記模板", val_en: "Open Co-Edit", lbl_en: "Provenance Notes" },
      { val: "CC BY-SA 4.0", lbl: "開放授權轉載", val_en: "CC BY-SA 4.0", lbl_en: "Open License" },
      { val: "聲譽累積 REP", lbl: "查核貢獻紀錄", val_en: "REP Score", lbl_en: "Verified Credit" },
    ],
    i18n: {
      en: {
        short_label: "Fact-Checking",
        title: "Disinformation Verification & Media Literacy",
        subtitle:
          "Co-authoring open provenance checks and shareable debunk cards against synthetic news visuals and social rumors.",
        description:
          "Structured verification templates turning scattered fact-checking expertise into reusable public literacy kits for communities and classrooms.",
        tag_label: "Media Literacy Co-Creation",
      },
    },
    is_active: true,
  },
  {
    slug: "global-civic-tech",
    sort_order: 5,
    short_label: "跨國公民科技協作",
    title: "跨國公民科技與開放協作網絡",
    subtitle:
      "以鏈下複式點數帳本與義工護照紀錄每一次 30 分鐘微任務，串聯跨時區公益能量。",
    description:
      "無論是海外社團、在地 NGO 或獨立開發者，都能透過多語翻譯、FB/IG/YouTube/X 公開社群與開源工具模板，跨國聯手防禦新型態詐騙。",
    tag_label: "全球 NGO 串聯軌道",
    tag_tone: "emerald",
    cover_image_url: "/images/watermoon/global.jpg",
    metrics: [
      { val: "多平台社群", lbl: "FB/IG/YT/X 導流", val_en: "Social Hubs", lbl_en: "FB/IG/YT/X Funnel" },
      { val: "D1 複式帳本", lbl: "透明不可竄改", val_en: "D1 Ledger", lbl_en: "Immutable Credits" },
      { val: "雙軌匯聚", lbl: "個人與 NGO 共享", val_en: "Dual-Track", lbl_en: "Citizens × NGOs" },
    ],
    i18n: {
      en: {
        short_label: "Global Civic Tech",
        title: "Cross-Border Civic Tech & Open Collaboration",
        subtitle:
          "Logging every 30-minute remote contribution on an off-chain double-entry ledger across time zones and languages.",
        description:
          "Connecting global volunteers, diaspora groups, and local nonprofits through multilingual playbooks, open-source tooling, and social-to-forum onboarding.",
        tag_label: "Global Coalition Track",
      },
    },
    is_active: true,
  },
];

const STANDARD_VOLUNTEER_CLAIM_FIELDS = [
  {
    key: "actor_alias",
    label: "義工代號（匿名顯示）",
    label_en: "Volunteer Alias (Public Handle)",
    type: "text" as const,
    required: true,
    placeholder: "例如：林小光 / CyberGuard_TW",
    placeholder_en: "e.g., Alex_Civic / CyberGuard_TW",
    pii_sensitive: false,
  },
  {
    key: "contact_channel",
    label: "聯絡信箱或 Signal / Matrix ID",
    label_en: "Contact Email or Signal / Matrix ID",
    type: "text" as const,
    required: true,
    placeholder: "僅供任務通知與帳號審核回覆使用",
    placeholder_en: "Used only for task onboarding & review notice",
    pii_sensitive: true,
  },
  {
    key: "pii_pledge",
    label: "我已確認提交內容絕不包含未去識別化之真實個資",
    label_en: "I confirm all submissions exclude unmasked personal data (PII)",
    type: "checkbox" as const,
    required: true,
  },
];

const STANDARD_NGO_CLAIM_FIELDS = [
  {
    key: "org_name",
    label: "公益團體／社區據點名稱",
    label_en: "NGO / Community Hub Name",
    type: "text" as const,
    required: true,
    placeholder: "請填寫貴組織全名或簡稱",
    placeholder_en: "Enter your organization or community hub name",
    pii_sensitive: false,
  },
  {
    key: "contact_person",
    label: "聯絡窗口與信箱",
    label_en: "Primary Contact & Email",
    type: "text" as const,
    required: true,
    placeholder: "例如：王秘書 partner@ngo.org.tw",
    placeholder_en: "e.g., Coordinator — partner@your-ngo.org",
    pii_sensitive: true,
  },
  {
    key: "preferred_slot",
    label: "偏好線上交流或駐診時段",
    label_en: "Preferred Online Session Window",
    type: "select" as const,
    required: true,
    options: [
      { value: "tue_evening", label: "週二晚間 19:30（義診團駐診）", label_en: "Tuesday 19:30 UTC+8 (Clinic)" },
      { value: "wed_evening", label: "週三晚間 20:00（防詐實驗室）", label_en: "Wednesday 20:00 UTC+8 (Fraud Lab)" },
      { value: "weekday_afternoon", label: "平日下午（專案協調）", label_en: "Weekday Afternoon (Flexible)" },
    ],
  },
];

export const SEED_TASK_TEMPLATES: TaskTemplateRecord[] = [
  {
    id: "task-ai-script-audit",
    schema_version: "1.0.0",
    status: "published",
    issue_slug: "ai-fraud",
    participation_mode: "microtask",
    title: "拆解 5 則最新 AI 投資詐騙對話截圖（已完成去識別）",
    summary:
      "檢視去識別化後的對話樣本，標註語音克隆誘導話術與關鍵轉折點，協助更新防詐急救包情資庫。",
    cover_image_url: "/images/watermoon/ai_fraud.jpg",
    effort: {
      time_label: "30–45 分鐘",
      estimated_minutes: 40,
      cadence: "one_time",
      difficulty: "starter",
    },
    incentive: {
      reward_label: "+180 WP",
      wp_value: 180,
      reputation_points: 20,
      is_free_ngo_support: false,
    },
    capacity: {
      slots_total: 10,
      slots_claimed: 0,
      allow_multiple_claims_per_actor: false,
      actor_eligibility: ["individual_volunteer"],
    },
    skills_required: ["AI 資安", "內容寫作"],
    steps: [
      "下載已完成 PII 遮罩的 5 則標準化對話樣本包",
      "依聯盟標籤規範標記誘導步驟與心理施壓話術",
      "提交 200 字以內防禦破綻摘要，通過複審即入帳 180 WP",
    ],
    governance: {
      license: "CC BY-SA 4.0",
      pii_policy: "strict_masked",
      review_mode: "working_group_lead",
    },
    claim_form_fields: STANDARD_VOLUNTEER_CLAIM_FIELDS,
    submission_fields: [
      {
        key: "fraud_tactic_tags",
        label: "標記偵測到的誘導話術類型",
        label_en: "Tag Observed Manipulation Tactics",
        type: "multiselect",
        required: true,
        options: [
          { value: "voice_clone", label: "AI 語音克隆急難借錢", label_en: "AI Voice-Clone Emergency Call" },
          { value: "deepfake_video", label: "深偽視訊斷線改文字", label_en: "Deepfake Drop-to-Text" },
          { value: "fake_charity", label: "假冒社福勸募連結", label_en: "Spoofed Charity Appeal" },
          { value: "urgency_pressure", label: "限時匯款心理施壓", label_en: "Urgent Transfer Pressure" },
        ],
      },
      {
        key: "defense_summary",
        label: "防禦破綻摘要（200 字以內）",
        label_en: "Red-Flag Breakdown Summary (<= 200 chars)",
        type: "textarea",
        required: true,
        validation: { min_length: 20, max_length: 200 },
      },
    ],
    extra_metadata: {
      swarm_role: "scout",
      sample_pack_version: "v2.1",
      i18n: {
        en: {
          title: "Annotate 5 De-Identified AI Investment Scam Transcripts",
          summary:
            "Inspect pre-redacted scam transcripts, label voice-cloning pivot cues, and help refresh our public anti-fraud toolkit.",
          time_label: "30–45 min",
          reward_label: "+180 WP",
          skills_required: ["AI Security", "Writing"],
          steps: [
            "Review the 5 pre-masked sample transcripts",
            "Label manipulation pivots and urgency triggers using alliance tags",
            "Submit a concise red-flag summary for working-group verification (+180 WP)",
          ],
        },
      },
    },
    sort_order: 10,
  },
  {
    id: "task-ngo-dmarc-clinic",
    schema_version: "1.0.0",
    status: "published",
    issue_slug: "digital-privacy",
    participation_mode: "microtask",
    title: "協助中小型社福團體檢視 SPF/DKIM/DMARC 防釣魚設定",
    summary:
      "遠端協助公益機構檢查網域信件驗證設定，防範詐騙集團冒名發送假勸募釣魚信件。",
    cover_image_url: "/images/watermoon/privacy.jpg",
    effort: {
      time_label: "每週 2 小時",
      estimated_minutes: 120,
      cadence: "weekly",
      difficulty: "specialist",
    },
    incentive: {
      reward_label: "+450 WP",
      wp_value: 450,
      reputation_points: 45,
      is_free_ngo_support: false,
    },
    capacity: {
      slots_total: 6,
      slots_claimed: 0,
      allow_multiple_claims_per_actor: false,
      actor_eligibility: ["individual_volunteer"],
    },
    skills_required: ["AI 資安", "DNS / 系統"],
    steps: [
      "與義診團協調配對申請健檢之中小型公益團體",
      "檢查並產出 SPF / DKIM / DMARC 紀錄修正建議清單",
      "於線上駐診時段完成驗證確認，結案入帳 450 WP",
    ],
    governance: {
      license: "CC BY-SA 4.0",
      pii_policy: "org_contact_only",
      review_mode: "working_group_lead",
    },
    claim_form_fields: [
      ...STANDARD_VOLUNTEER_CLAIM_FIELDS,
      {
        key: "dns_experience",
        label: "熟悉之 DNS / 郵件平台",
        label_en: "Familiar DNS / Mail Platforms",
        type: "multiselect",
        required: true,
        options: [
          { value: "cloudflare", label: "Cloudflare DNS", label_en: "Cloudflare DNS" },
          { value: "google_workspace", label: "Google Workspace", label_en: "Google Workspace" },
          { value: "m365", label: "Microsoft 365", label_en: "Microsoft 365" },
        ],
      },
    ],
    submission_fields: [
      {
        key: "audit_checklist",
        label: "義診完成項目檢核",
        label_en: "Clinic Completion Checklist",
        type: "checklist",
        required: true,
        options: [
          { value: "spf", label: "已檢核 SPF 紀錄", label_en: "Verified SPF record" },
          { value: "dkim", label: "已檢核 DKIM 簽章", label_en: "Verified DKIM signing" },
          { value: "dmarc", label: "已設定 DMARC 政策與報告信箱", label_en: "Configured DMARC policy & reporting" },
        ],
      },
    ],
    extra_metadata: {
      swarm_role: "medic",
      clinic_schedule: "隔週二 19:30",
      i18n: {
        en: {
          title: "Audit SPF/DKIM/DMARC Anti-Spoofing DNS for Grassroots NGOs",
          summary:
            "Pair remotely with small nonprofits to harden email authentication and block spoofed charity phishing campaigns.",
          time_label: "2 hrs / week",
          reward_label: "+450 WP",
          skills_required: ["AI Security", "DNS / Systems"],
          steps: [
            "Pair with grassroots NGOs requesting a domain security checkup",
            "Inspect SPF, DKIM, and DMARC records and draft remediation steps",
            "Confirm enforcement during the remote clinic (+450 WP upon sign-off)",
          ],
        },
      },
    },
    sort_order: 20,
  },
  {
    id: "task-senior-large-print",
    schema_version: "1.0.0",
    status: "published",
    issue_slug: "senior-shield",
    participation_mode: "microtask",
    title: "排版「深偽視訊 3 步驟辨識」A4 雙面大字體社區折頁",
    summary:
      "將「停、查、問」防詐重點轉化為高對比、長輩友善大字體的可列印 A4 折頁，供社區免費下載。",
    cover_image_url: "/images/watermoon/senior.jpg",
    effort: {
      time_label: "專案 4 小時",
      estimated_minutes: 240,
      cadence: "one_time",
      difficulty: "intermediate",
    },
    incentive: {
      reward_label: "+500 WP",
      wp_value: 500,
      reputation_points: 50,
      is_free_ngo_support: false,
    },
    capacity: {
      slots_total: 5,
      slots_claimed: 0,
      allow_multiple_claims_per_actor: false,
      actor_eligibility: ["individual_volunteer"],
    },
    skills_required: ["設計", "無障礙排版"],
    steps: [
      "依據 WCAG 2.1 AA 高對比與至少 16pt 內文規範排版",
      "預留社區關懷據點聯絡欄與家庭通關密語手寫格",
      "繳交可編輯原始檔與列印用 PDF（採 CC BY-SA 4.0 開放授權）",
    ],
    governance: {
      license: "CC BY-SA 4.0",
      pii_policy: "anonymous_allowed",
      review_mode: "peer_review",
    },
    claim_form_fields: STANDARD_VOLUNTEER_CLAIM_FIELDS,
    submission_fields: [
      {
        key: "print_pdf",
        label: "上傳 A4 列印版 PDF",
        label_en: "Upload Print-Ready A4 PDF",
        type: "file",
        required: true,
        validation: { accepted_mime_types: ["application/pdf"], max_file_mb: 20 },
      },
      {
        key: "source_link",
        label: "可編輯原始檔連結（Figma / Canva / SVG）",
        label_en: "Editable Source URL (Figma / Canva / SVG)",
        type: "url",
        required: true,
      },
    ],
    extra_metadata: {
      swarm_role: "creator",
      accessibility_standard: "WCAG 2.1 AA",
      min_font_pt: 16,
      i18n: {
        en: {
          title: "Design an A4 Large-Print '3-Step Deepfake Check' Community Flyer",
          summary:
            "Turn Stop-Verify-Ask guidance into high-contrast 16pt+ printable flyers for older adults and local community hubs.",
          time_label: "4-hr project",
          reward_label: "+500 WP",
          skills_required: ["Design", "Accessibility"],
          steps: [
            "Follow WCAG 2.1 AA contrast and 16pt+ body typography standards",
            "Include a blank family safe-word box and local hub contact area",
            "Deliver print PDF + editable source under CC BY-SA 4.0 (+500 WP)",
          ],
        },
      },
    },
    sort_order: 30,
  },
  {
    id: "ngo-pack-clinic",
    schema_version: "1.0.0",
    status: "published",
    issue_slug: "digital-privacy",
    participation_mode: "ngo",
    title: "【整團套用】中小型 NGO 免費防釣魚與案主去識別化工作坊",
    summary:
      "歡迎社福、兒少與高齡團體以整團名義申請，安排 90 分鐘線上實作檢核與 SOP 導入。",
    cover_image_url: "/images/watermoon/privacy.jpg",
    effort: {
      time_label: "單次 90 分鐘",
      estimated_minutes: 90,
      cadence: "one_time",
      difficulty: "starter",
    },
    incentive: {
      reward_label: "聯盟免費支援",
      wp_value: 200,
      reputation_points: 20,
      is_free_ngo_support: true,
    },
    capacity: {
      slots_total: 8,
      slots_claimed: 0,
      allow_multiple_claims_per_actor: false,
      actor_eligibility: ["ngo_organization"],
    },
    skills_required: ["NGO 團隊", "組織進駐"],
    steps: [
      "由貴單位窗口填寫申請並選擇偏好的線上駐診時段",
      "完成機構信箱防冒名檢核（SPF/DKIM/DMARC）與內部演練",
      "成為理念同行夥伴，共享最新 AI 防詐情資與開源教案",
    ],
    governance: {
      license: "CC BY-SA 4.0",
      pii_policy: "org_contact_only",
      review_mode: "working_group_lead",
    },
    claim_form_fields: STANDARD_NGO_CLAIM_FIELDS,
    submission_fields: [],
    extra_metadata: {
      swarm_role: "medic",
      i18n: {
        en: {
          title: "[NGO Package] Free Anti-Phishing & Beneficiary PII Redaction Clinic",
          summary:
            "Grassroots welfare, youth, and senior nonprofits can request a free 90-minute remote security checkup and SOP rollout.",
          time_label: "90-min session",
          reward_label: "Free Coalition Support",
          skills_required: ["NGO Teams", "Partner Onboarding"],
          steps: [
            "Submit your organization window and preferred remote session slot",
            "Walk through domain anti-spoofing (SPF/DKIM/DMARC) and intake redaction",
            "Access ongoing alliance threat briefs and open-licensed curricula",
          ],
        },
      },
    },
    sort_order: 40,
  },
  {
    id: "ngo-cross-border-hub",
    schema_version: "1.0.0",
    status: "published",
    issue_slug: "global-civic-tech",
    participation_mode: "ngo",
    title: "【整團共創】跨國假訊息查核與多語防詐教案在地化聯盟",
    summary:
      "歡迎海外社團、公民科技社群與在地 NGO 申請串聯，共同翻譯並驗證跨國 AI 詐騙手法。",
    cover_image_url: "/images/watermoon/global.jpg",
    effort: {
      time_label: "雙週非同步協作",
      estimated_minutes: 90,
      cadence: "biweekly",
      difficulty: "intermediate",
    },
    incentive: {
      reward_label: "組織 WP 共享池",
      wp_value: 250,
      reputation_points: 30,
      is_free_ngo_support: true,
    },
    capacity: {
      slots_total: 10,
      slots_claimed: 0,
      allow_multiple_claims_per_actor: false,
      actor_eligibility: ["ngo_organization"],
    },
    skills_required: ["跨國 NGO", "多語轉譯"],
    steps: [
      "登記貴組織所在地區與主要服務語言社群",
      "將在地最新 AI 詐騙特徵同步至開放情資庫並雙向翻譯",
      "以 CC BY-SA 4.0 開放授權共享跨區教案與防詐素材",
    ],
    governance: {
      license: "CC BY-SA 4.0",
      pii_policy: "org_contact_only",
      review_mode: "working_group_lead",
    },
    claim_form_fields: [
      ...STANDARD_NGO_CLAIM_FIELDS,
      {
        key: "service_languages",
        label: "主要服務語言（可複選）",
        label_en: "Primary Community Languages",
        type: "multiselect",
        required: true,
        options: [
          { value: "zh_tw", label: "繁體中文", label_en: "Traditional Chinese" },
          { value: "en", label: "English", label_en: "English" },
          { value: "ja", label: "日本語", label_en: "Japanese" },
          { value: "vi", label: "Tiếng Việt", label_en: "Vietnamese" },
          { value: "id", label: "Bahasa Indonesia", label_en: "Indonesian" },
        ],
      },
    ],
    submission_fields: [],
    extra_metadata: {
      swarm_role: "beacon",
      i18n: {
        en: {
          title: "[NGO Co-Creation] Cross-Border Disinformation & Multilingual Playbook Hub",
          summary:
            "Welcoming international nonprofits and civic tech communities to co-translate and cross-verify emerging AI scam scripts.",
          time_label: "Bi-weekly async",
          reward_label: "Shared Org WP Pool",
          skills_required: ["Global NGOs", "Localization"],
          steps: [
            "Register your region and core community languages",
            "Sync regional AI scam patterns into our de-identified open library",
            "Co-publish open CC BY-SA 4.0 toolkits across local communities",
          ],
        },
      },
    },
    sort_order: 50,
  },
  {
    id: "thread-ai-voice-clone",
    schema_version: "1.0.0",
    status: "published",
    issue_slug: "ai-fraud",
    participation_mode: "forum",
    title: "【論壇拆解】LINE 視訊 5 秒斷線改傳語音：AI 聲音克隆破綻整理",
    summary:
      "彙整跨國親友語音偽冒特徵與即時回撥驗證話術，歡迎於論壇補充去識別化實戰觀察。",
    cover_image_url: "/images/watermoon/ai_fraud.jpg",
    effort: {
      time_label: "論壇開放討論",
      estimated_minutes: 30,
      cadence: "async_ongoing",
      difficulty: "starter",
    },
    incentive: {
      reward_label: "懸賞 +200 WP",
      wp_value: 200,
      reputation_points: 25,
      is_free_ngo_support: false,
    },
    capacity: {
      slots_total: 12,
      slots_claimed: 0,
      allow_multiple_claims_per_actor: true,
      actor_eligibility: ["individual_volunteer", "ngo_organization"],
    },
    skills_required: ["情資分析", "語音辨識"],
    steps: [
      "進入聯盟論壇檢視既有防詐特徵清單，避免重複提報",
      "補充新的環境音、斷句延遲或話術腳本觀察（嚴禁含個資）",
      "獲情資小組採納寫入新版手冊即發放懸賞點數",
    ],
    governance: {
      license: "CC BY-SA 4.0",
      pii_policy: "strict_masked",
      review_mode: "peer_review",
    },
    claim_form_fields: STANDARD_VOLUNTEER_CLAIM_FIELDS,
    submission_fields: [
      {
        key: "case_observation",
        label: "去識別化話術與破綻觀察",
        label_en: "De-Identified Red-Flag Observation",
        type: "textarea",
        required: true,
        validation: { min_length: 20, max_length: 1000 },
      },
    ],
    extra_metadata: {
      swarm_role: "analyst",
      forum_path: "/forum?thread=thread-ai-voice-clone",
      i18n: {
        en: {
          title: "[Forum Bounty] 5-Second Video Drop to Cloned Voice: AI Scam Red Flags",
          summary:
            "Crowd-sourcing de-identified voice-cloning indicators and callback verification scripts for our open citizen handbook.",
          time_label: "Open forum thread",
          reward_label: "Bounty +200 WP",
          skills_required: ["Threat Intel", "Voice Forensics"],
          steps: [
            "Read existing forum indicators to avoid duplicate entries",
            "Contribute new audio artifacts or script cues (strictly PII-free)",
            "Earn +200 WP when adopted into the public v2.2 toolkit",
          ],
        },
      },
    },
    sort_order: 60,
  },
  {
    id: "thread-ngo-phishing-sop",
    schema_version: "1.0.0",
    status: "published",
    issue_slug: "digital-privacy",
    participation_mode: "forum",
    title: "【共筆提案】中小型 NGO 面對假冒捐款平台與釣魚信之 15 分鐘應變 SOP v1.2",
    summary:
      "共同修訂社福團體遭冒名勸募時的快速下架通報、官網公告與捐款人保護檢核清單。",
    cover_image_url: "/images/watermoon/privacy.jpg",
    effort: {
      time_label: "論壇共修中",
      estimated_minutes: 45,
      cadence: "async_ongoing",
      difficulty: "intermediate",
    },
    incentive: {
      reward_label: "懸賞 +300 WP",
      wp_value: 300,
      reputation_points: 35,
      is_free_ngo_support: false,
    },
    capacity: {
      slots_total: 8,
      slots_claimed: 0,
      allow_multiple_claims_per_actor: false,
      actor_eligibility: ["individual_volunteer", "ngo_organization"],
    },
    skills_required: ["NGO 營運", "法律法遵"],
    steps: [
      "檢視 v1.2 草案中的危機通報與 165 報案流程",
      "補充法務聲明範本或社群緊急澄清圖卡建議",
      "共筆合併進入正式版本後發放 300 WP 並記錄貢獻",
    ],
    governance: {
      license: "CC BY-SA 4.0",
      pii_policy: "strict_masked",
      review_mode: "working_group_lead",
    },
    claim_form_fields: STANDARD_VOLUNTEER_CLAIM_FIELDS,
    submission_fields: [],
    extra_metadata: {
      swarm_role: "verifier",
      forum_path: "/forum?thread=thread-ngo-phishing-sop",
      i18n: {
        en: {
          title: "[Forum Co-Edit] 15-Minute Incident Response SOP v1.2 for Fake Charity Phishing",
          summary:
            "Co-authoring rapid takedown steps, public donor notices, and DNS checklists when scammers spoof grassroots nonprofits.",
          time_label: "Open co-edit",
          reward_label: "Bounty +300 WP",
          skills_required: ["NGO Ops", "Legal & Compliance"],
          steps: [
            "Review Section 3 crisis notice and takedown flow in draft v1.2",
            "Suggest legal phrasing or urgent social clarification templates",
            "Earn +300 WP and attribution when merged into the open playbook",
          ],
        },
      },
    },
    sort_order: 70,
  },
  {
    id: "thread-senior-dialect-poll",
    schema_version: "1.0.0",
    status: "published",
    issue_slug: "senior-shield",
    participation_mode: "forum",
    title: "【議題投票】下一批高齡防詐 3 分鐘有聲教案，優先錄製哪三種語言？",
    summary:
      "涵蓋台語、客語、越南語與印尼語照護者版本，歡迎前線社工與社區夥伴投票並登記配音意願。",
    cover_image_url: "/images/watermoon/senior.jpg",
    effort: {
      time_label: "論壇投票中",
      estimated_minutes: 15,
      cadence: "one_time",
      difficulty: "starter",
    },
    incentive: {
      reward_label: "懸賞 +100 WP",
      wp_value: 100,
      reputation_points: 15,
      is_free_ngo_support: false,
    },
    capacity: {
      slots_total: 20,
      slots_claimed: 0,
      allow_multiple_claims_per_actor: false,
      actor_eligibility: ["individual_volunteer", "ngo_organization"],
    },
    skills_required: ["多語配音", "社區工作"],
    steps: [
      "選擇您所在社區據點長輩與照護者最迫切的語言需求",
      "若具備台／客／越／印語口說能力，可同步登記有聲教案配音",
      "完成有效建言並通過審核可獲得 100 WP",
    ],
    governance: {
      license: "CC BY-SA 4.0",
      pii_policy: "anonymous_allowed",
      review_mode: "auto_approve",
    },
    claim_form_fields: [
      ...STANDARD_VOLUNTEER_CLAIM_FIELDS,
      {
        key: "priority_dialects",
        label: "投票優先語言（可選 1–3 項）",
        label_en: "Vote Priority Languages (Pick 1–3)",
        type: "multiselect",
        required: true,
        options: [
          { value: "taiwanese", label: "台語（閩南語）", label_en: "Taiwanese Hokkien" },
          { value: "hakka", label: "客語", label_en: "Hakka" },
          { value: "vietnamese", label: "越南語", label_en: "Vietnamese" },
          { value: "indonesian", label: "印尼語", label_en: "Indonesian" },
        ],
      },
    ],
    submission_fields: [],
    extra_metadata: {
      swarm_role: "creator",
      forum_path: "/forum?thread=thread-senior-dialect-poll",
      i18n: {
        en: {
          title: "[Forum Poll] Which 3 Languages Should Lead Our Senior Anti-Fraud Audio Kit?",
          summary:
            "Vote on priority spoken tracks—Taiwanese, Hakka, Vietnamese, or Indonesian—for community centers and home caregivers.",
          time_label: "Open community poll",
          reward_label: "Bounty +100 WP",
          skills_required: ["Multilingual Voice", "Community Care"],
          steps: [
            "Select the top 1–3 languages needed in your community hub",
            "Optionally note voice-recording availability for audio briefs",
            "Verified poll participation earns +100 WP",
          ],
        },
      },
    },
    sort_order: 80,
  },
  {
    id: "post-welcome-privacy",
    schema_version: "1.0.0",
    status: "published",
    issue_slug: "fact-check",
    participation_mode: "forum",
    title: "【置頂交流】公益團體現場在保護案主資料與闢謠時，最常卡在哪一步？",
    summary:
      "蒐集第一線面對假訊息與個資去識別化時的真實瓶頸，由工作小組轉化為標準化開源工具與微任務。",
    cover_image_url: "/images/watermoon/factcheck.jpg",
    effort: {
      time_label: "常態開放討論",
      estimated_minutes: 20,
      cadence: "async_ongoing",
      difficulty: "starter",
    },
    incentive: {
      reward_label: "聲譽累積 +100 WP",
      wp_value: 100,
      reputation_points: 15,
      is_free_ngo_support: false,
    },
    capacity: {
      slots_total: 15,
      slots_claimed: 0,
      allow_multiple_claims_per_actor: true,
      actor_eligibility: ["individual_volunteer", "ngo_organization"],
    },
    skills_required: ["社福前線", "媒體識讀"],
    steps: [
      "以去識別化方式描述現場遇到的數位或假訊息困擾",
      "聯盟工作小組定期將高頻痛點拆解為標準化微任務模板",
      "協助將實務痛點轉化為可供大家共用的開放工具",
    ],
    governance: {
      license: "CC BY-SA 4.0",
      pii_policy: "strict_masked",
      review_mode: "peer_review",
    },
    claim_form_fields: STANDARD_VOLUNTEER_CLAIM_FIELDS,
    submission_fields: [],
    extra_metadata: {
      swarm_role: "verifier",
      forum_path: "/forum?thread=post-welcome-privacy",
      i18n: {
        en: {
          title: "[Pinned Forum] Where Do Frontline Teams Struggle Most with PII & Rumors?",
          summary:
            "Share de-identified frontline bottlenecks around disinformation and beneficiary data protection to shape upcoming micro-tasks.",
          time_label: "Ongoing thread",
          reward_label: "Credit +100 WP",
          skills_required: ["Frontline Ops", "Media Literacy"],
          steps: [
            "Describe a real operational friction point without personal data",
            "Working groups convert common pain points into reusable templates",
            "Help turn frontline lessons into open-source community tools",
          ],
        },
      },
    },
    sort_order: 90,
  },
  {
    id: "wg-ai-fraud-lab",
    schema_version: "1.0.0",
    status: "published",
    issue_slug: "ai-fraud",
    participation_mode: "group",
    title: "AI 詐騙情資拆解實驗室",
    summary:
      "每週三 20:00 線上同步，歡迎資安工程師、法律志工與前線夥伴加入，共同維護去識別化詐騙樣本庫。",
    cover_image_url: "/images/watermoon/ai_fraud.jpg",
    effort: {
      time_label: "每週三 20:00 線上",
      estimated_minutes: 45,
      cadence: "weekly",
      difficulty: "intermediate",
    },
    incentive: {
      reward_label: "長期小組・WP 累計",
      wp_value: 200,
      reputation_points: 30,
      is_free_ngo_support: false,
    },
    capacity: {
      slots_total: 12,
      slots_claimed: 0,
      allow_multiple_claims_per_actor: false,
      actor_eligibility: ["individual_volunteer", "ngo_organization"],
    },
    skills_required: ["AI 資安", "情資研究"],
    steps: [
      "填寫代號與專長申請加入實驗室，審核通過即開通論壇與小組權限",
      "參與每週三 45 分鐘線上同步，共同拆解本週樣本特徵",
      "與跨領域夥伴維護雙受眾防詐急救包版本更新",
    ],
    governance: {
      license: "CC BY-SA 4.0",
      pii_policy: "strict_masked",
      review_mode: "working_group_lead",
    },
    claim_form_fields: STANDARD_VOLUNTEER_CLAIM_FIELDS,
    submission_fields: [],
    extra_metadata: {
      swarm_role: "analyst",
      meeting_schedule: "每週三 20:00",
      i18n: {
        en: {
          title: "AI Fraud Intelligence Lab (Working Group)",
          summary:
            "Weekly Wednesday 20:00 UTC+8 online sync bringing security, legal, and civic contributors together to triage de-identified scam patterns.",
          time_label: "Wed 20:00 Online",
          reward_label: "Standing Group · WP",
          skills_required: ["AI Security", "Threat Research"],
          steps: [
            "Apply with your handle and skills—approved accounts unlock full forum & group access",
            "Join the 45-minute weekly triage sync to review new scam samples",
            "Maintain and publish updates to the dual-audience anti-fraud toolkit",
          ],
        },
      },
    },
    sort_order: 100,
  },
  {
    id: "wg-ngo-privacy-clinic",
    schema_version: "1.0.0",
    status: "published",
    issue_slug: "digital-privacy",
    participation_mode: "group",
    title: "NGO 數位隱私義診團",
    summary:
      "隔週二 19:30 線上駐診，協助資源有限的中小型 NGO 導入防釣魚設定與案主資料去識別化流程。",
    cover_image_url: "/images/watermoon/privacy.jpg",
    effort: {
      time_label: "隔週二 19:30 線上",
      estimated_minutes: 60,
      cadence: "biweekly",
      difficulty: "specialist",
    },
    incentive: {
      reward_label: "駐診貢獻・WP 累計",
      wp_value: 250,
      reputation_points: 35,
      is_free_ngo_support: false,
    },
    capacity: {
      slots_total: 10,
      slots_claimed: 0,
      allow_multiple_claims_per_actor: false,
      actor_eligibility: ["individual_volunteer", "ngo_organization"],
    },
    skills_required: ["系統管理", "個資隱私"],
    steps: [
      "申請加入義診團並熟悉標準駐診檢查表（Checklist）",
      "兩人一組遠端協助預約 NGO 完成基礎資安與表單健檢",
      "所有協助紀錄採去識別化結案，保護受助團體隱私",
    ],
    governance: {
      license: "CC BY-SA 4.0",
      pii_policy: "org_contact_only",
      review_mode: "working_group_lead",
    },
    claim_form_fields: STANDARD_VOLUNTEER_CLAIM_FIELDS,
    submission_fields: [],
    extra_metadata: {
      swarm_role: "medic",
      meeting_schedule: "隔週二 19:30",
      i18n: {
        en: {
          title: "NGO Digital Privacy Clinic (Working Group)",
          summary:
            "Bi-weekly Tuesday 19:30 UTC+8 remote clinic guiding grassroots nonprofits through domain anti-spoofing and PII minimization.",
          time_label: "Bi-weekly Tue 19:30",
          reward_label: "Clinic Group · WP",
          skills_required: ["SysAdmin", "Data Privacy"],
          steps: [
            "Apply to join the clinic roster and review our standard checkup list",
            "Pair with another volunteer to run 45-minute remote NGO checkups",
            "Close each clinic case de-identified to protect nonprofit privacy",
          ],
        },
      },
    },
    sort_order: 110,
  },
  {
    id: "wg-senior-shield",
    schema_version: "1.0.0",
    status: "published",
    issue_slug: "senior-shield",
    participation_mode: "group",
    title: "高齡社區防詐教案組",
    summary:
      "每月第一週六工作坊，設計大字體折頁、家庭通關密語卡與多語有聲教案，開放社區夥伴自由應用。",
    cover_image_url: "/images/watermoon/senior.jpg",
    effort: {
      time_label: "每月第一週六",
      estimated_minutes: 90,
      cadence: "monthly",
      difficulty: "starter",
    },
    incentive: {
      reward_label: "教案共創・WP 累計",
      wp_value: 200,
      reputation_points: 25,
      is_free_ngo_support: false,
    },
    capacity: {
      slots_total: 12,
      slots_claimed: 0,
      allow_multiple_claims_per_actor: false,
      actor_eligibility: ["individual_volunteer", "ngo_organization"],
    },
    skills_required: ["教案設計", "社區推廣"],
    steps: [
      "申請加入月度線上／實體教案共創工作坊",
      "協助測試長輩閱讀流暢度並回饋社區宣導成效",
      "共同發布 CC BY-SA 4.0 教案供社區據點免費下載",
    ],
    governance: {
      license: "CC BY-SA 4.0",
      pii_policy: "anonymous_allowed",
      review_mode: "peer_review",
    },
    claim_form_fields: STANDARD_VOLUNTEER_CLAIM_FIELDS,
    submission_fields: [],
    extra_metadata: {
      swarm_role: "beacon",
      meeting_schedule: "每月第一週六",
      i18n: {
        en: {
          title: "Senior Community Anti-Fraud Guild (Working Group)",
          summary:
            "Monthly first-Saturday workshop crafting large-print flyers, family safe-word cards, and multilingual audio guides.",
          time_label: "1st Saturday Monthly",
          reward_label: "Curriculum Group · WP",
          skills_required: ["Curriculum", "Community Outreach"],
          steps: [
            "Apply to join our monthly online/hybrid co-design workshop",
            "Test readability and low-anxiety framing with older adults",
            "Publish open-licensed kits free for any community center to print",
          ],
        },
      },
    },
    sort_order: 120,
  },
];
