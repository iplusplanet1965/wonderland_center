import { NextResponse } from "next/server";
import { approveAdminClaim, verifyAdminAuth } from "@/lib/templates/templateService";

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

  return NextResponse.json(
    { ok: true, claim: result.claim, ledger_entry_id: result.ledgerEntryId ?? null },
    { status: 200 }
  );
}
