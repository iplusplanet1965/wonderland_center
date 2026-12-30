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
      aria-label={isEn ? "Civic points and trust score summary" : "公益點數與榮譽積分總覽"}
      className="space-y-4"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--color-eco-teal-deep)]">
            <ShieldCheck className="w-4 h-4" />
            <span>
              {isEn
                ? `Volunteer Account · ${wallet.displayNameEn ?? "Haven of Hope Volunteer"}`
                : `志工帳號 · ${wallet.displayName}`}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--color-trust-navy)] mt-1">
            {isEn
              ? "Civic Points Hub & Public Impact Log"
              : "公益點數中心與公開紀錄"}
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
                ? "Points stay strictly inside the platform; external wallet linking is disabled"
                : "目前採站內純公益點數紀錄，不開放外部錢包連結"
            }
          >
            <Lock className="w-4 h-4 shrink-0" />
            <span>
              {isEn
                ? "External Wallet (Not Enabled)"
                : "不開放外部虛擬錢包連結"}
            </span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="ngo-card p-6 border-t-4 border-t-[var(--color-eco-teal)] space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-[var(--color-eco-teal-deep)]">
            <span>
              {isEn ? "Available Civic Points (WP)" : "可用公益點數（WP）"}
            </span>
            <Coins className="w-4 h-4" />
          </div>
          <div
            data-testid="wallet-points-balance"
            className="tabular-nums-strict text-3xl font-extrabold text-[var(--color-trust-navy)]"
          >
            {wallet.pointsBalance.toLocaleString("en-US")}{" "}
            <span className="text-sm font-bold text-[var(--color-eco-teal-deep)]">
              {isEn ? "pts" : "點"}
            </span>
          </div>
          <p className="text-xs text-[var(--color-ink-muted)]">
            {isEn
              ? "Verified points ready to use for voting on anti-fraud projects or reserving workshop seats."
              : "已完成審核並入帳的公益點數，可用來投票支持防詐專案或兌換公益學習資源。"}
          </p>
        </div>

        <div className="ngo-card p-6 border-t-4 border-t-amber-500 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-amber-800">
            <span>{isEn ? "Pending Review Points" : "審核中點數"}</span>
            <Clock className="w-4 h-4" />
          </div>
          <div
            data-testid="wallet-pending-points"
            className="tabular-nums-strict text-3xl font-extrabold text-amber-800"
          >
            {wallet.pendingPoints.toLocaleString("en-US")}{" "}
            <span className="text-sm font-bold">{isEn ? "pts" : "點"}</span>
          </div>
          <p className="text-xs text-[var(--color-ink-muted)]">
            {isEn
              ? "From newly submitted scam reports or actions; credited automatically once confirmed by our volunteer team."
              : "來自您剛提交的防詐通報或行動任務，經志工團隊確認後就會自動入帳。"}
          </p>
        </div>

        <div className="ngo-card p-6 border-t-4 border-t-[var(--color-trust-navy)] space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-[var(--color-trust-navy)]">
            <span>
              {isEn ? "Community Trust Score (Non-Transferable)" : "榮譽積分（不可轉讓）"}
            </span>
            <Award className="w-4 h-4" />
          </div>
          <div
            data-testid="wallet-reputation-score"
            className="tabular-nums-strict text-3xl font-extrabold text-[var(--color-trust-navy)]"
          >
            {wallet.reputationScore.toLocaleString("en-US")}{" "}
            <span className="text-sm font-bold text-[var(--color-ink-muted)]">
              {isEn ? "pts" : "分"}
            </span>
          </div>
          <p className="text-xs text-[var(--color-ink-muted)]">
            {isEn ? (
              <>
                Reflects your long-term anti-fraud credibility—<strong>permanently non-transferable and non-tradable</strong> so genuine helpers earn recognition.
              </>
            ) : (
              <>
                記錄您長期的防詐貢獻與公信力，<strong>無法轉讓或交易</strong>，讓真正付出的人獲得肯定。
              </>
            )}
          </p>
        </div>
      </div>
    </section>
  );
}
