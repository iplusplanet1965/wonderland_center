import { NextResponse } from "next/server";
import { reviewIssueProposal } from "@/lib/governance/governanceService";
import { verifyAdminAuth } from "@/lib/templates/templateService";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await verifyAdminAuth(request);
  if (!auth.ok) {
    return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  let body: { action?: string; reviewer_notes?: string };
  try {
    body = (await request.json()) as { action?: string; reviewer_notes?: string };
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  if (body.action !== "promote" && body.action !== "archive") {
    return NextResponse.json(
      { ok: false, error: "action must be 'promote' or 'archive'" },
      { status: 400 }
    );
  }

  const result = await reviewIssueProposal({
    proposalId: id,
    action: body.action,
    reviewerNotes: typeof body.reviewer_notes === "string" ? body.reviewer_notes : undefined,
  });

  if (!result.ok) {
    return NextResponse.json({ ok: false, error: result.error }, { status: result.statusCode });
  }

  return NextResponse.json({
    ok: true,
    proposal: result.proposal,
    promoted_issue_slug: result.promotedIssueSlug ?? null,
    notification: result.notification ?? null,
  });
}
