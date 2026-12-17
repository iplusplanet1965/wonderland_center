import type { ForumThreadSummary, WorkingGroupSummary } from "@/types/forum";
import type { VolunteerTaskSummary } from "@/types/volunteer";

export interface ImpactMetric {
  id: string;
  value: string;
  valueEn: string;
  unit: string;
  unitEn: string;
  label: string;
  labelEn: string;
  sublabel: string;
  sublabelEn: string;
  tone: "navy" | "teal" | "crimson" | "coral";
}

export const IMPACT_METRICS: ImpactMetric[] = [
  {
    id: "partners",
    value: "邀請締盟中",
    valueEn: "Inviting",
    unit: "開放申請",
    unitEn: "Open",
    label: "NGO 聯盟夥伴網絡",
    labelEn: "NGO Alliance Partner Network",
    sublabel: "首波公益團體正值邀請締盟與接受申請階段（尚未正式簽約）",
    sublabelEn: "Founding NGOs currently being invited & applications open (pre-MOU)",
    tone: "navy",
  },
  {
    id: "volunteers",
    value: "核准申請中",
    valueEn: "In Review",
    unit: "開放報名",
    unitEn: "Open",
    label: "跨領域義工招募與審核",
    labelEn: "Cross-Disciplinary Volunteer Enrollment",
    sublabel: "義工報名與任務認領均進入資格核准申請流程",
    sublabelEn: "Volunteer registrations & mission claims currently under review",
    tone: "teal",
  },
  {
    id: "scams-analyzed",
    value: "收件驗證中",
    valueEn: "Pilot Open",
    unit: "試點情資",
    unitEn: "Pilot",
    label: "AI 詐騙手法去識別情資庫",
    labelEn: "De-Identified AI Scam Threat Library",
    sublabel: "開放匿名樣本通報，持續彙整與協作驗證中",
    sublabelEn: "Open for anonymous sample intake & collaborative verification",
    tone: "crimson",
  },
  {
    id: "points-circulated",
    value: "帳本已上線",
    valueEn: "Ledger Live",
    unit: "WP 系統",
    unitEn: "WP Core",
    label: "雙邊共用公益點數系統",
    labelEn: "Bilateral Civic Points Ledger",
    sublabel: "D1 不可變複式帳本已就緒，依核准貢獻正式計點",
    sublabelEn: "Immutable D1 double-entry ledger ready; credits issue upon approval",
    tone: "coral",
  },
];

export interface QuickStationCard {
  id: string;
  tag: string;
  tagEn: string;
  severity: "alert" | "guide" | "action";
  title: string;
  titleEn: string;
  description: string;
  descriptionEn: string;
  meta: string;
  metaEn: string;
  ctaLabel: string;
  ctaLabelEn: string;
  href: string;
}

