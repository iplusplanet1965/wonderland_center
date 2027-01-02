"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  PhoneCall,
  Share2,
  ShieldAlert,
  ShieldCheck,
  User,
} from "lucide-react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import {
  buildLineSharePayload,
  captureSessionUtm,
  type UtmAttribution,
} from "@/lib/analytics/utmShare";

const CITIZEN_SELF_CHECK = [
  {
    id: "c1",
    label: "對方在視訊或語音通話中，刻意製造訊號不穩、畫面模糊，或通話 10–20 秒即斷線改傳文字。",
    labelEn:
      "The caller blames poor reception or blurry video, then hangs up after 10–20 seconds and switches to text.",
    weight: 2,
  },
  {
    id: "c2",
    label: "聲音極像親友或主管，但情緒異常緊迫，要求「馬上轉帳／買點數／不要告訴別人」。",
    labelEn:
      "The voice sounds exactly like a relative or manager, yet urges immediate transfer or secrecy.",
    weight: 3,
  },
  {
    id: "c3",
    label: "視訊中請對方「轉頭側臉、揮手遮住嘴唇、或說出家庭通關密語」時，對方迴避或臉部邊緣閃爍。",
    labelEn:
      "When asked to turn sideways, wave across their face, or give a family safe word, they deflect or the video flickers.",
    weight: 3,
  },
  {
    id: "c4",
    label: "收到「急難公益勸募／高回報 AI 投資」連結，網址非官方網域卻要求輸入銀行帳號或簡訊 OTP。",
    labelEn:
      "An urgent charity or AI-investment link leads to an unofficial domain asking for bank details or SMS OTPs.",
    weight: 2,
  },
  {
    id: "c5",
    label: "對方提供「AI 客服」並引導下載非官方商店 App、或要求開啟螢幕分享／遠端協助。",
    labelEn:
      "An 'AI support agent' instructs you to sideload an unofficial app or turn on screen sharing / remote control.",
    weight: 3,
  },
  {
    id: "c6",
    label: "使用未曾聯繫過的新號碼或 LINE 帳號，宣稱「手機壞了先用這個號，急需周轉」。",
    labelEn:
      "An unfamiliar phone number or messaging handle claims their phone broke and requests urgent emergency funds.",
    weight: 2,
  },
];

