import { NextResponse } from "next/server";
import {
  getSharePointSyncOverview,
  pullMetadataFromSharePoint,
  pullReviewDecisionsFromSharePoint,
  pullTemplatesFromSharePoint,
  pushPendingClaimsToSharePoint,
  runFullSharePointSync,
} from "@/lib/integrations/sharepointSyncService";
import { verifyAdminAuth } from "@/lib/templates/templateService";

export async function GET(request: Request) {
  const auth = await verifyAdminAuth(request);
  if (!auth.ok) {
    return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });
  }
  const overview = await getSharePointSyncOverview();
  return NextResponse.json(
    { ok: true, ...overview },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: Request) {
  const auth = await verifyAdminAuth(request);
  if (!auth.ok) {
    return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });
  }

  let body: { action?: string } = {};
  try {
    body = (await request.json()) as { action?: string };
  } catch {
    body = { action: "full" };
  }

  const action = body.action ?? "full";
  if (action === "pull_metadata") {
    const run = await pullMetadataFromSharePoint("admin");
    return NextResponse.json({ ok: true, action, run }, { status: 200 });
  }
  if (action === "pull_templates") {
    const run = await pullTemplatesFromSharePoint("admin");
    return NextResponse.json({ ok: true, action, run }, { status: 200 });
  }
  if (action === "push_pending_claims") {
    const run = await pushPendingClaimsToSharePoint("admin");
    return NextResponse.json({ ok: true, action, run }, { status: 200 });
  }
  if (action === "pull_reviews") {
    const run = await pullReviewDecisionsFromSharePoint("admin");
    return NextResponse.json({ ok: true, action, run }, { status: 200 });
  }
  if (action === "full") {
    const result = await runFullSharePointSync("admin");
    return NextResponse.json({ ok: true, action, ...result }, { status: 200 });
  }

  return NextResponse.json(
    {
      ok: false,
      error:
        "action must be one of: full, pull_metadata, pull_templates, push_pending_claims, pull_reviews",
    },
    { status: 400 }
  );
}
