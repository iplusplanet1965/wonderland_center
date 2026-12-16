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
import { FEATURE_FLAGS } from "@/config/featureFlags";
import { useLocale } from "@/components/i18n/LocaleProvider";
import type { PointsLedgerEntry, UserWalletProfile } from "@/types/points";

const EARN_MISSIONS = [
  {
    id: "earn-scam-report",
    title: "匿名通報可疑 AI 詐騙樣本（通過情資組驗證）",
    titleEn: "Submit a Verified De-Identified AI Scam Sample",
    points: 150,
    reputation: 30,
    tag: "AI 防詐情資",
    tagEn: "Threat Intel",
    href: "/report-scam",
    ctaLabel: "前往通報站",
    ctaLabelEn: "Open Scam Portal",
  },
  {
    id: "earn-micro-volunteer",
    title: "完成 30 分鐘遠端防詐／翻譯微任務",
    titleEn: "Complete a 30-Minute Remote Anti-Fraud or Translation Micro-Task",
    points: 180,
    reputation: 40,
    tag: "遠端義工",
    tagEn: "Remote Volunteer",
    href: "/volunteer",
    ctaLabel: "認領微任務",
    ctaLabelEn: "Claim Micro-Task",
  },
  {
    id: "earn-sop-coedit",
    title: "參與 NGO 資安檢核 SOP 或政策白皮書共筆定稿",
    titleEn: "Co-Edit an NGO Cybersecurity SOP or Policy Whitepaper",
    points: 300,
    reputation: 80,
    tag: "聯盟論壇共筆",
    tagEn: "Forum Co-Edit",
    href: "/forum",
    ctaLabel: "參與論壇共筆",
    ctaLabelEn: "Join Co-Editing",
  },
];

