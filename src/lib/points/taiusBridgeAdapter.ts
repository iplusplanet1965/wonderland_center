import { FEATURE_FLAGS } from "@/config/featureFlags";

export interface TaiusBridgeStatus {
  bridgeEnabled: boolean;
  code: "FEATURE_DISABLED" | "READY";
  httpStatus: 501 | 200;
  message: string;
  custodyPolicy: "NON_CUSTODIAL_NO_KEYS";
  supportedSettlementRails: readonly string[];
}

export interface TaiusBridgeTransferRequest {
  userId: string;
  amount: number;
  externalWalletAddress: string;
  idempotencyKey: string;
}

export interface TaiusBridgeTransferResponse {
  ok: false;
  code: "FEATURE_DISABLED";
  httpStatus: 501;
  message: string;
  custodyPolicy: "NON_CUSTODIAL_NO_KEYS";
}

/**
 * Abstract boundary for future TaiUS Coin (台美幣) compliance bridge.
 * SECURITY INVARIANT: Core wonderland.ngo NEVER generates, stores, or handles any blockchain private keys.
 */
export interface ITaiusBridgeAdapter {
  getStatus(): TaiusBridgeStatus;
  requestBridgeQuote(amount: number): TaiusBridgeTransferResponse;
  initiateBridgeTransfer(payload: TaiusBridgeTransferRequest): TaiusBridgeTransferResponse;
}

class LockedTaiusBridgeStub implements ITaiusBridgeAdapter {
  getStatus(): TaiusBridgeStatus {
    return {
      bridgeEnabled: FEATURE_FLAGS.ENABLE_TAIUS_COIN_BRIDGE,
      code: FEATURE_FLAGS.ENABLE_TAIUS_COIN_BRIDGE ? "READY" : "FEATURE_DISABLED",
      httpStatus: FEATURE_FLAGS.ENABLE_TAIUS_COIN_BRIDGE ? 200 : 501,
      message:
        "台美幣（TaiUS Coin）合規橋接目前由 Feature Flag 鎖定（Phase 1 僅運行鏈下複式記帳）。",
      custodyPolicy: "NON_CUSTODIAL_NO_KEYS",
      supportedSettlementRails: ["INTERNAL_LEDGER"],
    };
  }

  requestBridgeQuote(_amount: number): TaiusBridgeTransferResponse {
    return {
      ok: false,
      code: "FEATURE_DISABLED",
      httpStatus: 501,
      message:
        "TaiUS Coin bridge is disabled (ENABLE_TAIUS_COIN_BRIDGE = false). No external settlement executed.",
      custodyPolicy: "NON_CUSTODIAL_NO_KEYS",
    };
  }

  initiateBridgeTransfer(_payload: TaiusBridgeTransferRequest): TaiusBridgeTransferResponse {
    return {
      ok: false,
      code: "FEATURE_DISABLED",
      httpStatus: 501,
      message:
        "TaiUS Coin bridge is disabled (ENABLE_TAIUS_COIN_BRIDGE = false). Core platform never generates or stores private keys.",
      custodyPolicy: "NON_CUSTODIAL_NO_KEYS",
    };
  }
}

export const taiusBridgeAdapter: ITaiusBridgeAdapter = new LockedTaiusBridgeStub();