export const AI_FRAUD_QUICK_STATION: QuickStationCard[] = [
  {
    id: "latest-alert",
    tag: "高風險警報・本週激增",
    tagEn: "Critical Alert · Surging This Week",
    severity: "alert",
    title: "假冒社福勸募＋AI 語音克隆急難借錢",
    titleEn: "Fake Charity Appeals & AI Voice-Clone Emergency Calls",
    description:
      "詐騙集團截取公開受訪或社群 10 秒語音，結合偽造視訊致電家屬與捐款人要求即時轉帳或買點數卡。",
    descriptionEn:
      "Scammers clone 10-second public audio clips and pair them with synthetic video to pressure relatives and donors into urgent transfers.",
    meta: "更新：2026-12-16・創始試點情資持續收件驗證中",
    metaEn: "Updated 2026-12-16 · Pilot threat intake & verification open",
    ctaLabel: "查看手法拆解與話術特徵",
    ctaLabelEn: "Inspect Scam Script Breakdown",
    href: "/issues/ai-security-anti-fraud#scam-patterns",
  },
  {
    id: "self-check",
    tag: "3 分鐘自保工具",
    tagEn: "3-Minute Self-Defense Kit",
    severity: "guide",
    title: "防詐快速自測與「停、查、問」急救包",
    titleEn: "Rapid Anti-Fraud Self-Check & Stop-Verify-Ask Toolkit",
    description:
      "內含 6 題深偽視訊／釣魚連結自測清單、長輩大字體家庭通關密語卡，以及遭遇可疑轉帳後的 165 黃金處置 SOP。",
    descriptionEn:
      "Includes a 6-point deepfake/phishing risk scorer, large-print family safe-word card, and emergency hotline SOP.",
    meta: "適用：一般民眾、家庭照顧者與社區志工",
    metaEn: "For citizens, caregivers, and community volunteers",
    ctaLabel: "開啟急救包與自測清單",
    ctaLabelEn: "Open Self-Check & Toolkit",
    href: "/issues/ai-security-anti-fraud#toolkit",
  },
  {
    id: "submit-sample",
    tag: "匿名去識別貢獻",
    tagEn: "Anonymous De-Identified Submission",
    severity: "action",
    title: "我要提供可疑 AI 詐騙案例",
    titleEn: "Submit a Suspicious AI Scam Sample",
    description:
      "遇到可疑深偽視訊、怪異 AI 語音或釣魚網站？30 秒匿名提交特徵，系統自動偵測並遮罩個資，經審核再得點數獎勵。",
    descriptionEn:
      "Encountered synthetic voice calls or fake charity links? Share patterns anonymously in 30s with automatic PII redaction.",
    meta: "全程 PII 自動去識別檢查・驗證通過 +150 WP",
    metaEn: "Built-in PII auto-redaction · +150 WP upon verification",
    ctaLabel: "立即前往安全通報",
    ctaLabelEn: "Submit Safe Report Now",
    href: "/report-scam",
  },
];

