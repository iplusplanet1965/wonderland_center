import type { Metadata } from "next";
import { LegalDocumentView, type LegalSection } from "@/components/legal/LegalDocumentView";

export const metadata: Metadata = {
  title: "隱私權政策 | Privacy Policy",
  description:
    "Haven of Hope (wonderland.ngo) privacy policy covering Google & Microsoft OAuth minimal scopes, HttpOnly session cookies, PII de-identification, and data rights.",
};

const PRIVACY_SECTIONS: LegalSection[] = [
  {
    headingZh: "適用範圍與平台定位",
    headingEn: "Scope & Platform Identity",
    paragraphsZh: [
      "本隱私權政策適用於「水月道場・希望之園（Haven of Hope，網域：wonderland.ngo）」提供之公開倡議專頁、聯盟論壇（/forum）、義工與任務認領（/volunteer）、站內動態申請表單及匿名防詐通報站（/report-scam）。",
      "我們以最小資料蒐集與去識別化為核心原則，僅於維持帳號安全、社群討論品質與申請案件審核之必要範圍內處理資料。",
    ],
    paragraphsEn: [
      "This Privacy Policy applies to Haven of Hope (wonderland.ngo), including our public advocacy pages, Alliance Forum (/forum), volunteer task portal (/volunteer), dynamic intake forms, and anonymous anti-fraud reporting station (/report-scam).",
      "We practice data minimization and de-identification by default, processing personal data strictly as needed for account authentication, community governance, and intake review.",
    ],
  },
  {
    headingZh: "我們蒐集的資料與 OAuth 權限（最小範圍）",
    headingEn: "Information We Collect & Minimal OAuth Scopes",
    paragraphsZh: [
      "當您選擇透過 Google 或 Microsoft OAuth 2.0 / OIDC 登入會員帳號時，我們僅請求最小必要權限（openid、email、profile），絕不儲存您的密碼，也不會讀取您的雲端硬碟、通訊錄、行事曆或信件內容。",
    ],
    paragraphsEn: [
      "When you sign in via Google or Microsoft OAuth 2.0 / OIDC, we request only minimal identity scopes (openid, email, profile). We never store passwords and never access your drive files, contacts, calendar, or mailbox contents.",
    ],
    bulletsZh: [
      "基本識別資料：供應商唯一識別碼（oauth_subject）、驗證信箱（email）、公開顯示名稱（display_name）。",
      "平台參與資訊：您自行選擇之關注議題（interests）、身分屬性（一般民眾／義工或 NGO 團體代表）、申請表單提交內容、論壇貼文／回覆與連署紀錄。",
      "去識別化通報資料：/report-scam 與論壇內容在寫入前均經 piiSanitizer 自動偵測並遮罩疑似身分證字號、台灣手機號碼與銀行帳號。",
    ],
    bulletsEn: [
      "Basic identity fields: immutable provider subject ID (oauth_subject), verified email address, and public display name.",
      "Participation records: self-selected focus issues, account role (volunteer/citizen or NGO representative), intake form submissions, forum posts/replies, and proposal endorsements.",
      "De-identified fraud reports: submissions on /report-scam and forum threads pass through automated piiSanitizer redaction for ID numbers, phone numbers, and bank account patterns.",
    ],
  },
  {
    headingZh: "Cookie 與登入工作階段安全",
    headingEn: "Cookies & Session Security",
    paragraphsZh: [
      "本網站僅使用必要的功能與安全 Cookie，不使用任何第三方廣告追蹤 Cookie：",
    ],
    paragraphsEn: [
      "This site uses only strictly necessary functional and security cookies. We do not deploy third-party advertising or cross-site tracking cookies:",
    ],
    bulletsZh: [
      "wonderland_member：以 Web Crypto HMAC-SHA256 簽章之 JWT Session Cookie，設定 HttpOnly、SameSite=Lax 與 Secure（HTTPS），效期 30 天，供跨頁維持登入狀態。",
      "wonderland_oauth_state：OAuth 登入導向期間使用之短期防偽 Cookie（10 分鐘效期，HttpOnly、SameSite=Lax、Secure），完成回呼驗證後立即清除。",
      "語系偏好 Cookie：僅記憶您切換的繁中／EN 顯示語言。",
    ],
    bulletsEn: [
      "wonderland_member: an HMAC-SHA256 signed JWT session cookie configured with HttpOnly, SameSite=Lax, and Secure (HTTPS), valid for 30 days to maintain your signed-in session across pages.",
      "wonderland_oauth_state: a short-lived CSRF/PKCE state cookie (10-minute TTL, HttpOnly, SameSite=Lax, Secure) cleared immediately upon OAuth callback verification.",
      "Locale preference cookie: stores your chosen Traditional Chinese or English interface preference.",
    ],
  },
  {
    headingZh: "資料使用方式與 Google API 限制使用聲明",
    headingEn: "How We Use Data & Google API Limited Use Disclosure",
    paragraphsZh: [
      "我們僅將蒐集之資料用於：（1）驗證身分並維持會員登入狀態；（2）顯示論壇發文者與提案連署權重；（3）核發案件追蹤碼（WL-2026-XXXX）並透過 Cloudflare Email Sending 寄送確認信與審核結果通知；（4）產出不具個人識別性之防詐統計與公益教案。",
      "對於自 Google API 取得之資訊，Haven of Hope（wonderland.ngo）之使用與轉移嚴格遵守 Google API Services User Data Policy（含 Limited Use 限制使用要求）。我們絕不販售、出租或將您的個人資料用於廣告行銷或訓練商業 AI 模型。",
    ],
    paragraphsEn: [
      "We use collected data solely to: (1) authenticate accounts and persist your session; (2) attribute forum contributions and credit-weighted proposal endorsements; (3) issue case tracking codes (WL-2026-XXXX) and send transactional confirmation/review emails via Cloudflare Email Sending; and (4) produce aggregate, non-identifying anti-fraud guidance.",
      "Haven of Hope's use and transfer of information received from Google APIs adheres to the Google API Services User Data Policy, including the Limited Use requirements. We never sell, rent, or use your personal data for advertising or commercial AI model training.",
    ],
  },
  {
    headingZh: "資料儲存、跨境傳輸與保存期間",
    headingEn: "Storage, Security & Retention",
    paragraphsZh: [
      "網站部署於 Cloudflare Workers，會員與表單資料儲存於 Cloudflare D1 資料庫，傳輸全程採 TLS 加密。您可隨時來信申請匯出或刪除您的會員帳號與非公開申請資料。",
      "本網站目前之點數系統採鏈下複式記帳（WonderPoints），絕不生成、儲存或經手任何區塊鏈私鑰。",
    ],
    paragraphsEn: [
      "Our platform runs on Cloudflare Workers with data stored in Cloudflare D1 databases over TLS-encrypted connections. You may request export or deletion of your account and non-public submission records at any time.",
      "Our points system operates on an off-chain double-entry ledger (WonderPoints) and never generates, stores, or touches any blockchain private keys.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <LegalDocumentView
      kind="privacy"
      updatedDate="2026-12-19"
      titleZh="隱私權政策（Privacy Policy）"
      titleEn="Privacy Policy"
      subtitleZh="說明水月道場・希望之園（wonderland.ngo）如何以最小權限與去識別化原則保護您的 OAuth 身分、申請紀錄與社群資料。"
      subtitleEn="How Haven of Hope (wonderland.ngo) protects your OAuth identity, intake submissions, and community data using minimal scopes and strict de-identification."
      sections={PRIVACY_SECTIONS}
    />
  );
}
