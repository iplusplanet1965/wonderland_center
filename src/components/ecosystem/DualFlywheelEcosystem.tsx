"use client";

import { useState } from "react";
import { ArrowUpRight, Globe2, ShieldCheck } from "lucide-react";
import { useLocale } from "@/components/i18n/LocaleProvider";

type LocaleKey = "zh-TW" | "en";
type CohortKey = "general_public" | "seniors" | "ecommerce" | "enterprise";

const MICRO_JOBS = [
  {
    code: "01",
    zhT: "投稿新詐騙情節",
    zhD: "貼上已隱藏個資的新話術（假客服、飆股、假檢警、AI 變聲），追蹤變體劇本。",
    enT: "Scam Narratives",
    enD: "Submit anonymized emerging scripts and track new variants.",
  },
  {
    code: "02",
    zhT: "標記語料與宣導負例",
    zhD: "區分「真詐騙」與「165 官方宣導文／新聞」，幫 AI 顯著降低誤報率。",
    enT: "Corpora & Negatives",
    enD: "Separate real scams from official advisories to lower false positives.",
  },
  {
    code: "03",
    zhT: "整理偵測邏輯與線索",
    zhD: "把經驗歸納成可驗證的特徵組合與判斷規則，反哺防護工具。",
    enT: "Detection Logic",
    enD: "Turn practical expertise into structured cues and detection rules.",
  },
  {
    code: "04",
    zhT: "遇詐止損自保步驟",
    zhD: "編寫黃金前 15 分鐘凍結、掛失、改密碼與心理支持清單。",
    enT: "Loss Mitigation",
    enD: "Write first-15-minute freeze, recovery, and self-protection checklists.",
  },
  {
    code: "05",
    zhT: "合法存證與警政通報",
    zhD: "整理對話截圖與匯款時間軸模板，協助警方合法追查（絕非私刑反駭）。",
    enT: "Lawful Police Assist",
    enD: "Prepare evidence-timeline templates and official reporting guides.",
  },
];

const COHORT_OPTIONS: Array<{ id: CohortKey; zh: string; en: string }> = [
  { id: "general_public", zh: "一般大眾", en: "General Public" },
  { id: "seniors", zh: "銀髮長輩", en: "Seniors" },
  { id: "ecommerce", zh: "跨境電商賣家", en: "E-Commerce" },
  { id: "enterprise", zh: "企業智財（IP）", en: "Enterprise IP" },
];

function resolveRoutePreview(loc: LocaleKey, coh: CohortKey, isEn: boolean) {
  const isEnt = coh === "enterprise";
  const isTw = loc === "zh-TW";
  const guides: Record<string, string> = {
    "zh-TW:general_public": "遇可疑立即掛斷並撥打 165 反詐騙專線；保存對話截圖與匯款紀錄。",
    "zh-TW:seniors": "白話大字提醒：不操作 ATM、不說密碼；先與家人或里長確認再撥 165。",
    "zh-TW:ecommerce": "核對官方訂單後台、停用不明退款連結；整理賣家專屬詐騙時間軸存證表。",
    "zh-TW:enterprise": "提供企業專屬隱私保護與內部資料隔離（由合作夥伴技術支援）。",
    "en:general_public": "Verify independently via official channels, keep screenshots, and report locally.",
    "en:seniors": "Plain-language checklist plus a trusted family callback before any transfer.",
    "en:ecommerce": "Verify inside the merchant console and export a dispute evidence timeline.",
    "en:enterprise": "Dedicated privacy protection for internal documents and teams (partner-supported).",
  };
  return {
    isEnt,
    tierLabel: isEnt
      ? isEn
        ? "Enterprise Track | Private Protection (Partner Tech Support)"
        : "企業守護軌道｜專屬隱私保護方案（合作夥伴技術支援）"
      : isEn
        ? "Public Track | Free Anti-Fraud Guides & Alert Updates"
        : "一般民眾軌道｜免費防詐指引與提醒更新",
    audienceLabel: `${isTw ? "台灣" : "Global"} · ${
      COHORT_OPTIONS.find((o) => o.id === coh)?.[isEn ? "en" : "zh"] ?? coh
    }`,
    focusLabel: isEnt
      ? isEn
        ? "Protected internal documents & team privacy"
        : "保護公司機密文件與內部資料不外洩"
      : isEn
        ? "Shared community scam warnings & recovery steps"
        : "整理常見詐騙話術、辨識口訣與自保步驟",
    status: isEnt
      ? isEn
        ? "Partner Pilot (wonderland.expert)"
        : "合作夥伴企業試點（wonderland.expert）"
      : isTw && coh === "general_public"
        ? isEn
          ? "Priority Track"
          : "優先開放中"
        : isEn
          ? "Welcoming Volunteers"
          : "籌備中・徵求熱心志工",
    guide: guides[`${loc}:${coh}`],
  };
}

