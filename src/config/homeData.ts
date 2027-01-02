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
    value: "歡迎加入",
    valueEn: "Join Us",
    unit: "開放申請",
    unitEn: "Open",
    label: "公益團體聯盟夥伴",
    labelEn: "NGO Coalition Partners",
    sublabel: "歡迎認同 AI 防詐與數位隱私理念的公益團體成為夥伴",
    sublabelEn: "Welcoming mission-aligned NGOs and community groups to partner",
    tone: "navy",
  },
  {
    id: "volunteers",
    value: "接受申請中",
    valueEn: "Open Now",
    unit: "跨領域義工",
    unitEn: "Volunteers",
    label: "義工與工作小組招募",
    labelEn: "Volunteer & Working Group Intake",
    sublabel: "歡迎資安、法律、設計、翻譯與社區夥伴申請加入",
    sublabelEn: "Applications open for security, legal, design, translation & trainers",
    tone: "teal",
  },
  {
    id: "scams-analyzed",
    value: "匿名通報",
    valueEn: "Safe Intake",
    unit: "隱藏個資",
    unitEn: "Private",
    label: "AI 詐騙手法公開提醒庫",
    labelEn: "Open AI Scam Warning Library",
    sublabel: "自動隱藏姓名與電話，全民一起拆解最新詐騙話術",
    sublabelEn: "Auto-hides personal info so everyone can share scam warnings safely",
    tone: "crimson",
  },
  {
    id: "points-circulated",
    value: "公開透明",
    valueEn: "Transparent",
    unit: "愛心點數",
    unitEn: "Civic Points",
    label: "公益貢獻點數紀錄",
    labelEn: "Civic Contribution Points Log",
    sublabel: "每一筆幫忙都有清楚紀錄，公開透明記錄每一次公益貢獻",
    sublabelEn: "Every helpful action is clearly logged for full community transparency",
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
    title: "假冒社福勸募＋AI 變聲急難借錢",
    titleEn: "Fake Charity Appeals & AI Voice-Clone Emergency Calls",
    description:
      "詐騙集團截取公開受訪或社群 10 秒語音，結合假視訊致電家屬與捐款人要求即時轉帳或買點數卡。",
    descriptionEn:
      "Scammers clone 10-second public audio clips and pair them with fake video to pressure relatives and donors into urgent transfers.",
    meta: "更新：2026-12-16・開放匿名通報與持續更新",
    metaEn: "Updated 2026-12-16 · Continuously updated via anonymous reports",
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
      "內含 6 題假視訊／釣魚連結自測清單、長輩大字體家庭通關密語卡，以及遭遇可疑轉帳後的 165 緊急處理步驟。",
    descriptionEn:
      "Includes a 6-point fake-video/phishing risk scorer, large-print family safe-word card, and emergency hotline step-by-step guide.",
    meta: "適用：一般民眾、家庭照顧者與社區志工",
    metaEn: "For citizens, caregivers, and community volunteers",
    ctaLabel: "開啟急救包與自測清單",
    ctaLabelEn: "Open Self-Check & Toolkit",
    href: "/issues/ai-security-anti-fraud#toolkit",
  },
  {
    id: "submit-sample",
    tag: "匿名安全貢獻",
    tagEn: "Anonymous Safe Submission",
    severity: "action",
    title: "我要提供可疑 AI 詐騙案例",
    titleEn: "Submit a Suspicious AI Scam Sample",
    description:
      "遇到可疑假視訊、怪異 AI 變聲或釣魚網站？30 秒匿名提交特徵，系統自動偵測並隱藏個資，經審核再得點數獎勵。",
    descriptionEn:
      "Encountered fake voice calls or scam charity links? Share patterns anonymously in 30s with automatic personal-info hiding.",
    meta: "全程自動隱藏個資・審核通過 +150 點",
    metaEn: "Personal info auto-hidden · +150 pts upon review",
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
    title: "【已確認整理】LINE 視訊 5 秒斷線改傳語音：AI 變聲話術與辨識破綻",
    titleEn: "[Verified Breakdown] 5-Second Video Drop to Cloned Voice: AI Scam Red Flags",
    excerpt:
      "常見 AI 變聲與假視訊詐騙會刻意製造網路延遲、迴避即時側臉動作，或要求使用特定第三方投資 App 驗證（示範案例）。",
    excerptEn:
      "Synthesizing common synthetic voice & video scam indicators: staged connection lag, avoiding side-profile turns, and pushing third-party transfer apps (pilot sample).",
    authorName: "水月道場防詐編輯組",
    authorNameEn: "Haven of Hope Editorial",
    authorOrg: "AI 防詐小隊（招募中）",
    authorOrgEn: "AI Anti-Fraud Group (Recruiting)",
    tags: ["AI 變聲", "AI 換臉視訊", "一般民眾"],
    tagsEn: ["Voice Cloning", "Fake Video", "Citizens"],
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
    title: "【置頂交流】公益團體現場在保護服務對象資料時，最常卡在哪一步？",
    titleEn: "[Pinned] Where Do Frontline NGOs Struggle Most When Protecting Client Data?",
    excerpt:
      "歡迎人權、病人自主、身心障礙與兒少福利領域的夥伴分享第一線實務難題（如志工交接、外部表單與 AI 會議紀錄隱藏個資）。",
    excerptEn:
      "Share frontline challenges across human rights, healthcare, and welfare teams—from volunteer handoffs and intake forms to hiding personal info in AI notes.",
    authorName: "水月道場・希望之園",
    authorNameEn: "Haven of Hope Team",
    authorOrg: "聯盟秘書處",
    authorOrgEn: "Alliance Secretariat",
    tags: ["數位隱私", "團體實務", "隱私保護"],
    tagsEn: ["Digital Privacy", "NGO Ops", "Data Protection"],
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
    title: "【共同修訂】中小型公益團體面對假捐款平台與釣魚信的 15 分鐘處理步驟",
    titleEn: "[Co-Edit] 15-Minute Response Guide for Fake Charity Phishing",
    excerpt:
      "邀請有資訊或危機溝通經驗的夥伴審閱第 3 節「受影響捐款人通知範本」與信箱防冒名設定檢核表。",
    excerptEn:
      "Seeking IT and crisis-comms reviewers for Section 3 (donor notification templates) and our anti-spoofing email checklist.",
    authorName: "水月道場資安籌備組",
    authorNameEn: "Haven of Hope Security Team",
    authorOrg: "公益團體資安修訂組（邀請共筆中）",
    authorOrgEn: "NGO Security Co-Edit Track (Inviting Reviewers)",
    tags: ["團體防詐", "處理指南", "信箱防冒名"],
    tagsEn: ["NGO Security", "Guide Co-Edit", "Email Safety"],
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
    title: "【議題投票】下一批高齡防詐 3 分鐘有聲教材，優先錄製哪三種語言版本？",
    titleEn: "[Community Poll] Which 3 Languages Should Lead Our Next Senior Anti-Fraud Audio Kit?",
    excerpt:
      "社區據點回饋文字海報閱讀吃力，擬優先推出台語、客語、越南語與印尼語音檔，歡迎第一線社工與長照志工投票。",
    excerptEn:
      "Community centers requested audio guides over dense posters. Vote on priority tracks: Taiwanese, Hakka, Vietnamese, or Indonesian.",
    authorName: "高齡防詐教材組（招募中）",
    authorNameEn: "Senior Safety Guide Group (Recruiting)",
    tags: ["高齡防詐", "多語教材", "社群投票"],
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
    name: "AI 詐騙拆解實驗室",
    nameEn: "AI Fraud Breakdown Lab",
    focusArea: "AI 資訊安全與防詐",
    focusAreaEn: "AI Security & Anti-Fraud",
    description: "每週彙整匿名通報的案例，確認假視訊與變聲特徵後，發布淺顯易懂的預警提醒。",
    descriptionEn:
      "Reviews anonymous scam samples weekly, verifies fake-video cues, and publishes plain-language alerts.",
    memberCount: 0,
    openTasks: 7,
    issueSlug: "ai-security-anti-fraud",
    cadence: "每週三 20:00 線上同步",
    cadenceEn: "Wednesdays 20:00 (UTC+8) Online Sync",
    status: "RECRUITING",
  },
  {
    id: "wg-ngo-privacy-clinic",
    name: "NGO 數位隱私義診團",
    nameEn: "NGO Digital Privacy Clinic",
    focusArea: "數位隱私與資料保護",
    focusAreaEn: "Digital Privacy & Protection",
    description: "協助資源有限的公益團體做好權限控管、表單個資保護與信箱防冒名設定。",
    descriptionEn:
      "Helps resource-constrained NGOs set up safe access, intake privacy, and anti-spoofing email protection.",
    memberCount: 0,
    openTasks: 5,
    issueSlug: "digital-privacy-data-sovereignty",
    cadence: "隔週二 19:30 線上駐診",
    cadenceEn: "Bi-weekly Tuesdays 19:30 Online Clinic",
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
    cadence: "每月第一週六工作坊",
    cadenceEn: "First Saturday Monthly Workshop",
    status: "RECRUITING",
  },
];