export const FEATURED_FORUM_THREADS: ForumThreadSummary[] = [
  {
    id: "thread-ai-voice-clone",
    board: "ai_security",
    postType: "scam_report",
    title: "【已驗證拆解】LINE 視訊 5 秒斷線改傳語音：AI 聲音克隆話術與辨識破綻整理",
    titleEn: "[Verified Breakdown] 5-Second Video Drop to Cloned Voice: AI Scam Red Flags",
    excerpt:
      "整理常見 AI 語音與深偽視訊詐騙特徵：刻意製造網路延遲、迴避即時側臉動作、要求使用特定第三方投資 App 驗證（試點範本）。",
    excerptEn:
      "Synthesizing common synthetic voice & video scam indicators: staged connection lag, avoiding side-profile turns, and pushing third-party transfer apps (pilot sample).",
    authorName: "水月道場防詐編輯組",
    authorNameEn: "Haven of Hope Editorial",
    authorOrg: "AI 防詐情資工作小組（籌組招募中）",
    authorOrgEn: "AI Threat-Intel Working Group (Recruiting)",
    tags: ["AI 語音克隆", "深偽視訊", "一般民眾"],
    tagsEn: ["Voice Cloning", "Deepfake Video", "Citizens"],
    issueSlug: "ai-security-anti-fraud",
    replyCount: 34,
    bountyPoints: 200,
    verified: true,
    pinned: true,
    createdAt: "2026-12-15T09:30:00Z",
  },
  {
    id: "post-welcome-privacy",
    board: "privacy_needs",
    postType: "discussion",
    title: "【置頂交流】公益團體現場在保護案主資料時，最常卡在哪一步？",
    titleEn: "[Pinned] Where Do Frontline NGOs Struggle Most When Protecting Beneficiary Data?",
    excerpt:
      "歡迎人權、病人自主、身心障礙與兒少福利領域的夥伴分享第一線實務痛點（如志工交接、外部表單與 AI 會議紀錄去識別化）。",
    excerptEn:
      "Share frontline challenges across human rights, healthcare, and welfare teams—from volunteer handoffs and intake forms to AI meeting redaction.",
    authorName: "水月道場・希望之園",
    authorNameEn: "Haven of Hope Team",
    authorOrg: "聯盟秘書處",
    authorOrgEn: "Alliance Secretariat",
    tags: ["數位隱私", "NGO 實務", "去識別化"],
    tagsEn: ["Digital Privacy", "NGO Ops", "De-Identification"],
    issueSlug: "digital-privacy-data-sovereignty",
    replyCount: 27,
    verified: true,
    pinned: true,
    createdAt: "2026-12-14T12:00:00Z",
  },
  {
    id: "thread-ngo-phishing-sop",
    board: "ai_security",
    postType: "co_edit",
    title: "【共筆提案】中小型 NGO 面對假冒捐款平台與生成式釣魚信件的 15 分鐘應變 SOP v1.2",
    titleEn: "[Co-Edit] 15-Minute Incident Response SOP v1.2 for Fake Charity Phishing",
    excerpt:
      "邀請有資安或公關危機處理經驗的夥伴審閱第 3 節「受影響捐款人通知範本」與 DNS DMARC 強制設定檢核表。",
    excerptEn:
      "Seeking security and crisis-comms reviewers for Section 3 (donor notification templates) and our DNS DMARC enforcement checklist.",
    authorName: "水月道場資安籌備組",
    authorNameEn: "Haven of Hope Security Team",
    authorOrg: "NGO 資安共筆組（邀請締盟共筆中）",
    authorOrgEn: "NGO Security Co-Edit Track (Inviting Reviewers)",
    tags: ["NGO 資安", "SOP 共筆", "DMARC"],
    tagsEn: ["NGO Security", "SOP Co-Edit", "DMARC"],
    issueSlug: "ai-security-anti-fraud",
    replyCount: 18,
    bountyPoints: 300,
    verified: true,
    createdAt: "2026-12-13T16:40:00Z",
  },
  {
    id: "thread-senior-dialect-poll",
    board: "co_action",
    postType: "poll",
    title: "【議題投票】下一批高齡防詐 3 分鐘有聲教案，優先錄製哪三種語言版本？",
    titleEn: "[Community Poll] Which 3 Languages Should Lead Our Next Senior Anti-Fraud Audio Kit?",
    excerpt:
      "社區據點回饋文字海報閱讀吃力，擬優先推出台語、客語、越南語與印尼語音檔，歡迎第一線社工與長照志工投票。",
    excerptEn:
      "Community centers requested audio guides over dense posters. Vote on priority tracks: Taiwanese, Hakka, Vietnamese, or Indonesian.",
    authorName: "高齡防詐教案籌備組（招募中）",
    authorNameEn: "Senior Safety Curriculum Group (Recruiting)",
    tags: ["高齡防詐", "多語教案", "社群投票"],
    tagsEn: ["Senior Safety", "Multilingual", "Community Poll"],
    issueSlug: "senior-anti-fraud-protection",
    replyCount: 41,
    bountyPoints: 100,
    verified: false,
    createdAt: "2026-12-12T08:15:00Z",
  },
];

