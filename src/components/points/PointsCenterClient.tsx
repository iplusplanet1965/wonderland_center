"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Coins,
  Gift,
  Lock,
  ShieldAlert,
  Sparkles,
  Vote,
} from "lucide-react";
import { PointsSummaryCard } from "@/components/points/PointsSummaryCard";
import { LedgerTable } from "@/components/points/LedgerTable";
import { useLocale } from "@/components/i18n/LocaleProvider";
import type { PointsLedgerEntry, UserWalletProfile } from "@/types/points";

const EARN_MISSIONS = [
  {
    id: "earn-scam-report",
    title: "匿名回報可疑詐騙話術（經志工團隊確認）",
    titleEn: "Submit a Verified Anonymous Scam Script",
    points: 150,
    reputation: 30,
    tag: "防詐線索",
    tagEn: "Scam Alert",
    href: "/report-scam",
    ctaLabel: "前往匿名回報",
    ctaLabelEn: "Report a Scam",
  },
  {
    id: "earn-micro-volunteer",
    title: "完成 10–30 分鐘新手防詐小任務",
    titleEn: "Complete a 10–30 Minute Anti-Fraud Action",
    points: 180,
    reputation: 40,
    tag: "熱心義工",
    tagEn: "Volunteer Action",
    href: "/volunteer",
    ctaLabel: "挑選一個任務",
    ctaLabelEn: "Pick an Action",
  },
  {
    id: "earn-sop-coedit",
    title: "協助整理防詐自保指南或參與討論投票",
    titleEn: "Help Improve Anti-Fraud Guides or Vote on Priorities",
    points: 300,
    reputation: 80,
    tag: "反詐交流廣場",
    tagEn: "Community Forum",
    href: "/forum",
    ctaLabel: "前往交流廣場",
    ctaLabelEn: "Join Forum",
  },
];

const REDEEM_OPTIONS = [
  {
    id: "redeem-vote-senior-audio",
    title: "投票支持專案：優先錄製「高齡台語／客語防詐有聲教案」",
    titleEn: "Community Vote: Fund Multilingual Senior Anti-Fraud Audio Kits",
    description: "每投入 100 公益點數，聯盟就會優先把資源投入錄製與社區據點免費發放。",
    descriptionEn:
      "Every 100 pts allocated helps prioritize partner funding for recording and free community distribution.",
    cost: 100,
    side: "PARTNER_ECOSYSTEM" as const,
    sourceType: "GRANT_VOTE_ALLOCATION",
    badge: "專案投票",
    badgeEn: "Project Vote",
  },
  {
    id: "redeem-ngo-clinic-voucher",
    title: "公益支持：贊助 1 家小型公益團體進行「防冒名詐騙信健檢」",
    titleEn: "Sponsor 1 Grassroots Nonprofit Anti-Spoofing Checkup",
    description: "把您的公益點數轉化為偏鄉／小型社福團體免費的信箱防詐騙協助名額。",
    descriptionEn:
      "Convert your points into a free email-safety and privacy checkup slot for a small nonprofit.",
    cost: 250,
    side: "PARTNER_ECOSYSTEM" as const,
    sourceType: "PARTNER_RESOURCE_REDEEM",
    badge: "公益支持",
    badgeEn: "Sponsor Slot",
  },
  {
    id: "redeem-workshop-pass",
    title: "學習兌換：防詐與隱私自保線上工作坊名額",
    titleEn: "Reserve a Seat: Practical Anti-Fraud & Privacy Workshop",
    description: "用點數免費保留聯盟講師主持的實用線上教學名額與大字版教材。",
    descriptionEn:
      "Redeem points for a live practical workshop seat and free printable safety guides.",
    cost: 200,
    side: "PARTNER_ECOSYSTEM" as const,
    sourceType: "LEARNING_PASS_REDEEM",
    badge: "學習資源",
    badgeEn: "Workshop Seat",
  },
];

