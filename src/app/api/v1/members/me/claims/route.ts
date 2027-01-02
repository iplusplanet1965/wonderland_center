import { NextResponse } from "next/server";
import { getCurrentSessionMember } from "@/lib/governance/governanceService";
import { listMemberClaims } from "@/lib/templates/templateService";
import { rejectPausedWrite } from "@/lib/pausedParticipation";

export async function GET() {
  const member = await getCurrentSessionMember();
  if (!member) {
    return NextResponse.json(
      { ok: false, error: "Authentication required" },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const claims = await listMemberClaims(member.member_id);
  return NextResponse.json(
    { ok: true, claims },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export const POST = rejectPausedWrite;
export const PUT = rejectPausedWrite;
export const PATCH = rejectPausedWrite;
export const DELETE = rejectPausedWrite;
