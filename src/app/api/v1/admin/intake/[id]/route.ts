import { NextResponse } from "next/server";
import { reviewIntakeSubmission } from "@/lib/governance/governanceService";
import { verifyAdminAuth } from "@/lib/templates/templateService";

const ALLOWED_STATUSES = ["approved", "needs_info", "rejected"] as const;

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await verifyAdminAuth(request);
  if (!auth.ok) {
    return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  let body: { approval_status?: string; reviewer_notes?: string };
  try {
    body = (await request.json()) as { approval_status?: string; reviewer_notes?: string };
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const newStatus = body.approval_status as (typeof ALLOWED_STATUSES)[number];
  if (!ALLOWED_STATUSES.includes(newStatus)) {
    return NextResponse.json(
      { ok: false, error: "approval_status must be one of: approved, needs_info, rejected" },
      { status: 400 }
    );
  }

  const result = await reviewIntakeSubmission({
    submissionId: id,
    newStatus,
    reviewerNotes: typeof body.reviewer_notes === "string" ? body.reviewer_notes : undefined,
  });

  if (!result.ok) {
    return NextResponse.json({ ok: false, error: result.error }, { status: result.statusCode });
  }

  return NextResponse.json({
    ok: true,
    submission: result.submission,
    notification: result.notification ?? null,
  });
}
