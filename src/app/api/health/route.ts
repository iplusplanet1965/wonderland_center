import { NextResponse } from "next/server";
import { FEATURE_FLAGS } from "@/config/featureFlags";

export async function GET() {
  return NextResponse.json(
    {
      ok: true,
      service: "wonderland.ngo",
      version: "2.0.0",
      taiusBridgeEnabled: FEATURE_FLAGS.ENABLE_TAIUS_COIN_BRIDGE,
      timestamp: new Date().toISOString(),
    },
    {
      status: 200,
      headers: {
        "cache-control": "no-store",
      },
    }
  );
}