const REDEEM_OPTIONS = [
  {
    id: "redeem-vote-senior-audio",
    title: "公益專案投票分配：支持「高齡台語／客語防詐有聲教案」",
    titleEn: "Civic Grant Vote: Fund Multilingual Senior Anti-Fraud Audio Kits",
    description: "每投入 100 WP，聯盟合作基金即配捐對應資源投入錄製與社區據點印製。",
    descriptionEn:
      "Every 100 WP allocated unlocks matched partner funding for recording and community distribution.",
    cost: 100,
    side: "PARTNER_ECOSYSTEM" as const,
    sourceType: "GRANT_VOTE_ALLOCATION",
    badge: "專案投票分配",
    badgeEn: "Grant Voting",
  },
  {
    id: "redeem-ngo-clinic-voucher",
    title: "公益兌換：贊助 1 家小型 NGO 網域防釣魚健檢名額",
    titleEn: "Sponsor 1 Grassroots NGO Domain Anti-Phishing Clinic Slot",
    description: "將你的公益點數轉化為偏鄉／小型社福團體的資安義診優先名額。",
    descriptionEn:
      "Convert WonderPoints into priority DNS/DMARC & privacy clinic hours for a small charity.",
    cost: 250,
    side: "PARTNER_ECOSYSTEM" as const,
    sourceType: "PARTNER_RESOURCE_REDEEM",
    badge: "雙邊生態兌換",
    badgeEn: "Partner Redeem",
  },
  {
    id: "redeem-workshop-pass",
    title: "學習兌換：跨國公民資安與隱私實務線上工作坊席次",
    titleEn: "Reserve a Seat: Global Civic Security & Privacy Hands-On Workshop",
    description: "憑點數免費保留聯盟講師主持之深度實作工作坊名額與開源教材。",
    descriptionEn:
      "Redeem points for live practitioner workshops and CC-licensed curriculum materials.",
    cost: 200,
    side: "PARTNER_ECOSYSTEM" as const,
    sourceType: "LEARNING_PASS_REDEEM",
    badge: "學習資源",
    badgeEn: "Learning Pass",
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
  const [bridgeProbe, setBridgeProbe] = useState<string | null>(null);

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
            (isEn ? "Redemption failed. Please check your balance." : "兌換失敗，請確認可用點數餘額。"),
        });
        return;
      }

      setWallet(data.wallet);
      setEntries((prev) => [data.entry!, ...prev]);
      setFeedback({
        type: "ok",
        text: isEn
          ? `Appended immutable ledger entry ${data.entry.id} (-${opt.cost} WP). New balance: ${data.wallet.pointsBalance.toLocaleString("en-US")} WP.`
          : `已寫入不可變複式分錄 ${data.entry.id}（-${opt.cost} WP），最新可用餘額 ${data.wallet.pointsBalance.toLocaleString("en-US")} WP。`,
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

  async function testBridgeGuard() {
    try {
      const res = await fetch("/api/bridge/taius");
      const data = (await res.json()) as { code?: string; custodyPolicy?: string };
      setBridgeProbe(
        `HTTP ${res.status} · code=${data.code ?? "UNKNOWN"} · policy=${data.custodyPolicy ?? "NON_CUSTODIAL_NO_KEYS"}`
      );
    } catch {
      setBridgeProbe(isEn ? "Unable to reach bridge endpoint" : "無法連線測試端點");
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
              <span>{isEn ? "Earn Points" : "獲得點數（Earn）"}</span>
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
              <span>
                {isEn ? "Redeem & Grant Voting" : "雙邊兌換／專案投票分配（Redeem）"}
              </span>
            </button>
          </div>

          <span className="text-xs text-[var(--color-ink-muted)]">
            {isEn
              ? "All redemptions append verified debit entries—balances are never overwritten"
              : "所有兌換皆透過複式分錄扣點，無法直接竄改餘額"}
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
                      +{m.points} WP / +{m.reputation} REP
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
                      {opt.cost} WP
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
                      ? "Recording Entry..."
                      : "複式記帳寫入中..."
                    : wallet.pointsBalance < opt.cost
                      ? isEn
                        ? "Insufficient Balance"
                        : "餘額不足"
                      : isEn
                        ? `Allocate / Redeem ${opt.cost} WP`
                        : `使用 ${opt.cost} WP 執行分配／兌換`}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <LedgerTable entries={entries} />

      <section className="rounded-2xl bg-[var(--color-trust-navy-soft)] border border-[var(--color-trust-navy)]/20 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[var(--color-trust-navy)]">
            <Lock className="w-4 h-4 text-[var(--color-eco-teal-deep)]" />
            <span>
              {isEn
                ? "TaiUS Coin Compliance Bridge Isolation Status"
                : "台美幣（TaiUS Coin）合規橋接隔離狀態"}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[var(--color-ink-secondary)] leading-relaxed">
            {isEn ? (
              <>
                Currently `ENABLE_TAIUS_COIN_BRIDGE = {String(FEATURE_FLAGS.ENABLE_TAIUS_COIN_BRIDGE)}`. Every `/api/bridge/taius` endpoint and `TAIUS_COIN_BRIDGE` settlement rail safely blocks requests with `501 FEATURE_DISABLED`. <strong>The core platform never generates, stores, or handles any blockchain private keys.</strong>
              </>
            ) : (
              <>
                目前 `ENABLE_TAIUS_COIN_BRIDGE = {String(FEATURE_FLAGS.ENABLE_TAIUS_COIN_BRIDGE)}`。所有 `/api/bridge/taius` 端點與 `TAIUS_COIN_BRIDGE` 結算軌道皆安全攔截回傳 `501 FEATURE_DISABLED`；<strong>核心網站絕不生成、儲存或經手任何區塊鏈私鑰</strong>。
              </>
            )}
          </p>
          {bridgeProbe && (
            <div className="font-mono text-xs text-[var(--color-trust-navy-deep)] bg-white/80 inline-block rounded px-2.5 py-1 border border-[var(--color-border-subtle)]">
              {isEn ? `Live Probe: ${bridgeProbe}` : `實測回傳：${bridgeProbe}`}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={testBridgeGuard}
          className="shrink-0 rounded-lg border border-[var(--color-trust-navy)] bg-white hover:bg-[var(--color-trust-navy)] hover:text-white px-4 py-2 text-xs font-bold text-[var(--color-trust-navy)] transition-colors cursor-pointer"
        >
          {isEn ? "Verify Bridge Isolation (501)" : "驗證橋接端點安全攔截"}
        </button>
      </section>
    </div>
  );
}
