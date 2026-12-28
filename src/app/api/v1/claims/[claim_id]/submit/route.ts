import { NextResponse } from "next/server";
import { getCurrentSessionMember } from "@/lib/governance/governanceService";
import { pushClaimToSharePoint } from "@/lib/integrations/sharepointSyncService";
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

  const locale = body.locale === "en" ? "en" : "zh-TW";
  const member = await getCurrentSessionMember();
  if (!member) {
    return NextResponse.json(
      {
        ok: false,
        error:
          locale === "en"
            ? "Please sign in with Google or Microsoft OAuth before submitting deliverables."
            : "請先透過 Google 或 Microsoft OAuth 登入後，再提交任務成果。",
      },
      { status: 401 }
    );
  }

  const submissionPayload =
    body.submission_payload &&
    typeof body.submission_payload === "object" &&
    !Array.isArray(body.submission_payload)
      ? (body.submission_payload as Record<string, unknown>)
      : body;

  const result = await submitClaimDeliverable(claim_id, submissionPayload, member.member_id);
  if (!result.ok) {
    return NextResponse.json(
      { ok: false, error: result.error, errors: result.errors },
      { status: result.statusCode }
    );
  }

  let sharepointSynced = false;
  try {
    const syncRes = await pushClaimToSharePoint(claim_id);
    sharepointSynced = Boolean(syncRes.ok && !syncRes.skipped);
  } catch {
    sharepointSynced = false;
  }

  return NextResponse.json(
    { ok: true, claim: result.claim, sharepoint_synced: sharepointSynced },
    { status: 200 }
  );
}
