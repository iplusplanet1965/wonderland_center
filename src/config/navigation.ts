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
      title: "本期聚焦：AI 換臉與變聲詐騙",
      titleEn: "Featured: AI Voice & Deepfake Scams",
      description: "掌握 3 分鐘辨識破綻清單、公益團體防護指南與最新詐騙話術。",
      descriptionEn:
        "Access 3-minute deepfake checks, nonprofit safety tips, and verified scam script breakdowns.",
      href: "/issues/ai-security-anti-fraud",
      ctaLabel: "前往防詐專區",
      ctaLabelEn: "Open Guide",
    },
    children: [
      {
        label: "AI 換臉與變聲詐騙",
        labelEn: "AI Voice & Deepfake Scams",
        description: "一般民眾與公益團體都能立刻上手的防詐指南",
        descriptionEn: "Easy-to-read defense guides and recent scam patterns",
        href: "/issues/ai-security-anti-fraud",
        badge: "本期聚焦",
        badgeEn: "Featured",
      },
      {
        label: "數位隱私與個資保護",
        labelEn: "Digital Privacy",
        description: "幫公益團體守住服務對象的個資與隱私",
        descriptionEn: "Helping nonprofits protect beneficiary privacy safely",
        href: "/issues/digital-privacy-data-sovereignty",
      },
      {
        label: "高齡防詐守護",
        labelEn: "Senior Protection",
        description: "長輩大字防詐折頁與家庭通關密語",
        descriptionEn: "Large-print community kits and family safe-word cards",
        href: "/issues/senior-anti-fraud-protection",
      },
      {
        label: "所有社會議題總覽",
        labelEn: "All Issues",
        description: "瀏覽聯盟五大守護主軸與公開進度",
        descriptionEn: "Browse all five advocacy tracks and progress timelines",
        href: "/issues",
      },
    ],
  },
  {
    id: "forum",
    label: "反詐廣場",
    labelEn: "Forum",
    href: "/forum",
    featuredNote: {
      title: "安心討論・自動藏個資",
      titleEn: "Safe Discussion · Auto Privacy Guard",
      description: "請勿張貼真實姓名、手機與銀行帳號；系統也會自動幫您打碼保護。",
      descriptionEn:
        "Never post real names, phone numbers, IDs, or bank accounts. Personal info is auto-hidden.",
      href: "/forum",
      ctaLabel: "進入反詐廣場",
      ctaLabelEn: "Enter Forum",
    },
    children: [
      {
        label: "反詐交流廣場",
        labelEn: "Discussion Plaza",
        description: "分享經驗、回報可疑話術、投票決定優先順序",
        descriptionEn: "Share tips, report scam scripts, and vote on priorities",
        href: "/forum",
      },
      {
        label: "防詐協作小組",
        labelEn: "Action Groups",
        description: "加入定期線上的志工小隊一起防詐",
        descriptionEn: "Join regular volunteer teams fighting scams together",
        href: "/forum/groups",
      },
      {
        label: "匿名詐騙回報",
        labelEn: "Report a Scam",
        description: "30 秒匿名回報可疑語音、換臉視訊或假連結（自動藏個資）",
        descriptionEn: "Anonymously share suspicious scam scripts in 30 seconds",
        href: "/report-scam",
        badge: "緊急",
        badgeEn: "Urgent",
      },
    ],
  },
  {
    id: "volunteer",
    label: "打詐義工",
    labelEn: "Volunteer",
    href: "/volunteer",
    featuredNote: {
      title: "免電腦專長・10 分鐘就能幫忙",
      titleEn: "No Tech Skills Needed · Start in 10 Mins",
      description: "不論您在哪裡，都能依時間挑選簡單又實用的防詐小任務。",
      descriptionEn:
        "Help protect families and communities from anywhere in just 10–30 minutes.",
      href: "/volunteer",
      ctaLabel: "挑選任務",
      ctaLabelEn: "Browse Actions",
    },
    children: [
      {
        label: "打詐蜂群任務牆",
        labelEn: "Action Wall",
        description: "依照分隊與時間挑選適合您的防詐小任務",
        descriptionEn: "Filter anti-fraud actions by squad and time needed",
        href: "/volunteer",
      },
      {
        label: "新手推薦防詐任務",
        labelEn: "Beginner Actions",
        description: "免電腦專長，花 10 分鐘就能幫上忙",
        descriptionEn: "No IT background needed—start helping right away",
        href: "/volunteer?issue=ai-security-anti-fraud",
        badge: "急徵",
        badgeEn: "Priority",
      },
      {
        label: "我的義工護照",
        labelEn: "Volunteer Passport",
        description: "查看參與紀錄、審核回饋與累積公益點數",
        descriptionEn: "Track joined actions, feedback, and earned points",
        href: "/volunteer#passport",
      },
    ],
  },
  {
    id: "points",
    label: "公益點數",
    labelEn: "Points",
    href: "/points",
    featuredNote: {
      title: "透明公開的公益點數紀錄",
      titleEn: "Transparent Civic Points",
      description: "每一筆點數都公開留存紀錄，純公益使用、不涉金錢或虛擬貨幣。",
      descriptionEn:
        "Every point is logged transparently for civic voting and workshops—never financial custody.",
      href: "/points",
      ctaLabel: "查看點數中心",
      ctaLabelEn: "Open Points Hub",
    },
    children: [
      {
        label: "公益點數與公開明細",
        labelEn: "Points Hub & Log",
        description: "查看可用公益點數、審核中點數與榮譽積分",
        descriptionEn: "Inspect available points, reviewing items, and Trust Score",
        href: "/points",
      },
      {
        label: "如何獲得與支持專案",
        labelEn: "Earn & Support",
        description: "用防詐行動累積點數，投票支持更多防詐教案",
        descriptionEn: "Earn via civic actions and vote to support safety projects",
        href: "/points#earn-redeem",
      },
      {
        label: "前往技術夥伴網站",
        labelEn: "Tech Supporter",
        description: "前往 wonderland.expert 了解隱私安全科技支持夥伴",
        descriptionEn: "Visit wonderland.expert, our privacy-tech supporter",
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
        description: "集結熱心公民與公益團體，用溫暖行動守護社會",
        descriptionEn: "Uniting citizens and nonprofits to build safer communities",
        href: "/#alliance-governance",
      },
      {
        label: "公開透明與個資承諾",
        labelEn: "Transparency & Privacy",
        description: "公開資源流向、點數規則與隱私保護承諾",
        descriptionEn: "Open disclosures, point rules, and privacy commitments",
        href: "/#alliance-governance",
      },
      {
        label: "申請公益團體加入",
        labelEn: "Partner as a Nonprofit",
        description: "直接線上填寫申請，取得專屬案件編號追蹤",
        descriptionEn: "Apply online and receive a tracking number",
        href: "#intake-ngo",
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
