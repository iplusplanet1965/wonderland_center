import { NextResponse } from "next/server";
import {
  getCurrentSessionMember,
  getFormDefinition,
  submitIntakeForm,
} from "@/lib/governance/governanceService";
import type { IntakeFormKey } from "@/types/governance";

export async function GET(
  _request: Request,
  context: { params: Promise<{ form_key: string }> }
) {
  const { form_key } = await context.params;
  const form = await getFormDefinition(form_key as IntakeFormKey);
  if (!form) {
    return NextResponse.json({ ok: false, error: "Form not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, form }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(
  request: Request,
  context: { params: Promise<{ form_key: string }> }
) {
  const { form_key } = await context.params;
  const member = await getCurrentSessionMember();
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const payload =
    body.payload && typeof body.payload === "object" && !Array.isArray(body.payload)
      ? (body.payload as Record<string, unknown>)
      : body;

  const result = await submitIntakeForm({
    formKey: form_key as IntakeFormKey,
    member,
    payload,
    locale: body.locale === "en" ? "en" : "zh-TW",
  });

  if (!result.ok) {
    return NextResponse.json({ ok: false, error: result.error }, { status: result.statusCode });
  }

  return NextResponse.json(
    {
      ok: true,
      tracking_code: result.trackingCode,
      submission_id: result.submissionId,
      proposal: result.proposal ?? null,
      notifications: result.notifications ?? null,
    },
    { status: 201 }
  );
}