export const FEATURED_WORKING_GROUPS: WorkingGroupSummary[] = [
  {
    id: "wg-ai-fraud-lab",
    name: "AI 詐騙情資拆解實驗室",
    nameEn: "AI Fraud Intelligence Lab",
    focusArea: "AI 資訊安全與防詐",
    focusAreaEn: "AI Security & Anti-Fraud",
    description: "每週彙整匿名通報樣本、驗證深偽特徵並發布雙受眾預警簡報。",
    descriptionEn:
      "Triages anonymous scam samples weekly, verifies deepfake indicators, and publishes dual-audience alerts.",
    memberCount: 0,
    openTasks: 7,
    issueSlug: "ai-security-anti-fraud",
    cadence: "每週三 20:00 線上同步（籌組中）",
    cadenceEn: "Wednesdays 20:00 (UTC+8) Online Sync (Forming)",
    status: "RECRUITING",
  },
  {
    id: "wg-ngo-privacy-clinic",
    name: "NGO 數位隱私義診團",
    nameEn: "NGO Digital Privacy Clinic",
    focusArea: "數位隱私與資料主權",
    focusAreaEn: "Digital Privacy & Sovereignty",
    description: "協助資源有限的公益團體導入最小權限、表單去識別與郵件防偽設定。",
    descriptionEn:
      "Helps resource-constrained NGOs deploy least-privilege access, intake redaction, and DMARC anti-spoofing.",
    memberCount: 0,
    openTasks: 5,
    issueSlug: "digital-privacy-data-sovereignty",
    cadence: "隔週二 19:30 線上駐診（籌組中）",
    cadenceEn: "Bi-weekly Tuesdays 19:30 Online Clinic (Forming)",
    status: "RECRUITING",
  },
  {
    id: "wg-senior-shield",
    name: "高齡社區防詐教案組",
    nameEn: "Senior Community Anti-Fraud Guild",
    focusArea: "高齡防詐守護",
    focusAreaEn: "Senior Anti-Fraud Protection",
    description: "設計大字體卡片、情境模擬劇本與多語語音衛教，落地社區關懷據點。",
    descriptionEn:
      "Crafts large-print cards, role-play scripts, and multilingual audio kits for local senior care hubs.",
    memberCount: 0,
    openTasks: 6,
    issueSlug: "senior-anti-fraud-protection",
    cadence: "每月第一週六工作坊（招募核准中）",
    cadenceEn: "First Saturday Monthly Workshop (Recruiting)",
    status: "RECRUITING",
  },
];

export const PREVIEW_VOLUNTEER_TASKS: VolunteerTaskSummary[] = [
  {
    id: "task-ai-script-audit",
    title: "拆解 5 則最新 AI 投資詐騙對話截圖（已完成去識別）",
    titleEn: "Annotate 5 De-Identified AI Investment Scam Transcripts",
    organization: "AI 詐騙情資拆解實驗室",
    organizationEn: "AI Fraud Intelligence Lab",
    summary: "標註話術轉折點、誘騙手法分類並撰寫 150 字民眾提醒摘要。",
    summaryEn:
      "Tag manipulation pivot points, classify scam tactics, and write a concise 150-word public warning summary.",
    issueSlug: "ai-security-anti-fraud",
    mode: "remote",
    commitment: "micro_30m",
    estimatedHours: "30–45 分鐘",
    estimatedHoursEn: "30–45 min",
    skills: ["AI 資安", "內容寫作"],
    skillsEn: ["AI Security", "Writing"],
    rewardPoints: 180,
    spotsLeft: 6,
    urgent: true,
  },
  {
    id: "task-ngo-dmarc-clinic",
    title: "協助 2 家中小型社福團體檢視 SPF/DKIM/DMARC 防釣魚設定",
    titleEn: "Audit SPF/DKIM/DMARC Anti-Spoofing DNS for 2 Grassroots NGOs",
    organization: "NGO 數位隱私義診團",
    organizationEn: "NGO Digital Privacy Clinic",
    summary: "透過 45 分鐘線上配對健檢，防止詐騙集團冒用 NGO 網域寄發假勸募信。",
    summaryEn:
      "Run a 45-minute paired checkup preventing scammers from spoofing charity domains for fake fundraising emails.",
    issueSlug: "ai-security-anti-fraud",
    mode: "remote",
    commitment: "weekly_2_4h",
    estimatedHours: "每週 2 小時",
    estimatedHoursEn: "2 hrs / week",
    skills: ["AI 資安", "DNS / 系統"],
    skillsEn: ["AI Security", "DNS / Systems"],
    rewardPoints: 450,
    spotsLeft: 3,
    urgent: true,
  },
  {
    id: "task-senior-large-print",
    title: "排版「深偽視訊 3 步驟辨識」A4 雙面大字體社區折頁",
    titleEn: "Design an A4 Large-Print '3-Step Deepfake Check' Community Flyer",
    organization: "高齡社區防詐教案組",
    organizationEn: "Senior Community Anti-Fraud Guild",
    summary: "符合 WCAG 2.1 AA 高對比與 16pt 以上大字規範，供受邀締盟之社區關懷據點免費印製。",
    summaryEn:
      "Follow WCAG 2.1 AA high-contrast and 16pt+ typography standards for free printing across invited community care hubs.",
    issueSlug: "senior-anti-fraud-protection",
    mode: "remote",
    commitment: "project",
    estimatedHours: "專案 4 小時",
    estimatedHoursEn: "4-hr project",
    skills: ["設計", "無障礙排版"],
    skillsEn: ["Design", "Accessibility"],
    rewardPoints: 500,
    spotsLeft: 2,
  },
];