const SCAM_SCRIPT_LIBRARY = [
  {
    title: "AI 語音克隆 × 急難借錢話術",
    titleEn: "AI Voice Cloning × Emergency Family Bailout",
    risk: "極高風險",
    riskEn: "Critical Risk",
    channel: "電話語音 / LINE 通話",
    channelEn: "Phone / Messaging Voice Call",
    redFlags: [
      "擷取受害者親友公開社群 5–10 秒語音合成聲紋",
      "刻意在背景加入雜音掩飾語調停頓與機械尾音",
      "避開回撥原電話，催促 15 分鐘內完成匯款",
    ],
    redFlagsEn: [
      "Synthesizes a loved one's voice from 5–10 seconds of public social video",
      "Adds artificial static to mask unnatural pauses or metallic artifacts",
      "Refuses callbacks on known numbers and demands wire transfer within 15 minutes",
    ],
    countermeasure: "立刻掛斷！直接回撥原本儲存的電話號碼，並核對事先約定的「家庭通關密語」。",
    countermeasureEn:
      "Hang up immediately. Call back using the number already saved in your contacts and verify your pre-agreed family safe word.",
  },
  {
    title: "AI 換臉視訊（Deepfake）× 冒充主管／檢警",
    titleEn: "Deepfake Video × Executive or Official Impersonation",
    risk: "極高風險",
    riskEn: "Critical Risk",
    channel: "視訊會議 / 通訊軟體",
    channelEn: "Video Calls / Conferencing",
    redFlags: [
      "僅正面定格入鏡、光影與頸部交界處偶爾模糊",
      "要求財務人員繞過正常審批流程匯出緊急款項",
      "假冒檢警要求將存款轉入「監管安全帳戶」",
    ],
    redFlagsEn: [
      "Fixed front-facing angle with subtle lighting glitches near the jawline or neck",
      "Pressures finance staff to bypass dual-approval controls for urgent wires",
      "Fake officials demanding funds be moved into a 'safe custody account'",
    ],
    countermeasure: "請對方做側臉與手部遮擋測試；公務機關與銀行絕不會以視訊做筆錄或要求轉帳監管。",
    countermeasureEn:
      "Ask the caller to turn sideways and pass a hand across their face. Law enforcement and banks never require transfers to 'escrow' accounts.",
  },
  {
    title: "AI 釣魚信 × 假冒公益團體緊急勸募",
    titleEn: "Generative Phishing × Spoofed NGO Relief Appeals",
    risk: "高風險",
    riskEn: "High Risk",
    channel: "Email / 社群廣告",
    channelEn: "Email / Social Ads",
    redFlags: [
      "利用重大天災或社會事件，以 AI 生成逼真受災圖文",
      "寄件網域與正牌 NGO 差一兩個字母（如 `.org-help.xyz`）",
      "引導輸入信用卡 OTP 或網路銀行帳密以「驗證捐款」",
    ],
    redFlagsEn: [
      "Pairs AI-fabricated disaster imagery with urgent emotional donation appeals",
      "Uses lookalike sender domains (e.g., `.org-help.xyz`) mimicking real charities",
      "Harvests card OTPs or banking logins under the guise of 'donor verification'",
    ],
    countermeasure: "切勿直接點信中連結；一律自行搜尋並核對官方網域、公益勸募字號與公開帳戶。",
    countermeasureEn:
      "Never click embedded donation links. Navigate directly to the organization's verified domain and confirm its official charity registration.",
  },
];

const NGO_AUDIT_CHECKLIST = [
  {
    id: "n1",
    category: "郵件防偽",
    categoryEn: "Email Auth",
    item: "組織網域已完整設定 SPF、DKIM 與 DMARC（信箱防冒名設定，建議設為隔離或拒收），防範假冒勸募信。",
    itemEn:
      "Set up SPF, DKIM, and DMARC (anti-spoofing email checks, set to quarantine or reject) across organization domains to stop fake donation emails.",
  },
  {
    id: "n2",
    category: "帳密防線",
    categoryEn: "2FA Defense",
    item: "所有幹部、財務與粉專管理員帳號皆啟用硬體金鑰或 App 雙重驗證（避免僅用簡訊驗證碼）。",
    itemEn:
      "Require hardware passkeys or authenticator-app 2FA for all leadership, finance, and social-media admin accounts.",
  },
  {
    id: "n3",
    category: "財務雙核",
    categoryEn: "Wire Verification",
    item: "大額匯款或緊急撥款前，請另外透過其他管道再次口頭確認，不要只依視訊或語音指示付款。",
    itemEn:
      "Mandate out-of-band secondary confirmation for disbursements; never authorize transfers solely from video or voice calls.",
  },
  {
    id: "n4",
    category: "服務對象隱私",
    categoryEn: "Client Privacy",
    item: "禁止將尚未隱藏姓名、病歷與對話紀錄的真實資料直接貼入公開 AI 工具做摘要或翻譯。",
    itemEn:
      "Prohibit pasting unredacted client names, medical records, or case notes into public consumer AI tools.",
  },
  {
    id: "n5",
    category: "志工交接",
    categoryEn: "Offboarding",
    item: "建立最小權限與離任 24 小時內收回雲端硬碟／表單權限的標準步驟。",
    itemEn:
      "Enforce least-privilege access and revoke shared drive/form credentials within 24 hours of volunteer offboarding.",
  },
  {
    id: "n6",
    category: "事件演練",
    categoryEn: "Drills",
    item: "備妥「假冒粉專／釣魚網站 15 分鐘下架檢舉與捐款人公告範本」，每半年演練一次。",
    itemEn:
      "Maintain a pre-drafted 15-minute takedown and donor-advisory template for spoofed pages and rehearse semi-annually.",
  },
];

