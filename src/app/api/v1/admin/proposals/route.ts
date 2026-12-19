import { NextResponse } from "next/server";
import { listIssueProposals } from "@/lib/governance/governanceService";
import { verifyAdminAuth } from "@/lib/templates/templateService";

export async function GET(request: Request) {
  const auth = await verifyAdminAuth(request);
  if (!auth.ok) {
    return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });
  }

  const data = await listIssueProposals(null);
  return NextResponse.json(
    { ok: true, count: data.proposals.length, ...data },
    { headers: { "Cache-Control": "no-store" } }
  );
}
