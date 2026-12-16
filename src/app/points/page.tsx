import type { Metadata } from "next";
import { PointsCenterClient } from "@/components/points/PointsCenterClient";
import { getWalletAndLedger } from "@/lib/points/ledgerService";

export const metadata: Metadata = {
  title: "雙邊共用點數中心",
  description:
    "WonderPoints 雙邊共用點數中心、不可轉讓聲譽積分、不可變複式記帳明細與台美幣合規隔離架構。",
};

export default async function PointsPage() {
  const { wallet, entries } = await getWalletAndLedger();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <PointsCenterClient initialWallet={wallet} initialEntries={entries} />
    </div>
  );
}
