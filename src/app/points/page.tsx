import type { Metadata } from "next";
import { Lock } from "lucide-react";
import { FEATURE_FLAGS } from "@/config/featureFlags";

export const metadata: Metadata = {
  title: "雙邊共用點數中心",
  description: "WonderPoints 雙邊共用點數中心、不可轉讓聲譽值與不可變複式記帳帳本。",
};

export default function PointsPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--color-border-subtle)] pb-5">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-eco-teal-deep)]">
            Bilateral Points Center
          </span>
          <h1 className="text-3xl font-extrabold text-[var(--color-trust-navy)] mt-1">
            雙邊共用點數中心與透明帳本
          </h1>
        </div>
        <button
          type="button"
          disabled={!FEATURE_FLAGS.ENABLE_TAIUS_COIN_BRIDGE}
          className="inline-flex items-center gap-2 rounded-lg border border-[var(--color-border-strong)] bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-500 cursor-not-allowed"
          title="受 ENABLE_TAIUS_COIN_BRIDGE Feature Flag 鎖定"
        >
          <Lock className="w-4 h-4" />
          <span>連結台美幣錢包（即將推出）</span>
        </button>
      </div>

      <div id="ledger" className="ngo-card p-6 space-y-2">
        <h2 className="text-lg font-bold text-[var(--color-trust-navy)]">
          複式記帳點數儀表板與台美幣隔離層（Phase 3 完整上線）
        </h2>
        <p className="text-sm text-[var(--color-ink-secondary)]">
          本頁將於 Phase 3 串接 D1 不可變複式記帳表（`points_ledger_entry`）、Earn/Redeem 分頁與 `taiusBridgeAdapter` 隔離端點。
        </p>
      </div>
    </div>
  );
}
