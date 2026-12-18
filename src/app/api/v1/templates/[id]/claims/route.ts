import { NextResponse } from "next/server";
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

  const claimPayload =
    body.claim_payload && typeof body.claim_payload === "object" && !Array.isArray(body.claim_payload)
      ? (body.claim_payload as Record<string, unknown>)
      : body;

  const result = await createTemplateClaim({
    templateId: id,
    actorType: body.actor_type as ActorType | undefined,
    actorDisplayName:
      typeof body.actor_display_name === "string" ? body.actor_display_name : undefined,
    orgName: typeof body.org_name === "string" ? body.org_name : undefined,
    locale: body.locale === "en" ? "en" : "zh-TW",
    claimPayload,
  });

  if (!result.ok) {
    return NextResponse.json(
      { ok: false, error: result.error, errors: result.errors },
      { status: result.statusCode }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      claim: result.claim,
      template: result.template,
      pii_redacted_count: result.piiRedactedCount ?? 0,
    },
    { status: 201 }
  );
}
