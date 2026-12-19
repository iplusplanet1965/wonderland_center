import { NextResponse } from "next/server";
import { listIntakeSubmissions } from "@/lib/governance/governanceService";
import { verifyAdminAuth } from "@/lib/templates/templateService";

export async function GET(request: Request) {
  const auth = await verifyAdminAuth(request);
  if (!auth.ok) {
    return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });
  }

  const url = new URL(request.url);
  const formKey = url.searchParams.get("form_key")?.trim() || undefined;
  const status = url.searchParams.get("status")?.trim() || undefined;
  const limitRaw = parseInt(url.searchParams.get("limit") ?? "50", 10);
  const limit = Number.isFinite(limitRaw) ? limitRaw : 50;

  const submissions = await listIntakeSubmissions({ formKey, status, limit });
  return NextResponse.json(
    { ok: true, count: submissions.length, submissions },
    { headers: { "Cache-Control": "no-store" } }
  );
}
