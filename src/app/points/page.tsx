import type { Metadata } from "next";
import { PointsCenterClient } from "@/components/points/PointsCenterClient";
import { getWalletAndLedger } from "@/lib/points/ledgerService";

export const metadata: Metadata = {
  title: "公益貢獻點數中心",
  description:
    "WonderPoints 公益點數中心：透明記錄每一筆志工與公益團體的防詐貢獻與榮譽積分。",
};

export default async function PointsPage() {
  const { wallet, entries } = await getWalletAndLedger();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <PointsCenterClient initialWallet={wallet} initialEntries={entries} />
    </div>
  );
}
