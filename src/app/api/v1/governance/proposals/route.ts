import { NextResponse } from "next/server";
import { getCurrentSessionMember, listIssueProposals } from "@/lib/governance/governanceService";
import { rejectPausedWrite } from "@/lib/pausedParticipation";

export async function GET() {
  const member = await getCurrentSessionMember();
  const data = await listIssueProposals(member?.member_id ?? null);
  return NextResponse.json({ ok: true, ...data }, { headers: { "Cache-Control": "no-store" } });
}

export const POST = rejectPausedWrite;
export const PUT = rejectPausedWrite;
export const PATCH = rejectPausedWrite;
export const DELETE = rejectPausedWrite;
