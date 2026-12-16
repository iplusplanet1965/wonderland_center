export interface NavSubItem {
  label: string;
  labelEn: string;
  description: string;
  descriptionEn: string;
  href: string;
  badge?: string;
  badgeEn?: string;
}

export interface NavItem {
  id: string;
  label: string;
  labelEn: string;
  href: string;
  featuredNote?: {
    title: string;
    titleEn: string;
    description: string;
    descriptionEn: string;
    href: string;
    ctaLabel: string;
    ctaLabelEn: string;
  };
  children: NavSubItem[];
}

export const MAIN_NAVIGATION: NavItem[] = [
  {
    id: "issues",
    label: "焦點議題",
    labelEn: "Issues",
    href: "/issues",
    featuredNote: {
      title: "本期聚焦：AI 資訊安全與 AI 詐騙",
      titleEn: "Featured Focus: AI Security & AI Scams",
      description: "掌握 Deepfake 辨識清單、NGO 資安檢核 SOP 與最新詐騙話術拆解。",
      descriptionEn:
        "Access deepfake verification checklists, NGO cybersecurity SOPs, and verified scam script breakdowns.",
      href: "/issues/ai-security-anti-fraud",
      ctaLabel: "前往專題核心",
      ctaLabelEn: "Open Issue Hub",
    },
    children: [
      {
        label: "AI 資訊安全與 AI 詐騙",
        labelEn: "AI Security & Anti-Fraud",
        description: "本期核心專題：雙受眾防禦指引與詐騙話術情資庫",
        descriptionEn: "Featured track: dual-audience defense toolkits and verified threat patterns",
        href: "/issues/ai-security-anti-fraud",
        badge: "本期聚焦",
        badgeEn: "Featured",
      },
      {
        label: "數位隱私與資料主權",
        labelEn: "Digital Privacy",
        description: "NGO 案主資料去識別化與雲端協作隱私保護",
        descriptionEn: "Beneficiary PII redaction and privacy-safe cloud workflows for NGOs",
        href: "/issues/digital-privacy-data-sovereignty",
      },
      {
        label: "高齡防詐守護",
        labelEn: "Senior Protection",
        description: "社區長輩防詐教案、大字體手冊與家庭通關密語",
        descriptionEn: "Large-print community workshops and family safe-word verification kits",
        href: "/issues/senior-anti-fraud-protection",
      },
      {
        label: "所有社會議題總覽",
        labelEn: "All Issues",
        description: "瀏覽聯盟五大倡議主軸、進展時間軸與公開白皮書",
        descriptionEn: "Browse all five alliance advocacy tracks, timelines, and policy briefs",
        href: "/issues",
      },
    ],
  },
  {
    id: "forum",
    label: "聯盟論壇",
    labelEn: "Forum",
    href: "/forum",
    featuredNote: {
      title: "去識別化安全討論公約",
      titleEn: "De-Identified Discussion Charter",
      description: "所有案例討論均嚴禁張貼他人真實姓名、手機與銀行帳號，保障當事人隱私。",
      descriptionEn:
        "Never post real names, phone numbers, IDs, or bank accounts. Automatic PII scanning protects every participant.",
      href: "/forum",
      ctaLabel: "進入聯盟論壇",
      ctaLabelEn: "Enter Alliance Forum",
    },
    children: [
      {
        label: "聯盟討論廣場",
        labelEn: "Discussion Plaza",
        description: "一般討論、詐騙樣本通報、議題投票與文件共筆提案",
        descriptionEn: "Structured threads: discussions, scam reports, polls, and co-editing",
        href: "/forum",
      },
      {
        label: "專題工作小組",
        labelEn: "Working Groups",
        description: "加入跨組織資安防詐、法律法遵與社區教育常設小組",
        descriptionEn: "Join cross-org security, legal compliance, and community education teams",
        href: "/forum/groups",
      },
      {
        label: "AI 詐騙快速通報",
        labelEn: "Report AI Scam",
        description: "匿名提交可疑語音、深偽視訊或釣魚話術（內建 PII 遮罩）",
        descriptionEn: "Anonymously submit voice-clone, deepfake, or phishing samples with PII guard",
        href: "/report-scam",
        badge: "緊急",
        badgeEn: "Urgent",
      },
    ],
  },
  {
    id: "volunteer",
    label: "義工招募",
    labelEn: "Volunteer",
    href: "/volunteer",
    featuredNote: {
      title: "30 分鐘微任務也能守護社群",
      titleEn: "Protect Communities in 30 Minutes",
      description: "不論你在哪個城市，都能依專長遠端認領查核、翻譯、設計或法遵協作任務。",
      descriptionEn:
        "Claim remote micro-tasks in security review, translation, design, or legal compliance from anywhere.",
      href: "/volunteer",
      ctaLabel: "瀏覽任務牆",
      ctaLabelEn: "Browse Task Wall",
    },
    children: [
      {
        label: "義工任務篩選牆",
        labelEn: "Task Wall",
        description: "依遠端／實體、投入工時與專長領域即時配對公益任務",
        descriptionEn: "Filter live civic missions by remote/onsite mode, hours, and expertise",
        href: "/volunteer",
      },
      {
        label: "防詐專題優先任務",
        labelEn: "Anti-Fraud Missions",
        description: "優先協助拆解最新 AI 詐騙腳本與製作社區防詐教案",
        descriptionEn: "Priority missions dissecting active AI scam scripts and community guides",
        href: "/volunteer?issue=ai-security-anti-fraud",
        badge: "急徵",
        badgeEn: "Priority",
      },
      {
        label: "我的義工護照",
        labelEn: "Volunteer Passport",
        description: "追蹤已認領任務、服務時數驗證紀錄與對應點數",
        descriptionEn: "Track claimed missions, verified hours, and earned WonderPoints",
        href: "/volunteer#passport",
      },
    ],
  },
  {
    id: "points",
    label: "點數生態",
    labelEn: "Points",
    href: "/points",
    featuredNote: {
      title: "雙邊共用點數 × 不可變複式帳本",
      titleEn: "Bilateral Points × Immutable Ledger",
      description: "Phase 1 採鏈下透明記帳，並於架構層預留未來與台美幣合規互通介面。",
      descriptionEn:
        "Off-chain double-entry accounting today, with a feature-flagged non-custodial boundary reserved for TaiUS Coin.",
      href: "/points",
      ctaLabel: "查看點數中心",
      ctaLabelEn: "Open Points Hub",
    },
    children: [
      {
        label: "點數中心與透明帳本",
        labelEn: "Points Hub & Ledger",
        description: "檢視可用 WonderPoints、待審核點數與不可轉讓聲譽積分",
        descriptionEn: "Inspect available WonderPoints, pending credits, and non-transferable reputation",
        href: "/points",
      },
      {
        label: "如何獲得與兌換點數",
        labelEn: "Earn & Redeem",
        description: "公益任務獎勵、夥伴生態兌換與專案提案投票分配",
        descriptionEn: "Earn through verified impact and redeem for grant votes or partner clinics",
        href: "/points#earn-redeem",
      },
      {
        label: "前往合作商城",
        labelEn: "Partner Store",
        description: "前往 wonderland.expert 了解隱私安全科技與公益支持方案",
        descriptionEn: "Visit wonderland.expert for privacy-preserving tech supporting the alliance",
        href: "https://wonderland.expert/",
      },
    ],
  },
  {
    id: "about",
    label: "關於聯盟",
    labelEn: "About",
    href: "/#alliance-governance",
    children: [
      {
        label: "水月道場・希望之園使命",
        labelEn: "Our Mission",
        description: "以具隱私安全保證的公民科技與跨界聯盟回饋社會",
        descriptionEn: "Advancing privacy-guaranteed civic tech and cross-sector NGO resilience",
        href: "/#alliance-governance",
      },
      {
        label: "治理透明與年度報告",
        labelEn: "Governance & Reports",
        description: "公開資源流向、點數發行規則與隱私去識別稽核宣告",
        descriptionEn: "Open governance disclosures, points rules, and PII audit commitments",
        href: "/#alliance-governance",
      },
      {
        label: "聯絡聯盟秘書處",
        labelEn: "Contact Secretariat",
        description: "NGO 夥伴結盟與媒體查證聯繫：contact@wonderland.ngo",
        descriptionEn: "Partner onboarding and media inquiries: contact@wonderland.ngo",
        href: "mailto:contact@wonderland.ngo",
      },
    ],
  },
];

export const HEADER_CTAS = {
  reportScam: {
    label: "通報可疑 AI 詐騙",
    labelShort: "通報詐騙",
    labelEn: "Report AI Scam",
    labelShortEn: "Report Scam",
    href: "/report-scam",
  },
  joinVolunteer: {
    label: "加入義工",
    labelEn: "Join Volunteers",
    href: "/volunteer",
  },
} as const;
