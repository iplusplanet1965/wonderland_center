import { NextResponse } from "next/server";
import {
  listAllTemplatesForAdmin,
  upsertAdminTemplate,
  verifyAdminAuth,
} from "@/lib/templates/templateService";

export async function GET(request: Request) {
  const auth = await verifyAdminAuth(request);
  if (!auth.ok) {
    return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });
  }
  const templates = await listAllTemplatesForAdmin();
  return NextResponse.json(
    { ok: true, templates },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: Request) {
  const auth = await verifyAdminAuth(request);
  if (!auth.ok) {
    return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body" }, { status: 400 });
  }

  const result = await upsertAdminTemplate(body);
  if (!result.ok) {
    return NextResponse.json(
      { ok: false, error: "Schema validation failed", errors: result.errors },
      { status: result.statusCode }
    );
  }

  return NextResponse.json({ ok: true, template: result.template }, { status: 201 });
}
