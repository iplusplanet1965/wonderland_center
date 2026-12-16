"use client";

import { Award, Clock, Coins, Lock, ShieldCheck } from "lucide-react";
import { FEATURE_FLAGS } from "@/config/featureFlags";
import { useLocale } from "@/components/i18n/LocaleProvider";
import type { UserWalletProfile } from "@/types/points";

export function PointsSummaryCard({ wallet }: { wallet: UserWalletProfile }) {
  const { isEn } = useLocale();
  const bridgeEnabled = FEATURE_FLAGS.ENABLE_TAIUS_COIN_BRIDGE && wallet.taiusCoinBridgeEnabled;

  return (
    <section
      aria-label={isEn ? "Dual-track points and reputation summary" : "雙軌點數與聲譽總覽"}
      className="space-y-4"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--color-eco-teal-deep)]">
            <ShieldCheck className="w-4 h-4" />
            <span>
              Dual-Track Account · {isEn ? wallet.displayNameEn ?? "Haven of Hope Volunteer" : wallet.displayName}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--color-trust-navy)] mt-1">
            {isEn
              ? "Bilateral Points Hub & Immutable Double-Entry Ledger"
              : "雙邊共用點數中心與不可變複式帳本"}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            disabled={!bridgeEnabled}
            data-testid="taius-wallet-btn"
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-bold border transition-colors ${
              bridgeEnabled
                ? "bg-[var(--color-trust-navy)] text-white border-[var(--color-trust-navy)] cursor-pointer"
                : "bg-slate-100 text-slate-500 border-[var(--color-border-strong)] cursor-not-allowed"
            }`}
            title={
              isEn
                ? "Locked by ENABLE_TAIUS_COIN_BRIDGE feature flag during Phase 1"
                : "受 ENABLE_TAIUS_COIN_BRIDGE Feature Flag 鎖定，Phase 1 不開放錢包連結"
            }
          >
            <Lock className="w-4 h-4 shrink-0" />
            <span>
              {isEn
                ? "Connect TaiUS Coin Wallet (Coming Soon)"
                : "連結台美幣錢包（即將推出）"}
            </span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="ngo-card p-6 border-t-4 border-t-[var(--color-eco-teal)] space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-[var(--color-eco-teal-deep)]">
            <span>
              {isEn ? "Available WonderPoints" : "可用雙邊流通點數（WonderPoints）"}
            </span>
            <Coins className="w-4 h-4" />
          </div>
          <div
            data-testid="wallet-points-balance"
            className="tabular-nums-strict text-3xl font-extrabold text-[var(--color-trust-navy)]"
          >
            {wallet.pointsBalance.toLocaleString("en-US")}{" "}
            <span className="text-sm font-bold text-[var(--color-eco-teal-deep)]">WP</span>
          </div>
          <p className="text-xs text-[var(--color-ink-muted)]">
            {isEn
              ? "Derived strictly from SETTLED entries in the append-only ledger; usable for civic grant voting and partner resource redemption."
              : "由不可變複式帳本 SETTLED 分錄彙總計算，可用於專案投票分配與合作夥伴資源兌換。"}
          </p>
        </div>

        <div className="ngo-card p-6 border-t-4 border-t-amber-500 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-amber-800">
            <span>{isEn ? "Pending Verification Points" : "審核中待結算點數"}</span>
            <Clock className="w-4 h-4" />
          </div>
          <div
            data-testid="wallet-pending-points"
            className="tabular-nums-strict text-3xl font-extrabold text-amber-800"
          >
            {wallet.pendingPoints.toLocaleString("en-US")}{" "}
            <span className="text-sm font-bold">WP</span>
          </div>
          <p className="text-xs text-[var(--color-ink-muted)]">
            {isEn
              ? "From newly submitted scam reports or micro-tasks; automatically settles once verified by a working group."
              : "來自新提交的詐騙通報或義工微任務，經工作小組 Verified 複核後自動轉入可用餘額。"}
          </p>
        </div>

        <div className="ngo-card p-6 border-t-4 border-t-[var(--color-trust-navy)] space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-[var(--color-trust-navy)]">
            <span>
              {isEn ? "Non-Transferable Reputation" : "不可轉讓聲譽積分（Reputation）"}
            </span>
            <Award className="w-4 h-4" />
          </div>
          <div
            data-testid="wallet-reputation-score"
            className="tabular-nums-strict text-3xl font-extrabold text-[var(--color-trust-navy)]"
          >
            {wallet.reputationScore.toLocaleString("en-US")}{" "}
            <span className="text-sm font-bold text-[var(--color-ink-muted)]">REP</span>
          </div>
          <p className="text-xs text-[var(--color-ink-muted)]">
            {isEn ? (
              <>
                Represents verified civic credibility—<strong>permanently non-transferable, non-tradable, and off-chain</strong> to prevent governance gaming.
              </>
            ) : (
              <>
                代表公信力與專業驗證紀錄，<strong>永不可轉讓、不可交易或上鏈</strong>，防範刷點操縱治理。
              </>
            )}
          </p>
        </div>
      </div>
    </section>
  );
}