export const PREVIEW_VOLUNTEER_TASKS: VolunteerTaskSummary[] = [
  {
    id: "task-ai-script-audit",
    title: "幫忙看 5 則已隱藏個資的 AI 投資詐騙截圖，找出話術破綻",
    titleEn: "Review 5 Redacted AI Investment Scam Transcripts",
    organization: "AI 詐騙拆解實驗室",
    organizationEn: "AI Fraud Breakdown Lab",
    summary: "標出話術轉折處，將誘騙手法分類，並寫一篇 150 字的民眾提醒摘要。",
    summaryEn:
      "Tag manipulation pivot points, classify scam tactics, and write a concise 150-word public warning summary.",
    issueSlug: "ai-security-anti-fraud",
    mode: "remote",
    commitment: "micro_30m",
    estimatedHours: "30–45 分鐘",
    estimatedHoursEn: "30–45 min",
    skills: ["防詐觀察", "文字整理"],
    skillsEn: ["Scam Spotting", "Writing"],
    rewardPoints: 180,
    spotsLeft: 6,
    urgent: true,
  },
  {
    id: "task-ngo-dmarc-clinic",
    title: "協助 2 家中小型社福團體檢查「防冒名詐騙信」設定",
    titleEn: "Help 2 Small Nonprofits Set Up Anti-Spoofing Email Protection",
    organization: "NGO 數位隱私義診團",
    organizationEn: "NGO Digital Privacy Clinic",
    summary: "安排 45 分鐘的線上配對檢查，協助公益團體防止詐騙集團冒用其名義寄發假勸募信。",
    summaryEn:
      "Run a 45-minute paired checkup preventing scammers from spoofing charity emails for fake fundraising appeals.",
    issueSlug: "ai-security-anti-fraud",
    mode: "remote",
    commitment: "weekly_2_4h",
    estimatedHours: "每週 2 小時",
    estimatedHoursEn: "2 hrs / week",
    skills: ["資訊協助", "信箱防詐騙設定"],
    skillsEn: ["IT Volunteer", "Email Safety"],
    rewardPoints: 450,
    spotsLeft: 3,
    urgent: true,
  },
  {
    id: "task-senior-large-print",
    title: "製作「假視訊 3 步驟辨識」長輩大字體社區折頁",
    titleEn: "Design an A4 Large-Print '3-Step Fake Video Check' Community Flyer",
    organization: "高齡社區防詐教案組",
    organizationEn: "Senior Community Anti-Fraud Guild",
    summary: "採用高對比與 16pt 以上大字排版，供社區關懷據點免費印製。",
    summaryEn:
      "Follow high-contrast and 16pt+ large-print layout standards for free printing across community care hubs.",
    issueSlug: "senior-anti-fraud-protection",
    mode: "remote",
    commitment: "project",
    estimatedHours: "專案 4 小時",
    estimatedHoursEn: "4-hr project",
    skills: ["設計", "大字排版"],
    skillsEn: ["Design", "Readable Layout"],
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
      "加入線上市民防詐小任務、協助整理提醒指南、匿名分享詐騙手法，或幫公益團體做防釣魚健檢。",
    descriptionEn:
      "Join online anti-fraud starter tasks, help improve safety guides, share anonymous scam warnings, or support NGO checkups.",
  },
  {
    step: "02",
    title: "透明累積榮譽點數",
    titleEn: "Verify & Earn Points",
    subtitle: "Verify & Earn",
    description:
      "經團隊審核確認後，清楚記錄到你的個人護照：累積愛心點數與代表長期信賴的榮譽積分。",
    descriptionEn:
      "After review, contributions are logged transparently in your passport—earning Civic Points and non-transferable Trust Score.",
  },
  {
    step: "03",
    title: "參與投票與資源交流",
    titleEn: "Vote & Exchange",
    subtitle: "Vote & Support",
    description:
      "點數可用來投票決定下一波優先做的防詐教材或公益資源；未來若有跨平台合作也會另行公告說明。",
    descriptionEn:
      "Use points to vote on upcoming safety guides or community resources; any future cross-platform expansion will be announced separately.",
  },
] as const;

