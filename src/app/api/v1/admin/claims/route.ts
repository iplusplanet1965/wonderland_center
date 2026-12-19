import { NextResponse } from "next/server";
import { listAdminClaims, verifyAdminAuth } from "@/lib/templates/templateService";

export async function GET(request: Request) {
  const auth = await verifyAdminAuth(request);
  if (!auth.ok) {
    return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });
  }

  const url = new URL(request.url);
  const status = url.searchParams.get("status")?.trim() || undefined;
  const templateId = url.searchParams.get("template_id")?.trim() || undefined;
  const limitRaw = parseInt(url.searchParams.get("limit") ?? "100", 10);
  const limit = Number.isFinite(limitRaw) ? limitRaw : 100;

  const claims = await listAdminClaims({ status, templateId, limit });
  return NextResponse.json(
    { ok: true, count: claims.length, claims },
    { headers: { "Cache-Control": "no-store" } }
  );
}