export function DualFlywheelEcosystem({ variant = "dark" }: { variant?: "dark" | "light" }) {
  const { isEn } = useLocale();
  const [loc, setLoc] = useState<LocaleKey>("zh-TW");
  const [coh, setCoh] = useState<CohortKey>("general_public");

  const dark = variant === "dark";
  const r = resolveRoutePreview(loc, coh, isEn);

  const shell = dark
    ? "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14"
    : "space-y-6";
  const card = dark
    ? "rounded-3xl bg-[#0F2438] border border-[#C8B182]/30 p-6 sm:p-8 text-[#F5F2EB] shadow-xl space-y-6"
    : "ngo-card p-6 sm:p-8 space-y-6 border-t-4 border-t-[var(--color-eco-teal-deep)]";
  const subCard = dark
    ? "rounded-2xl bg-[#0A1929]/90 border border-[#C8B182]/25 p-4"
    : "rounded-xl bg-slate-50 border border-[var(--color-border-subtle)] p-4";
  const heading = dark ? "text-[#F5E9C8]" : "text-[var(--color-trust-navy)]";
  const muted = dark ? "text-[#F5F2EB]/75" : "text-[var(--color-ink-secondary)]";
  const eyebrow = dark ? "text-[#7FD6CB]" : "text-[var(--color-eco-teal-deep)]";

  return (
    <section className={shell} id="dual-flywheel" aria-labelledby="dual-flywheel-heading">
      <div className={card}>
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <span className={`inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider ${eyebrow}`}>
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              {isEn ? "Double Flywheel · Funding × Community" : "雙向加成飛輪 · 資金 25% × 群眾力量"}
            </span>
            <h2 id="dual-flywheel-heading" className={`text-2xl sm:text-3xl font-extrabold ${heading}`}>
              {isEn
                ? "10 minutes of your insight becomes the next person's real-time shield"
                : "你花 10 分鐘貢獻的反詐線索，會變成下一位陌生人的即時盾牌"}
            </h2>
            <p className={`text-sm sm:text-base leading-relaxed ${muted}`}>
              {isEn
                ? "Wonderland.ngo volunteers gather scam scripts, official advisory examples, recovery steps, and lawful reporting guides. After personal details are automatically hidden and reviewed by volunteers, these insights strengthen public anti-fraud shields—while 25% of net pure-software sales from wonderland.expert helps sustain this community. Mode 2 is excluded."
                : "wonderland.ngo 的熱心志工幫忙蒐集最新詐騙話術、區分官方宣導訊息、整理自保與合法報案步驟；經過自動隱藏個資與志工團隊核對後，會變成保護大家的即時提醒。同時，技術支持夥伴 wonderland.expert 也將純軟體收入（未稅）的 25% 回饋公益，讓反詐行動能長久運作。Mode 2 不計入。"}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <a
              href="https://wonderland.expert/demo"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#C8B182] hover:bg-[#d7c296] px-4 py-2.5 text-sm font-bold text-[#0F2438] transition"
            >
              <span>{isEn ? "See Protection Demo" : "看看防詐成果示範"}</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
            <a
              href="https://wonderland.expert/about-giving.html"
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                dark
                  ? "border-[#C8B182]/45 text-[#F5E9C8] hover:bg-white/5"
                  : "border-[var(--color-border-strong)] text-[var(--color-trust-navy)] hover:bg-slate-50"
              }`}
            >
              <span>{isEn ? "25% Giving Model" : "25% 公益回饋說明"}</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        <figure className="space-y-2">
          <img
            src="/images/watermoon/ngo-expert-flywheel.jpg"
            alt={
              isEn
                ? "Double-flywheel diagram showing how volunteer anti-fraud contributions and 25% software revenue support reinforce each other."
                : "雙向加成示意圖：熱心志工整理防詐線索，搭配技術夥伴純軟體收入 25% 公益回饋，形成持續守護大家的循環。"
            }
            width={1344}
            height={756}
            loading="lazy"
            className="w-full h-auto rounded-2xl border border-[#C8B182]/30 bg-[#070c16]"
          />
          <figcaption className={`text-xs ${muted}`}>
            {isEn
              ? "Illustration only. Cross-site links never carry donor, wallet, email, or order details."
              : "運作示意圖。所有跨站連結皆不會夾帶捐贈、錢包、Email 或個人資訊。"}
          </figcaption>
        </figure>

        {/* 5 Volunteer Action Tracks */}
        <div className="space-y-3">
          <h3 className={`text-base sm:text-lg font-bold ${heading}`}>
            {isEn
              ? "5 Ways Anyone Can Contribute (No Tech Skills Required)"
              : "5 種人人都做得到的幫忙方式（免電腦專長）"}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {MICRO_JOBS.map((item) => (
              <div key={item.code} className={subCard}>
                <div className="text-[11px] font-mono font-bold text-[#C8B182] mb-1">
                  {isEn ? `WAY ${item.code}` : `方式 ${item.code}`}
                </div>
                <div className={`text-sm font-bold leading-snug ${dark ? "text-[#F5F2EB]" : "text-[var(--color-ink-primary)]"}`}>
                  {isEn ? item.enT : item.zhT}
                </div>
                <p className={`text-xs mt-1.5 leading-relaxed ${muted}`}>
                  {isEn ? item.enD : item.zhD}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Audience Guidance Preview */}
        <div className={`${subCard} space-y-4`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className={`flex items-center gap-2 text-sm font-bold ${heading}`}>
              <Globe2 className="w-4 h-4 text-[#0F9D8A]" aria-hidden="true" />
              {isEn
                ? "Different Safety Guides for Different People"
                : "依對象切換防詐守護重點（預覽）"}
            </div>
            <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-400/40 self-start">
              {r.status}
            </span>
          </div>

          <div className="flex flex-wrap gap-4">
            <div className="flex flex-wrap items-center gap-1.5">
              {(["zh-TW", "en"] as LocaleKey[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setLoc(k)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                    loc === k
                      ? "bg-[#0F9D8A] border-[#0F9D8A] text-white"
                      : dark
                        ? "border-white/20 text-[#F5F2EB]/80 hover:border-[#7FD6CB]"
                        : "border-slate-300 text-slate-700 hover:border-[#0F9D8A]"
                  }`}
                >
                  {k === "zh-TW" ? "🇹🇼 台灣 (繁中)" : "🌏 國際 (EN)"}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {COHORT_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setCoh(opt.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                    coh === opt.id
                      ? "bg-[#C8B182] border-[#C8B182] text-[#0F2438]"
                      : dark
                        ? "border-white/20 text-[#F5F2EB]/80 hover:border-[#C8B182]"
                        : "border-slate-300 text-slate-700 hover:border-[#C8B182]"
                  }`}
                >
                  {isEn ? opt.en : opt.zh}
                </button>
              ))}
            </div>
          </div>

          <div
            className={`rounded-xl p-4 text-xs sm:text-sm space-y-2 border ${
              dark
                ? "bg-[#070f1a] border-[#C8B182]/30"
                : "bg-white border-[var(--color-border-strong)]"
            }`}
          >
            <div className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
              r.isEnt
                ? dark
                  ? "bg-amber-500/20 text-amber-300 border border-amber-400/50"
                  : "bg-amber-100 text-amber-900 border border-amber-400/70"
                : dark
                  ? "bg-teal-500/20 text-[#7FD6CB] border border-teal-400/45"
                  : "bg-teal-50 text-teal-800 border border-teal-500/45"
            }`}>
              {r.tierLabel}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-[120px_1fr] gap-1 sm:gap-2">
              <span className={muted}>{isEn ? "Target Group" : "服務地區與對象"}</span>
              <span className="font-semibold">{r.audienceLabel}</span>
              <span className={muted}>{isEn ? "Protection Focus" : "防詐指引重點"}</span>
              <span className="font-semibold">{r.focusLabel}</span>
              <span className={muted}>{isEn ? "First Step" : "遇到可疑先這樣做"}</span>
              <span className={dark ? "text-[#F5F2EB]" : "text-[var(--color-ink-primary)]"}>{r.guide}</span>
            </div>
          </div>
        </div>

        {/* Real Walkthrough Video */}
        <div className="space-y-2">
          <h3 className={`text-base sm:text-lg font-bold ${heading}`}>
            {isEn
              ? "See How Community Insights Become Real Scam Alerts (30s Video)"
              : "成果眼見為憑：30 秒看懂防詐提醒如何運作"}
          </h3>
          <p className={`text-xs sm:text-sm ${muted}`}>
            {isEn
              ? "30-second real walkthrough showing how community insights power scam alerts (using sample test messages)."
              : "實際操作畫面示範（30 秒看懂防詐提醒如何運作，畫面皆為模擬測試文字）。"}
          </p>
          <video
            controls
            playsInline
            preload="metadata"
            poster="/images/watermoon/walkthrough-poster.png"
            width={1280}
            height={820}
            className="w-full h-auto rounded-2xl border border-[#C8B182]/35 bg-[#070c16]"
          >
            <source src="/videos/veritashe_wle_walkthrough.mp4" type="video/mp4" />
          </video>
          <div className="flex flex-wrap gap-3 pt-1">
            <a
              href="/videos/veritashe_wle_walkthrough_lite.gif"
              target="_blank"
              rel="noopener noreferrer"
              className={`text-xs font-bold underline underline-offset-4 ${eyebrow}`}
            >
              {isEn ? "Open animated preview (1.3 MB) →" : "開啟輕量動態預覽（1.3 MB）→"}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