export function PointsCenterClient({
  initialWallet,
  initialEntries,
}: {
  initialWallet: UserWalletProfile;
  initialEntries: PointsLedgerEntry[];
}) {
  const { isEn } = useLocale();
  const [wallet, setWallet] = useState<UserWalletProfile>(initialWallet);
  const [entries, setEntries] = useState<PointsLedgerEntry[]>(initialEntries);
  const [activeTab, setActiveTab] = useState<"earn" | "redeem">("redeem");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  async function handleRedeem(opt: (typeof REDEEM_OPTIONS)[number]) {
    setBusyId(opt.id);
    setFeedback(null);
    try {
      const res = await fetch("/api/points/ledger", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          side: opt.side,
          direction: "DEBIT",
          amount: opt.cost,
          sourceType: opt.sourceType,
          referenceId: opt.id,
          memo: isEn ? opt.titleEn : opt.title,
          status: "SETTLED",
          settlementRail: "INTERNAL_LEDGER",
          idempotencyKey: `${opt.id}-${Date.now()}`,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        entry?: PointsLedgerEntry;
        wallet?: UserWalletProfile;
      };
      if (!res.ok || !data.ok || !data.entry || !data.wallet) {
        setFeedback({
          type: "err",
          text:
            data.error ??
            (isEn ? "Redemption failed. Please check your balance." : "兌換未完成，請確認可用點數是否足夠。"),
        });
        return;
      }

      setWallet(data.wallet);
      setEntries((prev) => [data.entry!, ...prev]);
      setFeedback({
        type: "ok",
        text: isEn
          ? `Completed! Receipt ${data.entry.id} (-${opt.cost} pts). Remaining balance: ${data.wallet.pointsBalance.toLocaleString("en-US")} pts.`
          : `已完成兌換！紀錄編號 ${data.entry.id}（-${opt.cost} 點），目前可用公益點數：${data.wallet.pointsBalance.toLocaleString("en-US")} 點。`,
      });
    } catch {
      setFeedback({
        type: "err",
        text: isEn ? "Network error. Please try again later." : "網路連線異常，請稍後再試。",
      });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-8">
      <PointsSummaryCard wallet={wallet} />

      <section id="earn-redeem" className="ngo-card p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--color-border-subtle)] pb-4">
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "earn"}
              onClick={() => setActiveTab("earn")}
              className={`inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-sm font-bold transition-colors cursor-pointer ${
                activeTab === "earn"
                  ? "bg-white text-[var(--color-trust-navy)] shadow-xs"
                  : "text-[var(--color-ink-secondary)]"
              }`}
            >
              <Sparkles className="w-4 h-4 text-[var(--color-eco-teal)]" />
              <span>{isEn ? "How to Earn" : "如何獲得點數"}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "redeem"}
              onClick={() => setActiveTab("redeem")}
              className={`inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-sm font-bold transition-colors cursor-pointer ${
                activeTab === "redeem"
                  ? "bg-white text-[var(--color-trust-navy)] shadow-xs"
                  : "text-[var(--color-ink-secondary)]"
              }`}
            >
              <Gift className="w-4 h-4 text-[var(--color-action-coral)]" />
              <span>{isEn ? "Support & Redeem" : "投票支持／公益兌換"}</span>
            </button>
          </div>

          <span className="text-xs text-[var(--color-ink-muted)]">
            {isEn
              ? "Every point earned or used is logged transparently and cannot be altered"
              : "每一筆點數獲得與使用都會公開留存紀錄，無法私自塗改。"}
          </span>
        </div>

        {feedback && (
          <div
            role="status"
            className={`rounded-xl px-4 py-3 text-sm font-bold flex items-center gap-2 ${
              feedback.type === "ok"
                ? "bg-[var(--color-eco-teal-soft)] border border-teal-300 text-[var(--color-eco-teal-deep)]"
                : "bg-[var(--color-alert-crimson-soft)] border border-red-200 text-[var(--color-alert-crimson)]"
            }`}
          >
            {feedback.type === "ok" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <ShieldAlert className="w-4 h-4 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        {activeTab === "earn" ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {EARN_MISSIONS.map((m) => (
              <div
                key={m.id}
                className="rounded-xl border border-[var(--color-border-subtle)] p-5 flex flex-col justify-between gap-4 bg-slate-50/50"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[var(--color-trust-navy)]">
                      {isEn ? m.tagEn : m.tag}
                    </span>
                    <span className="tabular-nums-strict font-extrabold text-[var(--color-eco-teal-deep)]">
                      {isEn
                        ? `+${m.points} pts · +${m.reputation} trust`
                        : `+${m.points} 公益點數 / +${m.reputation} 榮譽`}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[var(--color-ink-primary)] leading-snug">
                    {isEn ? m.titleEn : m.title}
                  </h3>
                </div>
                <Link
                  href={m.href}
                  className="inline-flex items-center justify-center rounded-lg bg-[var(--color-trust-navy)] hover:bg-[var(--color-trust-navy-deep)] px-4 py-2 text-xs font-bold text-white transition-colors"
                >
                  {isEn ? `${m.ctaLabelEn} →` : `${m.ctaLabel} →`}
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {REDEEM_OPTIONS.map((opt) => (
              <div
                key={opt.id}
                className="rounded-xl border border-[var(--color-border-subtle)] p-5 flex flex-col justify-between gap-4 bg-slate-50/50"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-trust-navy-soft)] text-[var(--color-trust-navy)] px-2.5 py-0.5 font-bold">
                      <Vote className="w-3 h-3" />
                      {isEn ? opt.badgeEn : opt.badge}
                    </span>
                    <span className="tabular-nums-strict inline-flex items-center gap-1 font-extrabold text-[var(--color-action-coral)]">
                      <Coins className="w-3.5 h-3.5" />
                      {isEn ? `${opt.cost} pts` : `${opt.cost} 點`}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[var(--color-ink-primary)] leading-snug">
                    {isEn ? opt.titleEn : opt.title}
                  </h3>
                  <p className="text-xs text-[var(--color-ink-secondary)] leading-relaxed">
                    {isEn ? opt.descriptionEn : opt.description}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busyId === opt.id || wallet.pointsBalance < opt.cost}
                  onClick={() => handleRedeem(opt)}
                  className="w-full rounded-lg bg-[var(--color-action-coral)] hover:bg-[var(--color-action-coral-hover)] disabled:opacity-50 px-4 py-2 text-xs font-bold text-white cursor-pointer transition-colors"
                >
                  {busyId === opt.id
                    ? isEn
                      ? "Processing..."
                      : "處理中..."
                    : wallet.pointsBalance < opt.cost
                      ? isEn
                        ? "Insufficient Points"
                        : "點數不足"
                      : isEn
                        ? `Use ${opt.cost} pts`
                        : `使用 ${opt.cost} 點參與支持`}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <LedgerTable entries={entries} />

      <section className="rounded-2xl bg-[var(--color-trust-navy-soft)] border border-[var(--color-trust-navy)]/20 p-6 flex items-start gap-3">
        <Lock className="w-5 h-5 text-[var(--color-eco-teal-deep)] shrink-0 mt-0.5" aria-hidden="true" />
        <div className="space-y-1.5 max-w-4xl">
          <div className="text-sm font-extrabold text-[var(--color-trust-navy)]">
            {isEn
              ? "Safety & Transparency Pledge: Civic Points Only"
              : "安全與透明承諾：純公益點數，不涉金錢或虛擬貨幣"}
          </div>
          <p className="text-xs sm:text-sm text-[var(--color-ink-secondary)] leading-relaxed">
            {isEn ? (
              <>
                WonderPoints recognize your anti-fraud civic impact—they are not cash or investment assets.{" "}
                <strong>This platform never handles financial custody and never generates, stores, or asks for cryptocurrency private keys.</strong>
              </>
            ) : (
              <>
                WonderPoints 是記錄您反詐公益貢獻的榮譽與回饋點數，非現金、非投資商品。
                <strong>本網站絕不涉及金錢交易，也絕不生成、儲存或索取任何加密貨幣錢包私鑰，請安心參與。</strong>
              </>
            )}
          </p>
        </div>
      </section>
    </div>
  );
}
