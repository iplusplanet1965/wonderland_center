import { NextResponse } from "next/server";
import { FEATURE_FLAGS } from "@/config/featureFlags";
import { taiusBridgeAdapter } from "@/lib/points/taiusBridgeAdapter";

/**
 * TaiUS Coin (台美幣) compliance bridge boundary endpoint.
 * Strictly blocked when ENABLE_TAIUS_COIN_BRIDGE === false.
 * Never exposes internal env vars, secrets, or private keys.
 */
export async function GET() {
  const status = taiusBridgeAdapter.getStatus();
  if (!FEATURE_FLAGS.ENABLE_TAIUS_COIN_BRIDGE) {
    return NextResponse.json(
      {
        ok: false,
        code: status.code,
        bridgeEnabled: false,
        custodyPolicy: status.custodyPolicy,
        supportedSettlementRails: status.supportedSettlementRails,
        message: status.message,
      },
      { status: 501, headers: { "cache-control": "no-store" } }
    );
  }

  return NextResponse.json({ ok: true, ...status }, { status: 200 });
}

export async function POST() {
  if (!FEATURE_FLAGS.ENABLE_TAIUS_COIN_BRIDGE) {
    const blocked = taiusBridgeAdapter.initiateBridgeTransfer({
      userId: "",
      amount: 0,
      externalWalletAddress: "",
      idempotencyKey: "",
    });
    return NextResponse.json(
      {
        ok: false,
        code: blocked.code,
        bridgeEnabled: false,
        custodyPolicy: blocked.custodyPolicy,
        message: blocked.message,
      },
      { status: 501, headers: { "cache-control": "no-store" } }
    );
  }

  return NextResponse.json(
    { ok: false, code: "FEATURE_DISABLED", message: "Bridge implementation not active." },
    { status: 501 }
  );
}