export const POINTS_BRIDGE_STEPS = [
  {
    step: "01",
    title: "投入公益貢獻",
    titleEn: "Contribute Impact",
    subtitle: "Contribute",
    description:
      "認領遠端微任務、參與防詐情資共筆、匿名提供有效詐騙樣本，或協助 NGO 完成資安健檢。",
    descriptionEn:
      "Claim remote micro-tasks, co-edit anti-fraud playbooks, submit verified scam samples, or run NGO privacy clinics.",
  },
  {
    step: "02",
    title: "複式帳本累積點數",
    titleEn: "Verify & Earn on Ledger",
    subtitle: "Verify & Earn",
    description:
      "經工作小組核實後，以不可變複式記帳寫入雙軌帳戶：累積可流通 WonderPoints 與不可轉讓聲譽值。",
    descriptionEn:
      "Working groups verify impact and record immutable double-entry credits across bilateral WonderPoints and non-transferable Reputation.",
  },
  {
    step: "03",
    title: "生態兌換與未來互通",
    titleEn: "Redeem & Future Bridge",
    subtitle: "Redeem & Bridge",
    description:
      "點數可用於專案提案投票分配、合作夥伴學習與公益資源兌換；系統已預留未來與台美幣合規橋接架構。",
    descriptionEn:
      "Allocate points to civic grant votes or partner learning resources, with a feature-flagged boundary reserved for TaiUS Coin compliance.",
  },
] as const;

export const ALLIANCE_PARTNERS = [
  {
    name: "水月道場・希望之園",
    nameEn: "Haven of Hope",
    role: "發起與營運平台（已就位）",
    roleEn: "Founding Platform (Active)",
    established: true,
  },
  {
    name: "wonderland.expert",
    nameEn: "wonderland.expert",
    role: "隱私安全科技支持夥伴（已就位）",
    roleEn: "Privacy Tech Supporter (Active)",
    established: true,
  },
  {
    name: "資安與防詐情資夥伴",
    nameEn: "Cyber & Anti-Fraud NGOs",
    role: "正在邀請締盟・接受申請中",
    roleEn: "Inviting · Applications Open",
    established: false,
  },
  {
    name: "社福與高齡社區據點",
    nameEn: "Welfare & Senior Care Hubs",
    role: "正在邀請締盟・接受申請中",
    roleEn: "Inviting · Applications Open",
    established: false,
  },
  {
    name: "法律與個資隱私團體",
    nameEn: "Legal & Privacy Advocacy",
    role: "正在邀請締盟・接受申請中",
    roleEn: "Inviting · Applications Open",
    established: false,
  },
  {
    name: "亞太跨國公民科技社群",
    nameEn: "APAC Civic Tech Networks",
    role: "正在邀請締盟・接受申請中",
    roleEn: "Inviting · Applications Open",
    established: false,
  },
] as const;