export function AudienceSwitcher() {
  const { isEn } = useLocale();
  const [audience, setAudience] = useState<"citizen" | "org">("citizen");
  const [checkedCitizen, setCheckedCitizen] = useState<string[]>([]);
  const [checkedOrg, setCheckedOrg] = useState<string[]>(["n1", "n2"]);
  const [sessionUtm, setSessionUtm] = useState<UtmAttribution | null>(null);

  useEffect(() => {
    const captured = captureSessionUtm(
      window.location.search,
      window.sessionStorage,
      window.location.pathname
    );
    setSessionUtm(captured);
  }, []);

  const riskScore = CITIZEN_SELF_CHECK.reduce(
    (sum, item) => (checkedCitizen.includes(item.id) ? sum + item.weight : sum),
    0
  );
  const lineShare = buildLineSharePayload({
    riskScore,
    maxScore: 15,
    isEn,
    utm: sessionUtm,
  });

  const orgProgress = Math.round((checkedOrg.length / NGO_AUDIT_CHECKLIST.length) * 100);

  function toggleItem(list: string[], setList: (v: string[]) => void, id: string) {
    setList(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  }

  return (
    <section
      id="toolkit"
      aria-label={isEn ? "Citizen and NGO anti-fraud guide switcher" : "一般民眾與公益團體防詐指引切換"}
      className="space-y-6 scroll-mt-24"
    >
      {/* Dual Audience Tabs */}
      <div className="ngo-card p-2 flex flex-col sm:flex-row gap-2">
        <button
          type="button"
          role="tab"
          aria-selected={audience === "citizen"}
          onClick={() => setAudience("citizen")}
          className={`flex-1 flex items-center justify-center gap-2.5 rounded-lg px-4 py-3.5 text-sm sm:text-base font-bold transition-colors cursor-pointer ${
            audience === "citizen"
              ? "bg-[var(--color-trust-navy)] text-white shadow-xs"
              : "text-[var(--color-ink-secondary)] hover:bg-slate-100"
          }`}
        >
          <User className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span>
            {isEn
              ? "Citizens Self-Defense (Fake Video & Voice Check)"
              : "一般民眾自保專區（AI 換臉／變聲辨識）"}
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={audience === "org"}
          onClick={() => setAudience("org")}
          className={`flex-1 flex items-center justify-center gap-2.5 rounded-lg px-4 py-3.5 text-sm sm:text-base font-bold transition-colors cursor-pointer ${
            audience === "org"
              ? "bg-[var(--color-eco-teal-deep)] text-white shadow-xs"
              : "text-[var(--color-ink-secondary)] hover:bg-slate-100"
          }`}
        >
          <Building2 className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span>
            {isEn
              ? "NGOs & Enterprises (Safety Check & Guide)"
              : "NGO／企業／決策者專區（安全檢核與處理步驟）"}
          </span>
        </button>
      </div>

      {audience === "citizen" ? (
        <div className="space-y-8">
          <div className="ngo-card p-6 sm:p-8 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--color-border-subtle)] pb-4">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--color-alert-crimson)]">
                  <ClipboardCheck className="w-4 h-4" />
                  {isEn ? "3-Minute Anti-Fraud Self-Check" : "3 分鐘即時防詐自測清單"}
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[var(--color-trust-navy)] mt-1">
                  {isEn
                    ? "How many of these warning signs match your call or message?"
                    : "剛剛的通話、視訊或訊息，符合以下幾項？"}
                </h2>
              </div>
              <div className="shrink-0 rounded-xl bg-slate-100 px-4 py-2 text-right">
                <div className="text-xs text-[var(--color-ink-muted)]">
                  {isEn ? "Live Risk Score" : "目前風險指數"}
                </div>
                <div
                  className={`tabular-nums-strict text-xl font-extrabold ${
                    riskScore >= 5
                      ? "text-[var(--color-alert-crimson)]"
                      : riskScore >= 2
                        ? "text-[var(--color-action-coral)]"
                        : "text-[var(--color-eco-teal-deep)]"
                  }`}
                >
                  {riskScore} / 15
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {CITIZEN_SELF_CHECK.map((item) => {
                const checked = checkedCitizen.includes(item.id);
                return (
                  <label
                    key={item.id}
                    className={`flex items-start gap-3 rounded-xl border p-4 cursor-pointer transition-colors ${
                      checked
                        ? "border-[var(--color-alert-crimson)] bg-[var(--color-alert-crimson-soft)]/70"
                        : "border-[var(--color-border-subtle)] hover:bg-slate-50"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleItem(checkedCitizen, setCheckedCitizen, item.id)}
                      className="mt-1 h-4 w-4 accent-[var(--color-alert-crimson)] shrink-0"
                    />
                    <span className="text-sm text-[var(--color-ink-primary)] leading-relaxed">
                      {isEn ? item.labelEn : item.label}
                    </span>
                  </label>
                );
              })}
            </div>

            <div
              className={`rounded-xl p-4 sm:p-5 border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                riskScore >= 5
                  ? "bg-[var(--color-alert-crimson-soft)] border-red-300 text-red-950"
                  : riskScore >= 2
                    ? "bg-[var(--color-action-coral-soft)] border-orange-300 text-orange-950"
                    : "bg-[var(--color-eco-teal-soft)] border-teal-300 text-teal-950"
              }`}
            >
              <div className="flex items-start gap-3">
                {riskScore >= 2 ? (
                  <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-[var(--color-alert-crimson)]" />
                ) : (
                  <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5 text-[var(--color-eco-teal-deep)]" />
                )}
                <div className="text-sm space-y-1">
                  <div className="font-bold">
                    {riskScore >= 5
                      ? isEn
                        ? "High likelihood of an AI scam! End the call and halt any transfer immediately."
                        : "高度疑似 AI 詐騙！請立刻停止通話與任何轉帳操作"
                      : riskScore >= 2
                        ? isEn
                          ? "Suspicious signals detected—verify via an independent second channel before acting."
                          : "存在可疑風險訊號，建議改以第二管道（原電話／面談）查證"
                        : isEn
                          ? "Check any matching scenarios above for instant risk scoring and response steps."
                          : "勾選上方符合的狀況，即可查看目前的風險判斷與處理建議"}
                  </div>
                  <p className="text-xs sm:text-sm opacity-90">
                    {isEn ? (
                      <>
                        Golden Rule: <strong>STOP (hang up) → VERIFY (call saved number + family safe word) → ASK (anti-fraud hotline 165)</strong>.
                      </>
                    ) : (
                      <>
                        黃金口訣：<strong>停（立刻掛斷）→ 查（原號碼回撥＋家庭通關密語）→ 問（撥打 165 反詐騙專線）</strong>。
                      </>
                    )}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <a
                  href={lineShare.lineHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="line-share-btn"
                  data-utm-campaign={sessionUtm?.utm_campaign ?? ""}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#06C755] hover:bg-[#05b34c] px-3.5 py-2 text-xs font-bold text-white transition-colors"
                >
                  <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                  {isEn ? "Share to LINE" : "分享到 LINE 家庭群組"}
                </a>
                <a
                  href="tel:165"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-trust-navy)] px-3.5 py-2 text-xs font-bold text-white"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  {isEn ? "165 Hotline" : "165 反詐騙"}
                </a>
                <Link
                  href="/report-scam"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-action-coral)] px-3.5 py-2 text-xs font-bold text-white"
                >
                  {isEn ? "Report Anonymously" : "匿名通報樣本"}
                </Link>
              </div>
            </div>
          </div>

          <div id="scam-patterns" className="space-y-4">
            <h3 className="text-xl font-extrabold text-[var(--color-trust-navy)]">
              {isEn ? "Active AI Scam Script & Red-Flag Library" : "最新 AI 詐騙話術與破綻拆解庫"}
            </h3>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {SCAM_SCRIPT_LIBRARY.map((scam) => (
                <article
                  key={scam.title}
                  className="ngo-card border-t-4 border-t-[var(--color-alert-crimson)] p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-alert-crimson-soft)] text-[var(--color-alert-crimson)] px-2.5 py-0.5 font-bold">
                        <ShieldAlert className="w-3.5 h-3.5" />
                        {isEn ? scam.riskEn : scam.risk}
                      </span>
                      <span className="text-[var(--color-ink-muted)] font-medium">
                        {isEn ? scam.channelEn : scam.channel}
                      </span>
                    </div>
                    <h4 className="text-base font-bold text-[var(--color-ink-primary)]">
                      {isEn ? scam.titleEn : scam.title}
                    </h4>
                    <ul className="space-y-1.5 text-sm text-[var(--color-ink-secondary)] list-disc pl-4">
                      {(isEn ? scam.redFlagsEn : scam.redFlags).map((flag) => (
                        <li key={flag}>{flag}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-lg bg-[var(--color-trust-navy-soft)] p-3 text-xs text-[var(--color-trust-navy-deep)] leading-relaxed">
                    <strong>{isEn ? "Countermeasure: " : "反制做法："}</strong>
                    {isEn ? scam.countermeasureEn : scam.countermeasure}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          <div className="ngo-card p-6 sm:p-8 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--color-border-subtle)] pb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-eco-teal-deep)]">
                  NGO & Enterprise Resilience Checklist
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[var(--color-trust-navy)] mt-1">
                  {isEn
                    ? "Organizational AI Security & Anti-Phishing Audit"
                    : "組織 AI 資安與防釣魚自我檢核清單"}
                </h2>
              </div>
              <div className="min-w-[160px] space-y-1">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-[var(--color-ink-muted)]">
                    {isEn ? "Readiness" : "完成度"}
                  </span>
                  <span className="tabular-nums-strict text-[var(--color-eco-teal-deep)]">
                    {orgProgress}%
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className="h-full bg-[var(--color-eco-teal)] transition-all duration-200"
                    style={{ width: `${orgProgress}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              {NGO_AUDIT_CHECKLIST.map((row) => {
                const checked = checkedOrg.includes(row.id);
                return (
                  <label
                    key={row.id}
                    className={`flex items-start gap-3 rounded-xl border p-4 cursor-pointer transition-colors ${
                      checked
                        ? "border-[var(--color-eco-teal)] bg-[var(--color-eco-teal-soft)]/60"
                        : "border-[var(--color-border-subtle)] hover:bg-slate-50"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleItem(checkedOrg, setCheckedOrg, row.id)}
                      className="mt-1 h-4 w-4 accent-[var(--color-eco-teal-deep)] shrink-0"
                    />
                    <div className="text-sm leading-relaxed">
                      <span className="inline-block rounded bg-slate-200/80 px-2 py-0.5 text-xs font-bold text-[var(--color-trust-navy)] mr-2">
                        {isEn ? row.categoryEn : row.category}
                      </span>
                      <span className="text-[var(--color-ink-primary)]">
                        {isEn ? row.itemEn : row.item}
                      </span>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="ngo-card p-6 space-y-4">
              <div className="flex items-center gap-2 text-[var(--color-trust-navy)]">
                <CheckCircle2 className="w-5 h-5 text-[var(--color-eco-teal)]" />
                <h3 className="text-lg font-bold">
                  {isEn
                    ? "15-Minute Spoofed Fundraising & Phishing Response Guide"
                    : "遭冒名勸募／釣魚事件 15 分鐘緊急處理步驟"}
                </h3>
              </div>
              <ol className="space-y-3 text-sm text-[var(--color-ink-secondary)] list-decimal pl-5">
                {isEn ? (
                  <>
                    <li>
                      <strong>0–5 min (Preserve Evidence):</strong> Capture spoofed URLs, social post IDs, fraudulent bank accounts, and raw email headers before takedown.
                    </li>
                    <li>
                      <strong>5–10 min (Dual Escalation):</strong> Report to anti-fraud authorities, file registrar/platform abuse tickets, and submit patterns to our{" "}
                      <Link href="/report-scam" className="font-bold text-[var(--color-action-coral)] underline">
                        Anonymous Scam Portal
                      </Link>
                      .
                    </li>
                    <li>
                      <strong>10–15 min (Transparent Advisory):</strong> Pin a public alert on your official domain listing sole legitimate donation channels and victim guidance.
                    </li>
                  </>
                ) : (
                  <>
                    <li>
                      <strong>0–5 分鐘（保全證據）：</strong>完整截圖偽冒網址、社群貼文 ID、收款帳號與郵件原始標頭（Header），切勿直接刪除。
                    </li>
                    <li>
                      <strong>5–10 分鐘（雙重通報）：</strong>通報 165 反詐騙、向網域註冊商／社群平台提交釣魚下架申請，並於本聯盟{" "}
                      <Link href="/report-scam" className="font-bold text-[var(--color-action-coral)] underline">
                        匿名通報站
                      </Link>{" "}
                      共享特徵。
                    </li>
                    <li>
                      <strong>10–15 分鐘（透明公告）：</strong>於官網置頂與既有名單發布防詐聲明，載明唯一官方捐款管道並提醒已匯款民眾保留收據報案。
                    </li>
                  </>
                )}
              </ol>
            </div>

            <div className="ngo-card p-6 space-y-4 bg-[var(--color-trust-navy-soft)]/50">
              <div className="flex items-center gap-2 text-[var(--color-trust-navy)]">
                <FileText className="w-5 h-5 text-[var(--color-trust-navy)]" />
                <h3 className="text-lg font-bold">
                  {isEn ? "Policy Whitepapers & Governance Briefs" : "政策白皮書與跨界治理建議"}
                </h3>
              </div>
              <ul className="space-y-2.5 text-sm text-[var(--color-ink-secondary)]">
                {isEn ? (
                  <>
                    <li>
                      • <strong>Civil Society AI Anti-Fraud Whitepaper 2026</strong>: Advocating verified NGO domain allowlists and fast-track deepfake ad takedowns with telecoms and platforms.
                    </li>
                    <li>
                      • <strong>Minimum Client Privacy Standard for NGOs</strong>: Free client-side personal-data hiding guides for human-rights, welfare, and patient-advocacy teams.
                    </li>
                  </>
                ) : (
                  <>
                    <li>
                      • <strong>《公民社會 AI 詐騙防禦白皮書 2026》</strong>：倡議電信與平台建立「公益組織網域白名單與深偽廣告快速下架通道」。
                    </li>
                    <li>
                      • <strong>《公益團體保護個案隱私最低標準》</strong>：提供人權、社福與病人自主團體免費且簡單的做法，直接在自己的電腦上隱藏個資。
                    </li>
                  </>
                )}
              </ul>
              <div className="pt-2 flex flex-wrap gap-2.5">
                <Link
                  href="/volunteer?issue=ai-security-anti-fraud"
                  className="rounded-lg bg-[var(--color-trust-navy)] px-4 py-2 text-xs font-bold text-white"
                >
                  {isEn ? "Request NGO Security Clinic" : "預約 NGO 資安義診"}
                </Link>
                <Link
                  href="/forum/groups#wg-ngo-privacy-clinic"
                  className="rounded-lg border border-[var(--color-trust-navy)] px-4 py-2 text-xs font-bold text-[var(--color-trust-navy)]"
                >
                  {isEn ? "Join Privacy Clinic Group" : "加入隱私義診行動小隊"}
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
