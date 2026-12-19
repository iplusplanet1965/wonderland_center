import { NextResponse } from "next/server";
import {
  getCurrentSessionMember,
  listIssueProposals,
} from "@/lib/governance/governanceService";

export async function GET() {
  const member = await getCurrentSessionMember();
  const data = await listIssueProposals(member?.member_id ?? null);
  return NextResponse.json({ ok: true, ...data }, { headers: { "Cache-Control": "no-store" } });
}
