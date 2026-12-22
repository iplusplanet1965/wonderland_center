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
    zhD: "貼上去識別化後的新話術（假客服、飆股、假檢警、AI 變聲），追蹤變體劇本。",
    enT: "Scam Narratives",
    enD: "Submit de-identified emerging scripts and track new variants.",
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
  const slugMap: Record<CohortKey, string> = {
    general_public: "public-antiscam",
    seniors: "seniors-antiscam",
    ecommerce: "ecommerce-antiscam",
    enterprise: "private-ip-rag",
  };
  const guides: Record<string, string> = {
    "zh-TW:general_public": "遇可疑立即掛斷並撥打 165 反詐騙專線；保存對話截圖與匯款紀錄。",
    "zh-TW:seniors": "白話大字提醒：不操作 ATM、不說密碼；先與家人或里長確認再撥 165。",
    "zh-TW:ecommerce": "核對官方訂單後台、停用不明退款連結；整理賣家專屬詐騙時間軸存證表。",
    "zh-TW:enterprise": "私鑰級密態保護與企業專屬私有知識庫隔離（需搭配 SealCore 載具）。",
    "en:general_public": "Verify independently via official channels, keep screenshots, and report locally.",
    "en:seniors": "Plain-language checklist plus a trusted family callback before any transfer.",
    "en:ecommerce": "Verify inside the merchant console and export a dispute evidence timeline.",
    "en:enterprise": "Key-protected confidential channel with isolated tenant knowledge base (vehicle required).",
  };
  return {
    isEnt,
    tierLabel: isEnt
      ? isEn
        ? "Tier 2 | SealCore IP Channel (SLM Vehicle required)"
        : "軌道 2｜SealCore IP 通道（需搭配專屬載具）"
      : isEn
        ? "Tier 1 | Shield Lite (no vehicle · rulepack ready)"
        : "軌道 1｜Shield 輕量防詐（免載具・可訂閱規則包）",
    profileId: `${isTw ? "tw" : "global"}-${coh.replace("_", "-")}`,
    namespace: isEnt ? "tenant/<org-id>/private-ip-rag" : `ngo/${loc}/${slugMap[coh]}`,
    status: isEnt
      ? isEn
        ? "Enterprise Pilot (wonderland.expert)"
        : "企業試點（wonderland.expert）"
      : isTw && coh === "general_public"
        ? isEn
          ? "Priority Pilot Design"
          : "優先試點設計中"
        : isEn
          ? "Planned · Seeking Seed Volunteers"
          : "籌備中・徵求種子義工",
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
              {isEn ? "Double Flywheel · Funding × Intelligence" : "雙向加成飛輪 · 資金 25% × 群眾情資"}
            </span>
            <h2 id="dual-flywheel-heading" className={`text-2xl sm:text-3xl font-extrabold ${heading}`}>
              {isEn
                ? "10 minutes of your insight becomes the next person's real-time shield"
                : "你花 10 分鐘貢獻的反詐線索，會變成下一位陌生人的即時盾牌"}
            </h2>
            <p className={`text-sm sm:text-base leading-relaxed ${muted}`}>
              {isEn
                ? "Wonderland.ngo volunteers curate scam scripts, official advisory negatives, recovery playbooks, and lawful police-reporting guides. After PII scrubbing and consensus QA, signed snapshots strengthen VeritasHE & SealCore — while 25% of net software sales from wonderland.expert flows back to sustain this community."
                : "wonderland.ngo 透過義工微任務蒐集最新詐騙情節、官方宣導負例、止損自保與合法警政存證指南；經去識別化與多人共識 QA 簽章後，持續灌溉 VeritasHE 防詐盾牌；同時，商業端 wonderland.expert 純軟體售價的 25% 也回饋公益池，讓社群長期運作。"}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <a
              href="https://wonderland.expert/demo"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#C8B182] hover:bg-[#d7c296] px-4 py-2.5 text-sm font-bold text-[#0F2438] transition"
            >
              <span>{isEn ? "See VeritasHE Demo" : "體驗 VeritasHE 成果"}</span>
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
              <span>{isEn ? "25% Giving Model" : "25% 回饋透明原則"}</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        <figure className="space-y-2">
          <img
            src="/images/watermoon/ngo-expert-flywheel.jpg"
            alt={
              isEn
                ? "Double-flywheel diagram linking wonderland.ngo volunteer micro-jobs and wonderland.expert (25% software revenue) through a configurable KB and RAG hub."
                : "雙向加成架構圖：wonderland.ngo 義工微任務與 wonderland.expert 純軟體 25% 回饋，透過可配置防詐知識庫形成雙循環。"
            }
            width={1344}
            height={756}
            loading="lazy"
            className="w-full h-auto rounded-2xl border border-[#C8B182]/30 bg-[#070c16]"
          />
          <figcaption className={`text-xs ${muted}`}>
            {isEn
              ? "Architecture preview: closed-source internals are not disclosed. Cross-site links never include donor, wallet, or order identifiers."
              : "架構示意（不揭露閉源實作細節）。所有跨站連結皆不夾帶捐贈、錢包、Email 或訂單資訊。"}
          </figcaption>
        </figure>

        {/* 5 Micro-Job Knowledge Tracks */}
        <div className="space-y-3">
          <h3 className={`text-base sm:text-lg font-bold ${heading}`}>
            {isEn
              ? "5 Volunteer Micro-Job Knowledge Tracks (Planned / Seeking Seed Editors)"
              : "5 大防詐義工微任務軌道（規劃建置中・歡迎登記種子編輯）"}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {MICRO_JOBS.map((item) => (
              <div key={item.code} className={subCard}>
                <div className="text-[11px] font-mono font-bold text-[#C8B182] mb-1">
                  TRACK {item.code}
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

        {/* Configurable Locale x Cohort Routing Preview */}
        <div className={`${subCard} space-y-4`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className={`flex items-center gap-2 text-sm font-bold ${heading}`}>
              <Globe2 className="w-4 h-4 text-[#0F9D8A]" aria-hidden="true" />
              {isEn
                ? "Configurable Locale × Cohort Knowledge Routing (Preview)"
                : "可配置「國家 × 群體」知識庫路由預覽（架構示意）"}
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
                  {k === "zh-TW" ? "🇹🇼 台灣 (zh-TW)" : "🌏 Global (en)"}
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
            <div className="grid grid-cols-1 sm:grid-cols-[140px_1fr] gap-1 sm:gap-2">
              <span className={muted}>kb_profile</span>
              <code className="font-mono font-semibold break-all">{r.profileId}</code>
              <span className={muted}>rag_namespace</span>
              <code className="font-mono font-semibold break-all">{r.namespace}</code>
              <span className={muted}>{isEn ? "Guidance Focus" : "自保／通報導向"}</span>
              <span className={dark ? "text-[#F5F2EB]" : "text-[var(--color-ink-primary)]"}>{r.guide}</span>
            </div>
          </div>
        </div>

        {/* Real Chrome Walkthrough Video */}
        <div className="space-y-2">
          <h3 className={`text-base sm:text-lg font-bold ${heading}`}>
            {isEn
              ? "See Your Contributions Become a Real Shield (30s Chrome Capture)"
              : "成果眼見為憑：VeritasHE @WLE 實拍 30 秒操作影片"}
          </h3>
          <p className={`text-xs sm:text-sm ${muted}`}>
            {isEn
              ? "Captured directly in real Google Chrome running the Phase 1 local build (synthetic demo data). Also links cleanly to wonderland.expert."
              : "真實 Google Chrome 載入 Phase 1 外掛本機版實拍（示範資料皆為合成測試文字）。"}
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
              {isEn ? "Open lightweight GIF (1.33 MB) →" : "開啟輕量 GIF 預覽（1.33 MB）→"}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
