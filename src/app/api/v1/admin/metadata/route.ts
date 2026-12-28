import { NextResponse } from "next/server";
import {
  getSwarmMetadata,
  upsertSwarmMetadata,
  verifyAdminAuth,
} from "@/lib/templates/templateService";
import type { SwarmMetadataCategory } from "@/types/template";

export async function GET(request: Request) {
  const auth = await verifyAdminAuth(request);
  if (!auth.ok) {
    return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });
  }
  const url = new URL(request.url);
  const categoryRaw = url.searchParams.get("category") ?? "swarm_role";
  const category: SwarmMetadataCategory = ["swarm_role", "field_preset", "taxonomy"].includes(
    categoryRaw
  )
    ? (categoryRaw as SwarmMetadataCategory)
    : "swarm_role";
  const items = await getSwarmMetadata(category, true);
  return NextResponse.json(
    { ok: true, category, items },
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

  const result = await upsertSwarmMetadata(body);
  if (!result.ok) {
    return NextResponse.json(
      { ok: false, error: "Metadata validation failed", errors: result.errors },
      { status: result.statusCode }
    );
  }
  return NextResponse.json({ ok: true, item: result.item }, { status: 201 });
}
