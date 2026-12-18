import { NextResponse } from "next/server";
import { submitClaimDeliverable } from "@/lib/templates/templateService";

export async function POST(
  request: Request,
  context: { params: Promise<{ claim_id: string }> }
) {
  const { claim_id } = await context.params;
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body" }, { status: 400 });
  }

  const submissionPayload =
    body.submission_payload &&
    typeof body.submission_payload === "object" &&
    !Array.isArray(body.submission_payload)
      ? (body.submission_payload as Record<string, unknown>)
      : body;

  const result = await submitClaimDeliverable(claim_id, submissionPayload);
  if (!result.ok) {
    return NextResponse.json(
      { ok: false, error: result.error, errors: result.errors },
      { status: result.statusCode }
    );
  }

  return NextResponse.json({ ok: true, claim: result.claim }, { status: 200 });
}
