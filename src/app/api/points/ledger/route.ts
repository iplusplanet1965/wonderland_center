import { NextResponse } from "next/server";
import { getWalletAndLedger } from "@/lib/points/ledgerService";
import { rejectPausedWrite } from "@/lib/pausedParticipation";

export async function GET() {
  const data = await getWalletAndLedger();
  return NextResponse.json(
    {
      ok: true,
      ...data,
    },
    { status: 200, headers: { "cache-control": "no-store" } }
  );
}

export const POST = rejectPausedWrite;
export const PUT = rejectPausedWrite;
export const PATCH = rejectPausedWrite;
export const DELETE = rejectPausedWrite;
