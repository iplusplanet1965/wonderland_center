import { NextResponse } from "next/server";
import { pushClaimToSharePoint } from "@/lib/integrations/sharepointSyncService";
import {
  approveAdminClaim,
  rejectAdminClaim,
  verifyAdminAuth,
} from "@/lib/templates/templateService";

async function syncClaimSafe(claimId: string): Promise<boolean> {
  try {
    const res = await pushClaimToSharePoint(claimId);
    return Boolean(res.ok && !res.skipped);
  } catch {
    return false;
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ claim_id: string }> }
) {
  const auth = await verifyAdminAuth(request);
  if (!auth.ok) {
    return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });
  }

  const { claim_id } = await context.params;
  let notes: string | undefined;
  try {
    const body = (await request.json()) as { reviewer_notes?: string };
    notes = body?.reviewer_notes;
  } catch {
    // Optional body
  }

  const result = await approveAdminClaim(claim_id, notes);
  if (!result.ok) {
    return NextResponse.json({ ok: false, error: result.error }, { status: result.statusCode });
  }
  const sharepointSynced = await syncClaimSafe(claim_id);

  return NextResponse.json(
    {
      ok: true,
      claim: result.claim,
      ledger_entry_id: result.ledgerEntryId ?? null,
      member_credit_added: result.memberCreditAdded ?? 0,
      sharepoint_synced: sharepointSynced,
    },
    { status: 200 }
  );
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ claim_id: string }> }
) {
  const auth = await verifyAdminAuth(request);
  if (!auth.ok) {
    return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });
  }

  const { claim_id } = await context.params;
  let body: { action?: string; reviewer_notes?: string } = {};
  try {
    body = (await request.json()) as { action?: string; reviewer_notes?: string };
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  if (body.action === "reject") {
    const result = await rejectAdminClaim(claim_id, body.reviewer_notes);
    if (!result.ok) {
      return NextResponse.json({ ok: false, error: result.error }, { status: result.statusCode });
    }
    const sharepointSynced = await syncClaimSafe(claim_id);
    return NextResponse.json(
      { ok: true, claim: result.claim, sharepoint_synced: sharepointSynced },
      { status: 200 }
    );
  }

  if (body.action === "approve") {
    const result = await approveAdminClaim(claim_id, body.reviewer_notes);
    if (!result.ok) {
      return NextResponse.json({ ok: false, error: result.error }, { status: result.statusCode });
    }
    const sharepointSynced = await syncClaimSafe(claim_id);
    return NextResponse.json(
      {
        ok: true,
        claim: result.claim,
        ledger_entry_id: result.ledgerEntryId ?? null,
        member_credit_added: result.memberCreditAdded ?? 0,
        sharepoint_synced: sharepointSynced,
      },
      { status: 200 }
    );
  }

  return NextResponse.json(
    { ok: false, error: "action must be 'approve' or 'reject'" },
    { status: 400 }
  );
}
