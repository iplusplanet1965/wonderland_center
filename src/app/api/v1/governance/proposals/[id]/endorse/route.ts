import { NextResponse } from "next/server";
import {
  endorseProposal,
  getCurrentSessionMember,
} from "@/lib/governance/governanceService";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const member = await getCurrentSessionMember();
  if (!member) {
    return NextResponse.json({ ok: false, error: "OAuth sign-in required" }, { status: 401 });
  }

  const { id } = await context.params;
  let body: { rationale?: string; locale?: string } = {};
  try {
    body = (await request.json()) as { rationale?: string; locale?: string };
  } catch {
    // optional body
  }

  const result = await endorseProposal({
    proposalId: id,
    member,
    rationale: body.rationale,
    locale: body.locale === "en" ? "en" : "zh-TW",
  });

  if (!result.ok) {
    return NextResponse.json({ ok: false, error: result.error }, { status: result.statusCode });
  }

  return NextResponse.json({ ok: true, proposal: result.proposal });
}
