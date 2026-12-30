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
      "拆解 AI 換臉視訊（Deepfake）、變聲與釣魚詐騙，打造民眾與公益團體都能立刻上手的防線。",
    description:
      "結合志工、法律與社福前線力量，建立匿名防詐案例庫與簡單好懂的急救手冊；歡迎理念相同的義工與公益團體直接點選下方任務開始幫忙。",
    tag_label: "威脅等級：極高（優先防禦）",
    tag_tone: "alert",
    cover_image_url: "/images/watermoon/ai_fraud.jpg",
    metrics: [
      { val: "開放參與", lbl: "防詐行動任務", val_en: "Open", lbl_en: "Safety Actions" },
      { val: "志工小隊", lbl: "每週線上交流", val_en: "Weekly Sync", lbl_en: "Friendly Sync" },
      { val: "+50~200 點", lbl: "公益點數回饋", val_en: "+50–200 pts", lbl_en: "Civic Points" },
    ],
    i18n: {
      en: {
        short_label: "AI Voice & Video Scams",
        title: "Stop AI Voice-Clone & Deepfake Scams Together",
        subtitle:
          "Spotting fake video calls, cloned voices, and phishing traps with plain-language guides anyone can use.",
        description:
          "Uniting everyday volunteers, legal helpers, and community teams to turn real scam scripts into simple warnings. Pick an action below to start.",
        tag_label: "Priority Focus",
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
      "協助資源有限的公益團體防範冒名詐騙信、保護服務對象個資與 15 分鐘緊急處理指南。",
    description:
      "針對公益團體最常遇到的假冒勸募信與個資外洩風險，透過簡單的檢查清單與遠端志工協助，快速補強第一線防護。",
    tag_label: "公益團體守護軌道",
    tag_tone: "gold",
    cover_image_url: "/images/watermoon/privacy.jpg",
    metrics: [
      { val: "開放預約", lbl: "團體免費健檢", val_en: "Open", lbl_en: "Free Checkups" },
      { val: "隔週二駐診", lbl: "線上防詐協助", val_en: "Bi-Weekly", lbl_en: "Remote Help" },
      { val: "+300~450 點", lbl: "志工公益點數", val_en: "+300–450 pts", lbl_en: "Helper Points" },
    ],
    i18n: {
      en: {
        short_label: "Digital Privacy",
        title: "Digital Privacy & Beneficiary Data Protection",
        subtitle:
          "Helping grassroots nonprofits prevent spoofed charity emails, protect personal details, and act fast in 15 minutes.",
        description:
          "Simple checklists and paired remote helper checkups built to shield small nonprofits from fake fundraising messages and accidental leaks.",
        tag_label: "Grassroots Nonprofit Track",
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
      "歡迎設計師、社工與多語配音志工一起製作長輩看得輕鬆的圖卡與語音，讓社區據點與家庭都能免費下載使用。",
    tag_label: "社區長輩守護軌道",
    tag_tone: "orange",
    cover_image_url: "/images/watermoon/senior.jpg",
    metrics: [
      { val: "大字體版", lbl: "長輩清晰易讀", val_en: "Large Print", lbl_en: "Easy-to-Read" },
      { val: "4 種語言", lbl: "有聲教案票選", val_en: "4 Languages", lbl_en: "Audio Kit Poll" },
      { val: "+80~500 點", lbl: "設計配音點數", val_en: "+80–500 pts", lbl_en: "Creator Points" },
    ],
    i18n: {
      en: {
        short_label: "Senior Protection",
        title: "Senior Anti-Fraud Protection & Community Kits",
        subtitle:
          "Delivering Stop-Verify-Ask workshops, large-print flyers, and multilingual audio guides for community care centers.",
        description:
          "Inviting designers, caregivers, and multilingual voice volunteers to craft calm, easy-to-read anti-fraud kits free for families.",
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
      "針對 AI 假圖片、偽造公文與社群流言，把大家的辨識經驗整理成全民都能免費轉傳的防詐提醒。",
    tag_label: "媒體識讀共創軌道",
    tag_tone: "sky",
    cover_image_url: "/images/watermoon/factcheck.jpg",
    metrics: [
      { val: "開放共編", lbl: "查核筆記指南", val_en: "Open Notes", lbl_en: "Fact Checks" },
      { val: "免費共享", lbl: "歡迎轉傳使用", val_en: "Free to Share", lbl_en: "Open Resource" },
      { val: "榮譽積分", lbl: "查核貢獻紀錄", val_en: "Trust Score", lbl_en: "Verified Credit" },
    ],
    i18n: {
      en: {
        short_label: "Fact-Checking",
        title: "Disinformation Verification & Media Literacy",
        subtitle:
          "Co-authoring simple checks and shareable debunk cards against AI-generated fake news and social rumors.",
        description:
          "Turning everyday fact-checking wisdom into free, shareable safety cards for families and classrooms.",
        tag_label: "Media Literacy Track",
      },
    },
    is_active: true,
  },
  {
    slug: "global-civic-tech",
    sort_order: 5,
    short_label: "跨國防詐與合作",
    title: "跨國防詐經驗與社區合作網絡",
    subtitle:
      "用公開透明的公益點數紀錄每一次 10 分鐘小任務，串聯跨時區熱心公民與公益夥伴。",
    description:
      "無論是海外社團、在地公益團體或熱心個人，都能透過多語翻譯與簡單任務，跨國聯手防禦新型態詐騙。",
    tag_label: "全球夥伴串聯軌道",
    tag_tone: "emerald",
    cover_image_url: "/images/watermoon/global.jpg",
    metrics: [
      { val: "免費開放", lbl: "跨國多語合作", val_en: "Open Global", lbl_en: "Multilingual" },
      { val: "公開帳本", lbl: "透明不可塗改", val_en: "Public Log", lbl_en: "Transparent" },
      { val: "雙軌攜手", lbl: "個人與團體共享", val_en: "Side by Side", lbl_en: "Citizens × NGOs" },
    ],
    i18n: {
      en: {
        short_label: "Global Cooperation",
        title: "Cross-Border Anti-Fraud & Community Cooperation",
        subtitle:
          "Logging every 10-minute remote action transparently across time zones and languages.",
        description:
          "Connecting everyday volunteers, diaspora groups, and local nonprofits through multilingual safety guides.",
        tag_label: "Global Coalition Track",
      },
    },
    is_active: true,
  },
];

const STANDARD_VOLUNTEER_CLAIM_FIELDS = [
  {
    key: "actor_alias",
    label: "義工代號（公開顯示，可用暱稱）",
    label_en: "Volunteer Nickname (Public Display)",
    type: "text" as const,
    required: true,
    placeholder: "例如：林小光 / 熱心守護員",
    placeholder_en: "e.g., Alex_Civic / NeighborhoodHelper",
    pii_sensitive: false,
  },
  {
    key: "contact_channel",
    label: "聯絡信箱（或常用聯絡方式）",
    label_en: "Contact Email or Preferred Contact",
    type: "text" as const,
    required: true,
    placeholder: "僅供任務通知與審核回覆使用，不會公開",
    placeholder_en: "Used only for task notices — never published",
    pii_sensitive: true,
  },
  {
    key: "pii_pledge",
    label: "我已確認提交內容不包含真實姓名、電話或銀行帳號等個資",
    label_en: "I confirm all submissions leave out real names, phone numbers, and bank details",
    type: "checkbox" as const,
    required: true,
  },
];

const STANDARD_NGO_CLAIM_FIELDS = [
  {
    key: "org_name",
    label: "公益團體／社區據點名稱",
    label_en: "Nonprofit / Community Hub Name",
    type: "text" as const,
    required: true,
    placeholder: "請填寫貴單位全名或簡稱",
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
    label: "方便線上交流的時段",
    label_en: "Preferred Online Session Window",
    type: "select" as const,
    required: true,
    options: [
      { value: "tue_evening", label: "週二晚間 19:30（義診團駐診）", label_en: "Tuesday 19:30 UTC+8 (Clinic)" },
      { value: "wed_evening", label: "週三晚間 20:00（防詐拆解小組）", label_en: "Wednesday 20:00 UTC+8 (Scam Review)" },
      { value: "weekday_afternoon", label: "平日下午（彈性協調）", label_en: "Weekday Afternoon (Flexible)" },
    ],
  },
];

export const SEED_TASK_TEMPLATES: TaskTemplateRecord[] = [
  {
    id: "task-starter-family-safeword",
    schema_version: "1.0.0",
    status: "published",
    issue_slug: "senior-shield",
    participation_mode: "microtask",
    title: "【新手 10 分鐘】把「家庭防詐通關密語」講給 1 位家人聽，回報哪裡最難懂",
    summary:
      "不用任何電腦專長！跟家裡長輩約定一個只有家人知道的暗號，再寫下長輩最容易卡住的一句話，幫我們把宣導卡改得更白話。",
    cover_image_url: "/images/watermoon/senior.jpg",
    effort: {
      time_label: "10 分鐘",
      estimated_minutes: 10,
      cadence: "one_time",
      difficulty: "starter",
    },
    incentive: {
      reward_label: "+80 點",
      wp_value: 80,
      reputation_points: 15,
      is_free_ngo_support: false,
    },
    capacity: {
      slots_total: 30,
      slots_claimed: 0,
      allow_multiple_claims_per_actor: false,
      actor_eligibility: ["individual_volunteer"],
    },
    skills_required: ["免電腦專長", "關心長輩"],
    steps: [
      "和 1 位家中長輩或親友聊聊：如果突然接到急難電話，我們先問哪一個暗號？",
      "記下對方聽不懂、或覺得麻煩的地方（不用寫出真實姓名與暗號本身）",
      "送出簡短回饋（20 字以上），確認後即可獲得 +80 公益點數",
    ],
    governance: {
      license: "CC BY-SA 4.0",
      pii_policy: "anonymous_allowed",
      review_mode: "peer_review",
    },
    claim_form_fields: STANDARD_VOLUNTEER_CLAIM_FIELDS,
    submission_fields: [
      {
        key: "feedback_note",
        label: "家人回饋或建議哪句可以更白話",
        label_en: "What felt confusing or helpful for your family member?",
        type: "textarea",
        required: true,
        validation: { min_length: 10, max_length: 300 },
      },
    ],
    extra_metadata: {
      swarm_role: "creator",
      i18n: {
        en: {
          title: "[10-Min Starter] Test a Family Safe-Word Card With One Loved One",
          summary:
            "No tech skills needed! Agree on a family callback word with a relative, then share what phrasing felt clearest or most confusing.",
          time_label: "10 min",
          reward_label: "+80 pts",
          skills_required: ["No IT Needed", "Family Care"],
          steps: [
            "Chat with one parent, elder, or friend about choosing a family safe word",
            "Note any phrase that sounded confusing (never share the real word or names)",
            "Submit a short note to help improve our free printable card (+80 pts)",
          ],
        },
      },
    },
    sort_order: 1,
  },
  {
    id: "task-starter-scam-vs-165",
    schema_version: "1.0.0",
    status: "published",
    issue_slug: "ai-fraud",
    participation_mode: "microtask",
    title: "【新手 10 分鐘】幫忙分辨 3 則訊息：哪個是真詐騙、哪個是官方防詐宣導？",
    summary:
      "就像做小測驗一樣簡單！幫忙區分「真的詐騙話術」與「警方／新聞的宣導提醒」，讓我們的防詐工具更少誤報。",
    cover_image_url: "/images/watermoon/ai_fraud.jpg",
    effort: {
      time_label: "10 分鐘",
      estimated_minutes: 10,
      cadence: "one_time",
      difficulty: "starter",
    },
    incentive: {
      reward_label: "+80 點",
      wp_value: 80,
      reputation_points: 15,
      is_free_ngo_support: false,
    },
    capacity: {
      slots_total: 30,
      slots_claimed: 0,
      allow_multiple_claims_per_actor: false,
      actor_eligibility: ["individual_volunteer"],
    },
    skills_required: ["免電腦專長", "直覺判斷"],
    steps: [
      "閱讀 3 則已隱藏個資的短訊息範例",
      "標記哪幾句最容易讓人誤判、以為是真的通知",
      "送出您的判斷心得，審核通過即獲得 +80 公益點數",
    ],
    governance: {
      license: "CC BY-SA 4.0",
      pii_policy: "strict_masked",
      review_mode: "peer_review",
    },
    claim_form_fields: STANDARD_VOLUNTEER_CLAIM_FIELDS,
    submission_fields: [
      {
        key: "confusion_note",
        label: "最容易讓人受騙或誤判的一句話（勿含個資）",
        label_en: "Which line looked trickiest to tell apart?",
        type: "textarea",
        required: true,
        validation: { min_length: 10, max_length: 300 },
      },
    ],
    extra_metadata: {
      swarm_role: "scout",
      i18n: {
        en: {
          title: "[10-Min Starter] Tell Apart Real Scams vs Official Safety Advisories",
          summary:
            "As easy as a short quiz! Help separate real scam messages from official alerts so anti-fraud warnings stay accurate.",
          time_label: "10 min",
          reward_label: "+80 pts",
          skills_required: ["No IT Needed", "Common Sense"],
          steps: [
            "Read 3 short pre-anonymized message examples",
            "Note which wording looked most convincing or easy to misread",
            "Submit your short observation to earn +80 pts",
          ],
        },
      },
    },
    sort_order: 2,
  },
  {
    id: "task-starter-voice-redflag",
    schema_version: "1.0.0",
    status: "published",
    issue_slug: "ai-fraud",
    participation_mode: "microtask",
    title: "【新手 5 分鐘】寫下 1 句你或親友遇過最扯的詐騙開場白（免留個資）",
    summary:
      "每多一個真實經驗，就少一個人上當！花 5 分鐘寫下對方怎麼開場、怎麼催你轉帳，系統會自動幫您打碼隱藏個資。",
    cover_image_url: "/images/watermoon/factcheck.jpg",
    effort: {
      time_label: "5 分鐘",
      estimated_minutes: 5,
      cadence: "one_time",
      difficulty: "starter",
    },
    incentive: {
      reward_label: "+50 點",
      wp_value: 50,
      reputation_points: 10,
      is_free_ngo_support: false,
    },
    capacity: {
      slots_total: 40,
      slots_claimed: 0,
      allow_multiple_claims_per_actor: true,
      actor_eligibility: ["individual_volunteer"],
    },
    skills_required: ["免電腦專長", "經驗分享"],
    steps: [
      "回想自己或親友收過的可疑電話、簡訊或 LINE 開場白",
      "用白話寫下對方怎麼騙、你當時為什麼起疑心（請勿填姓名電話）",
      "送出後通過審核即可獲得 +50 公益點數",
    ],
    governance: {
      license: "CC BY-SA 4.0",
      pii_policy: "strict_masked",
      review_mode: "peer_review",
    },
    claim_form_fields: STANDARD_VOLUNTEER_CLAIM_FIELDS,
    submission_fields: [
      {
        key: "opening_line",
        label: "詐騙開場白與你起疑心的關鍵（勿含真實個資）",
        label_en: "Scam opening line and what tipped you off (no personal info)",
        type: "textarea",
        required: true,
        validation: { min_length: 10, max_length: 300 },
      },
    ],
    extra_metadata: {
      swarm_role: "beacon",
      i18n: {
        en: {
          title: "[5-Min Starter] Share 1 Scam Opening Line You Encountered (Anonymous)",
          summary:
            "Every shared experience helps someone else spot the trap. Write down how the scammer opened the message—no personal info needed.",
          time_label: "5 min",
          reward_label: "+50 pts",
          skills_required: ["No IT Needed", "Life Experience"],
          steps: [
            "Recall a suspicious call, text, or chat opener you or a friend received",
            "Write plainly what made it suspicious (leave out real names or numbers)",
            "Submit to warn others and earn +50 pts upon review",
          ],
        },
      },
    },
    sort_order: 3,
  },
  {
    id: "task-ai-script-audit",
    schema_version: "1.0.0",
    status: "published",
    issue_slug: "ai-fraud",
    participation_mode: "microtask",
    title: "幫忙看 5 則已隱藏個資的 AI 投資詐騙截圖，找出話術破綻",
    summary:
      "閱讀已隱藏姓名與電話的詐騙對話範例，標出對方催促匯款或冒充親友的語句，幫助我們更新免費防詐手冊。",
    cover_image_url: "/images/watermoon/ai_fraud.jpg",
    effort: {
      time_label: "30–45 分鐘",
      estimated_minutes: 40,
      cadence: "one_time",
      difficulty: "starter",
    },
    incentive: {
      reward_label: "+180 點",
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
    skills_required: ["防詐觀察", "文字整理"],
    steps: [
      "打開已自動隱藏真實個資的 5 則詐騙對話範例",
      "勾選或標出對話中讓人起疑、催促匯款的句子",
      "寫下 200 字以內的提醒重點，審核通過即獲得 180 點",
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
        label: "勾選你看到的誘導話術類型",
        label_en: "Tag Observed Manipulation Tactics",
        type: "multiselect",
        required: true,
        options: [
          { value: "voice_clone", label: "AI 變聲急難借錢", label_en: "AI Voice-Clone Emergency Call" },
          { value: "deepfake_video", label: "假視訊斷線改文字", label_en: "Fake Video Drop-to-Text" },
          { value: "fake_charity", label: "假冒社福勸募連結", label_en: "Spoofed Charity Appeal" },
          { value: "urgency_pressure", label: "限時匯款心理施壓", label_en: "Urgent Transfer Pressure" },
        ],
      },
      {
        key: "defense_summary",
        label: "給民眾的破綻提醒（200 字以內）",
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
          title: "Review 5 Redacted AI Investment Scam Transcripts",
          summary:
            "Read sample scam chats with personal details removed, mark pressure tactics, and help update our free public anti-fraud guide.",
          time_label: "30–45 min",
          reward_label: "+180 pts",
          skills_required: ["Scam Spotting", "Writing"],
          steps: [
            "Review the 5 sample transcripts (personal info already hidden)",
            "Mark manipulation cues and urgency triggers",
            "Submit a short red-flag summary for review (+180 pts)",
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
    title: "協助中小型社福團體檢查「防冒名詐騙信」設定",
    summary:
      "遠端協助公益機構檢查官方信箱防護設定，防止詐騙集團冒用團體名義寄出假勸募詐騙信。",
    cover_image_url: "/images/watermoon/privacy.jpg",
    effort: {
      time_label: "每週 2 小時",
      estimated_minutes: 120,
      cadence: "weekly",
      difficulty: "specialist",
    },
    incentive: {
      reward_label: "+450 點",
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
    skills_required: ["資訊協助", "信箱防詐騙設定"],
    steps: [
      "與義診團配對提出健檢需求的中小型公益團體",
      "檢查官方信箱防冒名設定，整理白話修正建議清單",
      "於線上協助確認設定完成，結案獲得 450 點",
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
        label: "熟悉的網站／信箱管理平台",
        label_en: "Familiar Website / Email Platforms",
        type: "multiselect",
        required: true,
        options: [
          { value: "cloudflare", label: "Cloudflare 網域管理", label_en: "Cloudflare" },
          { value: "google_workspace", label: "Google 企業信箱", label_en: "Google Workspace" },
          { value: "m365", label: "Microsoft 企業信箱", label_en: "Microsoft Business Email" },
        ],
      },
    ],
    submission_fields: [
      {
        key: "audit_checklist",
        label: "健檢完成項目勾選",
        label_en: "Checkup Completion Checklist",
        type: "checklist",
        required: true,
        options: [
          { value: "spf", label: "已檢查寄信來源驗證（SPF）", label_en: "Checked sender verification (SPF)" },
          { value: "dkim", label: "已檢查信件防偽簽章（DKIM）", label_en: "Checked email signing (DKIM)" },
          { value: "dmarc", label: "已啟用冒名信件攔截通知（DMARC）", label_en: "Enabled spoofed-email protection (DMARC)" },
        ],
      },
    ],
    extra_metadata: {
      swarm_role: "medic",
      clinic_schedule: "隔週二 19:30",
      i18n: {
        en: {
          title: "Help Small Nonprofits Set Up Anti-Spoofing Email Protection",
          summary:
            "Pair remotely with small charities to harden official email settings and block scammers from sending fake donation emails.",
          time_label: "2 hrs / week",
          reward_label: "+450 pts",
          skills_required: ["IT Volunteer", "Email Safety"],
          steps: [
            "Pair with a grassroots nonprofit requesting an email checkup",
            "Inspect email anti-spoofing settings and list simple fixes",
            "Confirm protection is active during the remote session (+450 pts)",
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
    title: "製作「假視訊 3 步驟辨識」長輩大字體社區折頁",
    summary:
      "把「停、查、問」防詐重點排成高對比、好閱讀的大字體 A4 折頁，讓社區關懷據點免費列印。",
    cover_image_url: "/images/watermoon/senior.jpg",
    effort: {
      time_label: "專案 4 小時",
      estimated_minutes: 240,
      cadence: "one_time",
      difficulty: "intermediate",
    },
    incentive: {
      reward_label: "+500 點",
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
    skills_required: ["設計", "大字排版"],
    steps: [
      "使用清晰高對比配色與至少 16pt 大字體排版",
      "預留社區據點聯絡欄與「家庭通關密語」手寫格",
      "提交可編輯檔與列印用 PDF（開放免費共享）",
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
        label: "可編輯原始檔連結（Figma / Canva / 雲端）",
        label_en: "Editable Source URL (Figma / Canva / Cloud)",
        type: "url",
        required: true,
      },
    ],
    extra_metadata: {
      swarm_role: "creator",
      accessibility_standard: "high_contrast_16pt",
      min_font_pt: 16,
      i18n: {
        en: {
          title: "Design an A4 Large-Print '3-Step Fake Video Check' Community Flyer",
          summary:
            "Turn Stop-Verify-Ask guidance into high-contrast 16pt+ printable flyers for older adults and local community hubs.",
          time_label: "4-hr project",
          reward_label: "+500 pts",
          skills_required: ["Design", "Readable Layout"],
          steps: [
            "Use high-contrast colors and 16pt+ large body text",
            "Include a blank family safe-word box and local hub contact area",
            "Deliver print PDF + editable source as a free open resource (+500 pts)",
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
    title: "【團體免費申請】中小型公益團體防釣魚與個資保護實作課",
    summary:
      "歡迎社福、兒少與高齡團體以整團名義報名，安排 90 分鐘線上檢查與日常防詐處理指南。",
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
    skills_required: ["公益團體", "團隊報名"],
    steps: [
      "由貴單位聯絡人填寫申請並選擇方便上線的時段",
      "完成團體信箱防冒名檢查與受騙緊急應變演練",
      "成為理念同行夥伴，免費取得最新防詐提醒與教材",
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
          title: "[NGO Package] Free Anti-Phishing & Client Privacy Workshop",
          summary:
            "Grassroots welfare, youth, and senior nonprofits can request a free 90-minute remote checkup and simple response guide.",
          time_label: "90-min session",
          reward_label: "Free Coalition Support",
          skills_required: ["NGO Teams", "Partner Onboarding"],
          steps: [
            "Submit your organization contact and preferred remote session slot",
            "Walk through email anti-spoofing checks and client privacy basics",
            "Receive ongoing alliance alerts and free open-licensed guides",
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
    title: "【跨國團體共創】多語言假訊息查核與防詐教材聯盟",
    summary:
      "歡迎海外社團、社區組織與在地公益團體串聯，一起翻譯並確認跨國 AI 詐騙手法。",
    cover_image_url: "/images/watermoon/global.jpg",
    effort: {
      time_label: "雙週線上彈性協作",
      estimated_minutes: 90,
      cadence: "biweekly",
      difficulty: "intermediate",
    },
    incentive: {
      reward_label: "團體共享點數池",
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
    skills_required: ["跨國合作", "多語翻譯"],
    steps: [
      "登記貴組織所在地區與主要服務語言社群",
      "把當地常見的新詐騙手法匿名分享並互相翻譯",
      "將防詐圖卡與教材免費開放給各地社區使用",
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
          title: "[NGO Co-Creation] Cross-Border Rumor Check & Multilingual Guide Hub",
          summary:
            "Welcoming international nonprofits and community groups to co-translate and cross-check emerging AI scam scripts.",
          time_label: "Bi-weekly async",
          reward_label: "Shared Org Points Pool",
          skills_required: ["Global NGOs", "Localization"],
          steps: [
            "Register your region and core community languages",
            "Share regional AI scam patterns anonymously and translate together",
            "Co-publish free open toolkits across local communities",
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
    title: "【討論區整理】LINE 視訊 5 秒斷線改傳語音：AI 變聲破綻集合",
    summary:
      "一起蒐集假冒親友聲音的常見破綻與回撥查證問法，歡迎留下隱藏個資的觀察經驗。",
    cover_image_url: "/images/watermoon/ai_fraud.jpg",
    effort: {
      time_label: "討論區開放留言",
      estimated_minutes: 30,
      cadence: "async_ongoing",
      difficulty: "starter",
    },
    incentive: {
      reward_label: "獎勵 +200 點",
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
    skills_required: ["生活觀察", "經驗分享"],
    steps: [
      "先看看討論區已整理的破綻清單，避免重複張貼",
      "補充你注意到的背景雜音、講話卡頓或奇怪話術（勿留真實個資）",
      "經小組採納寫入新版防詐手冊即可獲得 200 點",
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
        label: "隱藏個資後的話術與破綻觀察",
        label_en: "Redacted Red-Flag Observation",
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
          title: "[Forum Thread] 5-Second Video Drop to Cloned Voice: AI Scam Red Flags",
          summary:
            "Crowd-sourcing voice-cloning warning signs and callback verification questions for our free citizen handbook.",
          time_label: "Open forum thread",
          reward_label: "Reward +200 pts",
          skills_required: ["Observation", "Community Sharing"],
          steps: [
            "Read existing forum indicators to avoid duplicate entries",
            "Share audio clues or suspicious scripts (no personal data)",
            "Earn +200 pts when adopted into the public handbook",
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
    title: "【共同修訂】公益團體遇見假捐款網站與釣魚信之 15 分鐘處理步驟",
    summary:
      "一起完善社福團體遭冒名勸募時的快速檢舉下架、官網澄清與保護捐款人檢查表。",
    cover_image_url: "/images/watermoon/privacy.jpg",
    effort: {
      time_label: "討論區共同編輯",
      estimated_minutes: 45,
      cadence: "async_ongoing",
      difficulty: "intermediate",
    },
    incentive: {
      reward_label: "獎勵 +300 點",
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
    skills_required: ["團體營運", "文字把關"],
    steps: [
      "閱讀草案中的緊急通報與 165 報案步驟",
      "補充好用的澄清聲明範本或社群提醒圖卡建議",
      "建議納入正式指南後獲得 300 點並記錄貢獻",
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
          title: "[Forum Co-Edit] 15-Minute Response Guide for Fake Charity Phishing",
          summary:
            "Co-authoring rapid takedown steps, public donor notices, and checklists when scammers spoof grassroots nonprofits.",
          time_label: "Open co-edit",
          reward_label: "Reward +300 pts",
          skills_required: ["NGO Ops", "Editing"],
          steps: [
            "Review Section 3 crisis notice and takedown flow in draft v1.2",
            "Suggest clear donor alerts or urgent social clarification templates",
            "Earn +300 pts and credit when merged into the open playbook",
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
    title: "【投票】下一批長輩防詐 3 分鐘有聲提醒，先錄哪三種語言？",
    summary:
      "包含台語、客語、越南語與印尼語照護者版本，歡迎前線社工與家人投票並登記配音。",
    cover_image_url: "/images/watermoon/senior.jpg",
    effort: {
      time_label: "開放投票中",
      estimated_minutes: 15,
      cadence: "one_time",
      difficulty: "starter",
    },
    incentive: {
      reward_label: "獎勵 +100 點",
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
    skills_required: ["免電腦專長", "多語配音"],
    steps: [
      "選出你家裡或社區長輩最需要的語言",
      "會說台／客／越／印語的朋友也可以勾選願意幫忙錄音",
      "完成有效建議並審核通過可獲 100 點",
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
          title: "[Forum Poll] Which 3 Languages Should Lead Our Senior Audio Safety Kit?",
          summary:
            "Vote on priority spoken tracks—Taiwanese, Hakka, Vietnamese, or Indonesian—for community centers and home caregivers.",
          time_label: "Open community poll",
          reward_label: "Reward +100 pts",
          skills_required: ["No IT Needed", "Multilingual Voice"],
          steps: [
            "Select the top 1–3 languages needed in your community hub",
            "Optionally note voice-recording availability for audio briefs",
            "Verified poll participation earns +100 pts",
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
    title: "【置頂交流】公益團體保護資料與澄清假消息時，最常卡在哪一步？",
    summary:
      "蒐集第一線面對假消息與保護個案隱私的真實難題，由志工夥伴一起整理成免費小工具與簡單任務。",
    cover_image_url: "/images/watermoon/factcheck.jpg",
    effort: {
      time_label: "常態開放討論",
      estimated_minutes: 20,
      cadence: "async_ongoing",
      difficulty: "starter",
    },
    incentive: {
      reward_label: "榮譽累積 +100 點",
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
    skills_required: ["社福前線", "生活觀察"],
    steps: [
      "不留真實姓名與個資，寫下現場遇到的困擾",
      "志工團隊會定期把常見難題拆成簡單好做的防詐小任務",
      "一起把第一線經驗變成大家都能免費使用的工具",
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
          title: "[Pinned Forum] Where Do Frontline Teams Struggle Most with Privacy & Rumors?",
          summary:
            "Share everyday frontline challenges around rumors and protecting client privacy to shape upcoming beginner-friendly tasks.",
          time_label: "Ongoing thread",
          reward_label: "Reward +100 pts",
          skills_required: ["Frontline Experience", "Media Literacy"],
          steps: [
            "Describe a real friction point without sharing personal data",
            "Our team turns common pain points into simple starter tasks",
            "Help turn frontline lessons into free community guides",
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
    title: "AI 詐騙拆解實驗室",
    summary:
      "每週三 20:00 線上聚會，歡迎關心防詐的志工、法律與前線夥伴一起整理最新詐騙手法。",
    cover_image_url: "/images/watermoon/ai_fraud.jpg",
    effort: {
      time_label: "每週三 20:00 線上",
      estimated_minutes: 45,
      cadence: "weekly",
      difficulty: "intermediate",
    },
    incentive: {
      reward_label: "長期小隊・點數累計",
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
    skills_required: ["防詐觀察", "資料整理"],
    steps: [
      "留下稱呼與想幫忙的方向申請加入，通過即可參加聚會",
      "參加每週三 45 分鐘線上交流，一起看本週新出現的詐騙手法",
      "協力更新給一般民眾與公益團體的免費防詐手冊",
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
          title: "AI Fraud Breakdown Lab (Action Group)",
          summary:
            "Weekly Wednesday 20:00 UTC+8 online sync bringing everyday volunteers, legal helpers, and frontline partners together to review new scams.",
          time_label: "Wed 20:00 Online",
          reward_label: "Standing Group · pts",
          skills_required: ["Scam Analysis", "Research"],
          steps: [
            "Apply with your nickname and interests to join the group",
            "Join our 45-minute weekly online sync to review new scam samples",
            "Help keep our free public anti-fraud guides up to date",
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
      "隔週二 19:30 線上駐診，幫助資源有限的中小型公益團體設定防釣魚信與保護個案資料。",
    cover_image_url: "/images/watermoon/privacy.jpg",
    effort: {
      time_label: "隔週二 19:30 線上",
      estimated_minutes: 60,
      cadence: "biweekly",
      difficulty: "specialist",
    },
    incentive: {
      reward_label: "駐診貢獻・點數累計",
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
    skills_required: ["資訊協助", "隱私保護"],
    steps: [
      "申請加入義診團並看懂簡單的健檢勾選表",
      "兩人一組遠端協助預約的公益團體完成基礎防詐檢查",
      "所有紀錄都會隱藏個資，保護受助團體隱私",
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
          title: "NGO Digital Privacy Clinic (Action Group)",
          summary:
            "Bi-weekly Tuesday 19:30 UTC+8 remote clinic guiding grassroots nonprofits through anti-spoofing email setup and privacy basics.",
          time_label: "Bi-weekly Tue 19:30",
          reward_label: "Clinic Group · pts",
          skills_required: ["IT Volunteer", "Data Privacy"],
          steps: [
            "Apply to join the clinic team and review our simple checklist",
            "Pair with another volunteer for 45-minute remote NGO checkups",
            "Keep all clinic notes anonymized to protect nonprofit privacy",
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
      "每月第一週六工作坊，一起設計大字體折頁、家庭通關密語卡與多語有聲提醒，供社區免費下載。",
    cover_image_url: "/images/watermoon/senior.jpg",
    effort: {
      time_label: "每月第一週六",
      estimated_minutes: 90,
      cadence: "monthly",
      difficulty: "starter",
    },
    incentive: {
      reward_label: "教案共創・點數累計",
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
    skills_required: ["教材設計", "社區分享"],
    steps: [
      "申請加入每月一次的線上／實體教案交流",
      "幫忙試讀檢查字體大小與長輩是否一看就懂",
      "把完成的教材免費開放給所有社區據點下載列印",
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
          title: "Senior Community Anti-Fraud Guild (Action Group)",
          summary:
            "Monthly first-Saturday workshop crafting large-print flyers, family safe-word cards, and multilingual audio guides.",
          time_label: "1st Saturday Monthly",
          reward_label: "Curriculum Group · pts",
          skills_required: ["Guide Design", "Community Outreach"],
          steps: [
            "Apply to join our monthly online/hybrid co-design workshop",
            "Test readability and reassuring wording with older adults",
            "Publish free guides for any community center to print",
          ],
        },
      },
    },
    sort_order: 120,
  },
];
