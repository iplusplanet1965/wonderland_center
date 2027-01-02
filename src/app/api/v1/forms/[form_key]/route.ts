import { NextResponse } from "next/server";
import { getFormDefinition } from "@/lib/governance/governanceService";
import type { IntakeFormKey } from "@/types/governance";
import { rejectPausedWrite } from "@/lib/pausedParticipation";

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

export const POST = rejectPausedWrite;
export const PUT = rejectPausedWrite;
export const PATCH = rejectPausedWrite;
export const DELETE = rejectPausedWrite;
