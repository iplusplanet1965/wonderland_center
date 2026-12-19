import type { Metadata } from "next";
import { LegalDocumentView, type LegalSection } from "@/components/legal/LegalDocumentView";

export const metadata: Metadata = {
  title: "服務條款 | Terms of Service",
  description:
    "Haven of Hope (wonderland.ngo) terms of service covering community conduct, de-identification charter, NGO verification, off-chain WonderPoints, and open licensing.",
};

const TERMS_SECTIONS: LegalSection[] = [
  {
    headingZh: "接受條款與平台性質",
    headingEn: "Acceptance & Nature of Service",
    paragraphsZh: [
      "當您瀏覽或使用「水月道場・希望之園（Haven of Hope，wonderland.ngo）」提供之論壇、義工任務、申請表單與防詐通報功能，即表示您同意遵守本服務條款。",
      "本平台為公民社會與 NGO 聯盟協作空間，提供之防詐指南、案例分析與模板僅供公益教育與預防參考，不構成正式法律意見或執法機關報案紀錄。如遇緊急詐騙或危害，請立即撥打當地防詐專線（台灣請撥 165）。",
    ],
    paragraphsEn: [
      "By accessing or using Haven of Hope (wonderland.ngo), including our forum, volunteer tasks, intake forms, and scam reporting tools, you agree to these Terms of Service.",
      "This platform is a civil society coalition workspace. All anti-fraud briefs, analyses, and templates are provided for educational and preventive purposes and do not constitute formal legal advice or law enforcement filings. In an active fraud emergency, contact your local hotline immediately.",
    ],
  },
  {
    headingZh: "去識別化公約與禁止行為",
    headingEn: "De-Identification Charter & Prohibited Conduct",
    paragraphsZh: [
      "為保護當事人與脆弱族群安全，所有會員於聯盟論壇、共筆提案與防詐通報中必須遵守以下規範：",
    ],
    paragraphsEn: [
      "To safeguard victims and vulnerable communities, all members must comply with the following rules across forum threads, co-edit proposals, and scam reports:",
    ],
    bulletsZh: [
      "嚴禁張貼他人真實姓名、身分證字號、電話號碼、銀行帳戶、醫療病歷或未經去識別化之對話截圖。",
      "不得冒用他人身分、偽造 NGO 團體代表資格、進行惡意刷票、洗版或散播詐騙／惡意連結。",
      "違反規定之貼文或帳號，秘書處得予隱藏、遮罩、凍結或終止存取權。",
    ],
    bulletsEn: [
      "Never post real names, national IDs, phone numbers, bank accounts, medical records, or unredacted screenshots of private conversations.",
      "Do not impersonate others, falsify NGO affiliation, manipulate endorsements, spam, or distribute phishing/malicious links.",
      "The Secretariat may redact, hide, suspend, or terminate content or accounts that violate this charter.",
    ],
  },
  {
    headingZh: "會員帳號、NGO 認證與加權治理",
    headingEn: "Member Accounts, NGO Verification & Governance",
    paragraphsZh: [
      "會員須透過本人合法持有之 Google 或 Microsoft 帳號完成 OAuth 登入。首次註冊可選擇「一般民眾／義工」或「NGO 團體代表」，但官方「已認證 NGO（is_verified_ngo）」徽章與初始治理點數僅於秘書處完成書面或實質審核核准後授予。",
      "論壇新議題提案與連署門檻由系統治理參數（governance_config）動態公告，每位會員對同一提案僅得連署一次。",
    ],
    paragraphsEn: [
      "Members authenticate via their own Google or Microsoft account using OAuth 2.0. You may select a volunteer/citizen or NGO representative role during onboarding, but Verified NGO badges and initial governance credit are granted exclusively after Secretariat review and approval.",
      "Issue proposal and endorsement thresholds are governed dynamically by published system parameters (governance_config), limited to one endorsement per member per proposal.",
    ],
  },
  {
    headingZh: "鏈下點數（WonderPoints）與非託管聲明",
    headingEn: "Off-Chain WonderPoints & Non-Custodial Notice",
    paragraphsZh: [
      "平台目前使用之 WonderPoints 與不可轉讓聲譽積分（reputation_score）皆為鏈下複式帳本紀錄之公益貢獻衡量指標，不構成法定貨幣、證券、電子支付工具或可兌現金融商品。",
      "未來任何跨生態橋接計畫均受 Feature Flag 隔離控制並另行公告合規條款；本網站絕不託管、生成或存取任何加密貨幣私鑰。",
    ],
    paragraphsEn: [
      "WonderPoints and non-transferable reputation scores are off-chain double-entry ledger metrics recognizing civic contributions. They are not legal tender, securities, stored-value instruments, or redeemable financial assets.",
      "Any future cross-ecosystem bridge initiative remains strictly isolated behind feature flags and subject to separate compliance terms. This site never generates, stores, or custodies cryptocurrency private keys.",
    ],
  },
  {
    headingZh: "開放授權與條款修訂",
    headingEn: "Open Licensing & Updates",
    paragraphsZh: [
      "除另有標註或涉及第三方商標／素材外，本網站發布之公開公益教案、防詐手冊與倡議文章採 CC BY-SA 4.0 開放授權，歡迎非營利團體與社區轉載標示出處使用。",
      "我們得視法規與平台發展需要修訂本條款，修訂後將更新頁首「最後更新日期」並直接公告於本頁。",
    ],
    paragraphsEn: [
      "Unless otherwise noted or covered by third-party trademarks/assets, publicly released educational kits, anti-fraud playbooks, and advocacy content are licensed under CC BY-SA 4.0 with attribution.",
      "We may update these terms as regulations or platform features evolve. Revisions take effect upon posting with an updated date shown above.",
    ],
  },
];

export default function TermsPage() {
  return (
    <LegalDocumentView
      kind="terms"
      updatedDate="2026-12-19"
      titleZh="服務條款（Terms of Service）"
      titleEn="Terms of Service"
      subtitleZh="規範水月道場・希望之園（wonderland.ngo）之社群去識別化公約、NGO 認證機制、鏈下點數定位與開放授權。"
      subtitleEn="Terms governing community de-identification standards, NGO verification, off-chain WonderPoints, and open licensing on Haven of Hope (wonderland.ngo)."
      sections={TERMS_SECTIONS}
    />
  );
}