export const ALLIANCE_PARTNERS = [
  {
    name: "水月道場・希望之園",
    nameEn: "Haven of Hope",
    role: "發起與營運平台",
    roleEn: "Founding Platform",
    established: true,
  },
  {
    name: "wonderland.expert",
    nameEn: "wonderland.expert",
    role: "隱私安全科技支持夥伴",
    roleEn: "Privacy Tech Supporter",
    established: true,
  },
  {
    name: "資安與防詐情資夥伴",
    nameEn: "Cyber & Anti-Fraud NGOs",
    role: "歡迎加入・接受申請中",
    roleEn: "Welcome · Applications Open",
    established: false,
  },
  {
    name: "社福與高齡社區據點",
    nameEn: "Welfare & Senior Care Hubs",
    role: "歡迎加入・接受申請中",
    roleEn: "Welcome · Applications Open",
    established: false,
  },
  {
    name: "法律與個資隱私團體",
    nameEn: "Legal & Privacy Advocacy",
    role: "歡迎加入・接受申請中",
    roleEn: "Welcome · Applications Open",
    established: false,
  },
  {
    name: "跨國公民科技社群",
    nameEn: "Global Civic Tech Groups",
    role: "歡迎加入・接受申請中",
    roleEn: "Welcome · Applications Open",
    established: false,
  },
] as const;
