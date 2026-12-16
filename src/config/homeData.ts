import type { ForumThreadSummary, WorkingGroupSummary } from "@/types/forum";
import type { VolunteerTaskSummary } from "@/types/volunteer";

export interface ImpactMetric {
  id: string;
  value: string;
  unit: string;
  label: string;
  sublabel: string;
  tone: "navy" | "teal" | "crimson" | "coral";
}

export const IMPACT_METRICS: ImpactMetric[] = [
  {
    id: "partners",
    value: "42",
    unit: "個",
    label: "聯盟夥伴組織",
    sublabel: "涵蓋社福、人權、資安社群與社區據點",
    tone: "navy",
  },
  {
    id: "volunteers",
    value: "1,280+",
    unit: "位",
    label: "活躍跨領域義工",
    sublabel: "資安、法律、設計、翻譯與社區講師",
    tone: "teal",
  },
  {
    id: "scams-analyzed",
    value: "342",
    unit: "件",
    label: "已拆解 AI 詐騙手法",
    sublabel: "全數去識別化公開於聯盟防詐情資庫",
    tone: "crimson",
  },
  {
    id: "points-circulated",
    value: "184,600",
    unit: "WP",
    label: "累計流通公益點數",
    sublabel: "複式記帳可稽核・零手續費公益激勵",
    tone: "coral",
  },
];

export interface QuickStationCard {
  id: string;
  tag: string;
  severity: "alert" | "guide" | "action";
  title: string;
  description: string;
  meta: string;
  ctaLabel: string;
  href: string;
}

export const AI_FRAUD_QUICK_STATION: QuickStationCard[] = [
  {
    id: "latest-alert",
    tag: "高風險警報・本週激增",
    severity: "alert",
    title: "假冒社福勸募＋AI 語音克隆急難借錢",
    description:
      "詐騙集團截取公開受訪或社群 10 秒語音，結合偽造視訊致電家屬與捐款人要求即時轉帳或買點數卡。",
    meta: "更新：2026-12-16・已驗證 48 筆去識別通報",
    ctaLabel: "查看手法拆解與話術特徵",
    href: "/issues/ai-security-anti-fraud#scam-patterns",
  },
  {
    id: "self-check",
    tag: "3 分鐘自保工具",
    severity: "guide",
    title: "防詐快速自測與「停、查、問」急救包",
    description:
      "內含 6 題深偽視訊／釣魚連結自測清單、長輩大字體家庭通關密語卡，以及遭遇可疑轉帳後的 165 黃金處置 SOP。",
    meta: "適用：一般民眾、家庭照顧者與社區志工",
    ctaLabel: "開啟急救包與自測清單",
    href: "/issues/ai-security-anti-fraud#toolkit",
  },
  {
    id: "submit-sample",
    tag: "匿名去識別貢獻",
    severity: "action",
    title: "我要提供可疑 AI 詐騙案例",
    description:
      "遇到可疑深偽視訊、怪異 AI 語音或釣魚網站？30 秒匿名提交特徵，系統自動偵測並遮罩個資，經審核再得點數獎勵。",
    meta: "全程 PII 自動去識別檢查・驗證通過 +150 WP",
    ctaLabel: "立即前往安全通報",
    href: "/report-scam",
  },
];

export const FEATURED_FORUM_THREADS: ForumThreadSummary[] = [
  {
    id: "thread-ai-voice-clone",
    board: "ai_security",
    postType: "scam_report",
    title: "【已驗證拆解】LINE 視訊 5 秒斷線改傳語音：AI 聲音克隆話術與辨識破綻整理",
    excerpt:
      "整理近兩週 19 筆匿名通報共通點：刻意製造網路延遲、迴避即時側臉動作、要求使用特定第三方投資 App 驗證。",
    authorName: "林致遠",
    authorOrg: "AI 防詐情資工作小組",
    tags: ["AI 語音克隆", "深偽視訊", "一般民眾"],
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
    excerpt:
      "歡迎人權、病人自主、身心障礙與兒少福利領域的夥伴分享第一線實務痛點（如志工交接、外部表單與 AI 會議紀錄去識別化）。",
    authorName: "水月道場・希望之園",
    authorOrg: "聯盟秘書處",
    tags: ["數位隱私", "NGO 實務", "去識別化"],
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
    excerpt:
      "邀請有資安或公關危機處理經驗的夥伴審閱第 3 節「受影響捐款人通知範本」與 DNS DMARC 強制設定檢核表。",
    authorName: "陳品潔",
    authorOrg: "公民資安協防網",
    tags: ["NGO 資安", "SOP 共筆", "DMARC"],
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
    excerpt:
      "社區據點回饋文字海報閱讀吃力，擬優先推出台語、客語、越南語與印尼語音檔，歡迎第一線社工與長照志工投票。",
    authorName: "社區跨齡防詐共學團",
    tags: ["高齡防詐", "多語教案", "社群投票"],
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
    focusArea: "AI 資訊安全與防詐",
    description: "每週彙整匿名通報樣本、驗證深偽特徵並發布雙受眾預警簡報。",
    memberCount: 86,
    openTasks: 7,
    issueSlug: "ai-security-anti-fraud",
    cadence: "每週三 20:00 線上同步",
    status: "RECRUITING",
  },
  {
    id: "wg-ngo-privacy-clinic",
    name: "NGO 數位隱私義診團",
    focusArea: "數位隱私與資料主權",
    description: "協助資源有限的公益團體導入最小權限、表單去識別與郵件防偽設定。",
    memberCount: 54,
    openTasks: 5,
    issueSlug: "digital-privacy-data-sovereignty",
    cadence: "隔週二 19:30 線上駐診",
    status: "RECRUITING",
  },
  {
    id: "wg-senior-shield",
    name: "高齡社區防詐教案組",
    focusArea: "高齡防詐守護",
    description: "設計大字體卡片、情境模擬劇本與多語語音衛教，落地社區關懷據點。",
    memberCount: 72,
    openTasks: 6,
    issueSlug: "senior-anti-fraud-protection",
    cadence: "每月第一週六工作坊",
    status: "ACTIVE",
  },
];

