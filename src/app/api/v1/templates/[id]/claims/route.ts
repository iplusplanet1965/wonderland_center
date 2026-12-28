import { NextResponse } from "next/server";
import { getCurrentSessionMember } from "@/lib/governance/governanceService";
import { pushClaimToSharePoint } from "@/lib/integrations/sharepointSyncService";
import { sendClaimConfirmationEmails } from "@/lib/notifications/intakeEmail";
import { createTemplateClaim } from "@/lib/templates/templateService";
import type { ActorType } from "@/types/template";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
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
            ? "Please sign in with Google or Microsoft OAuth before joining a swarm mission."
            : "請先透過 Google 或 Microsoft OAuth 登入後，再加入打詐蜂群任務樣板。",
      },
      { status: 401 }
    );
  }

  const claimPayload =
    body.claim_payload && typeof body.claim_payload === "object" && !Array.isArray(body.claim_payload)
      ? (body.claim_payload as Record<string, unknown>)
      : body;

  const result = await createTemplateClaim({
    templateId: id,
    memberId: member.member_id,
    actorType: (member.actor_type ?? body.actor_type) as ActorType | undefined,
    actorDisplayName:
      (typeof claimPayload.actor_alias === "string" && claimPayload.actor_alias.trim()) ||
      member.display_name,
    orgName:
      member.org_name ??
      (typeof claimPayload.org_name === "string" ? claimPayload.org_name : undefined),
    locale,
    claimPayload,
  });

  if (!result.ok || !result.claim || !result.template) {
    return NextResponse.json(
      { ok: false, error: result.error, errors: result.errors },
      { status: result.statusCode }
    );
  }

  // Best-effort confirmation email & M365 SharePoint sync (never block 201 claim response)
  let emailNotifications = null;
  try {
    emailNotifications = await sendClaimConfirmationEmails({
      claim: result.claim,
      template: result.template,
      member,
      locale,
    });
  } catch {
    emailNotifications = null;
  }

  let sharepointSynced = false;
  try {
    const syncRes = await pushClaimToSharePoint(result.claim.claim_id);
    sharepointSynced = Boolean(syncRes.ok && !syncRes.skipped);
  } catch {
    sharepointSynced = false;
  }

  return NextResponse.json(
    {
      ok: true,
      claim: result.claim,
      template: result.template,
      pii_redacted_count: result.piiRedactedCount ?? 0,
      interest_synced: Boolean(result.interestSynced),
      notifications: emailNotifications,
      sharepoint_synced: sharepointSynced,
    },
    { status: 201 }
  );
}
