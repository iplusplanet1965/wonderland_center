export type LedgerSide = "NGO_CORE" | "PARTNER_ECOSYSTEM" | "FUTURE_TOKEN_BRIDGE";
export type LedgerDirection = "CREDIT" | "DEBIT";
export type LedgerStatus = "PENDING" | "SETTLED" | "REVERSED";
export type SettlementRail = "INTERNAL_LEDGER" | "TAIUS_COIN_BRIDGE";

export interface UserWalletProfile {
  userId: string;
  displayName: string;
  displayNameEn?: string;
  reputationScore: number;
  pointsBalance: number;
  pendingPoints: number;
  kycLevel: "NONE" | "BASIC" | "VERIFIED";
  externalWalletAddress: string | null;
  taiusCoinBridgeEnabled: boolean;
  updatedAt: string;
}

export interface PointsLedgerEntry {
  id: string;
  userId: string;
  side: LedgerSide;
  direction: LedgerDirection;
  amount: number;
  sourceType: string;
  referenceId: string;
  memo: string;
  memoEn?: string;
  status: LedgerStatus;
  settlementRail: SettlementRail;
  externalTxHash: string | null;
  createdAt: string;
}