export const PREVIEW_VOLUNTEER_TASKS: VolunteerTaskSummary[] = [
  {
    id: "task-ai-script-audit",
    title: "拆解 5 則最新 AI 投資詐騙對話截圖（已完成去識別）",
    organization: "AI 詐騙情資拆解實驗室",
    summary: "標註話術轉折點、誘騙手法分類並撰寫 150 字民眾提醒摘要。",
    issueSlug: "ai-security-anti-fraud",
    mode: "remote",
    commitment: "micro_30m",
    estimatedHours: "30–45 分鐘",
    skills: ["AI 資安", "內容寫作"],
    rewardPoints: 180,
    spotsLeft: 6,
    urgent: true,
  },
  {
    id: "task-ngo-dmarc-clinic",
    title: "協助 2 家中小型社福團體檢視 SPF/DKIM/DMARC 防釣魚設定",
    organization: "NGO 數位隱私義診團",
    summary: "透過 45 分鐘線上配對健檢，防止詐騙集團冒用 NGO 網域寄發假勸募信。",
    issueSlug: "ai-security-anti-fraud",
    mode: "remote",
    commitment: "weekly_2_4h",
    estimatedHours: "每週 2 小時",
    skills: ["AI 資安", "DNS / 系統"],
    rewardPoints: 450,
    spotsLeft: 3,
    urgent: true,
  },
  {
    id: "task-senior-large-print",
    title: "排版「深偽視訊 3 步驟辨識」A4 雙面大字體社區折頁",
    organization: "高齡社區防詐教案組",
    summary: "符合 WCAG 2.1 AA 高對比與 16pt 以上大字規範，供全台 30 個社區據點印製。",
    issueSlug: "senior-anti-fraud-protection",
    mode: "remote",
    commitment: "project",
    estimatedHours: "專案 4 小時",
    skills: ["設計", "無障礙排版"],
    rewardPoints: 500,
    spotsLeft: 2,
  },
];

export const POINTS_BRIDGE_STEPS = [
  {
    step: "01",
    title: "投入公益貢獻",
    subtitle: "Contribute",
    description:
      "認領遠端微任務、參與防詐情資共筆、匿名提供有效詐騙樣本，或協助 NGO 完成資安健檢。",
  },
  {
    step: "02",
    title: "複式帳本累積點數",
    subtitle: "Verify & Earn",
    description:
      "經工作小組核實後，以不可變複式記帳寫入雙軌帳戶：累積可流通 WonderPoints 與不可轉讓聲譽值。",
  },
  {
    step: "03",
    title: "生態兌換與未來互通",
    subtitle: "Redeem & Bridge",
    description:
      "點數可用於專案提案投票分配、合作夥伴學習與公益資源兌換；系統已預留未來與台美幣合規橋接架構。",
  },
] as const;

export const ALLIANCE_PARTNERS = [
  { name: "水月道場・希望之園", role: "發起與營運平台" },
  { name: "公民資安協防網", role: "資安情資夥伴" },
  { name: "台灣跨齡數位共學協會", role: "社區教育夥伴" },
  { name: "開放隱私研究小組", role: "去識別技術夥伴" },
  { name: "亞太公民科技聯盟", role: "國際串聯網絡" },
  { name: "wonderland.expert", role: "隱私安全科技支持夥伴" },
] as const;
