import { NextResponse } from "next/server";
import { appendLedgerEntry, getWalletAndLedger } from "@/lib/points/ledgerService";
import type { LedgerDirection, LedgerSide, LedgerStatus, SettlementRail } from "@/types/points";

const VALID_SIDES: LedgerSide[] = ["NGO_CORE", "PARTNER_ECOSYSTEM", "FUTURE_TOKEN_BRIDGE"];
const VALID_DIRECTIONS: LedgerDirection[] = ["CREDIT", "DEBIT"];
const VALID_STATUSES: LedgerStatus[] = ["PENDING", "SETTLED", "REVERSED"];
const VALID_RAILS: SettlementRail[] = ["INTERNAL_LEDGER", "TAIUS_COIN_BRIDGE"];

export async function GET() {
  const data = await getWalletAndLedger();
  return NextResponse.json(
    {
      ok: true,
      ...data,
    },
    { status: 200, headers: { "cache-control": "no-store" } }
  );
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "無效的 JSON 請求格式" }, { status: 400 });
  }

  const side = String(body.side ?? "NGO_CORE") as LedgerSide;
  const direction = String(body.direction ?? "") as LedgerDirection;
  const status = String(body.status ?? "SETTLED") as LedgerStatus;
  const settlementRail = String(body.settlementRail ?? "INTERNAL_LEDGER") as SettlementRail;
  const amount = Number(body.amount ?? 0);
  const sourceType = String(body.sourceType ?? "").trim();
  const referenceId = String(body.referenceId ?? "").trim();
  const memo = String(body.memo ?? "").trim();
  const idempotencyKey = body.idempotencyKey ? String(body.idempotencyKey).trim() : undefined;
  const reputationDelta = Number(body.reputationDelta ?? 0);

  if (!VALID_SIDES.includes(side)) {
    return NextResponse.json({ ok: false, error: "無效的帳本分類 side" }, { status: 400 });
  }
  if (!VALID_DIRECTIONS.includes(direction)) {
    return NextResponse.json({ ok: false, error: "direction 必須為 CREDIT 或 DEBIT" }, { status: 400 });
  }
  if (!VALID_STATUSES.includes(status)) {
    return NextResponse.json({ ok: false, error: "無效的帳本狀態 status" }, { status: 400 });
  }
  if (!VALID_RAILS.includes(settlementRail)) {
    return NextResponse.json({ ok: false, error: "無效的結算軌道 settlementRail" }, { status: 400 });
  }
  if (!sourceType || !referenceId || !memo) {
    return NextResponse.json(
      { ok: false, error: "sourceType、referenceId 與 memo 為必填欄位" },
      { status: 400 }
    );
  }

  const result = await appendLedgerEntry({
    side,
    direction,
    amount,
    sourceType,
    referenceId,
    memo,
    status,
    settlementRail,
    reputationDelta: Number.isFinite(reputationDelta) ? reputationDelta : 0,
    idempotencyKey,
  });

  if (!result.ok) {
    return NextResponse.json({ ok: false, error: result.error }, { status: result.statusCode });
  }

  return NextResponse.json(
    {
      ok: true,
      duplicate: Boolean(result.duplicate),
      entry: result.entry,
      wallet: result.wallet,
    },
    { status: result.statusCode, headers: { "cache-control": "no-store" } }
  );
}
