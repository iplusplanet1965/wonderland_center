import { FEATURE_FLAGS } from "@/config/featureFlags";
import { getCloudflareEnv } from "@/lib/db/cfEnv";
import type {
  LedgerDirection,
  LedgerSide,
  LedgerStatus,
  PointsLedgerEntry,
  SettlementRail,
  UserWalletProfile,
} from "@/types/points";

export interface AppendLedgerInput {
  userId?: string;
  side: LedgerSide;
  direction: LedgerDirection;
  amount: number;
  sourceType: string;
  referenceId: string;
  memo: string;
  memoEn?: string;
  status?: LedgerStatus;
  settlementRail?: SettlementRail;
  reputationDelta?: number;
  idempotencyKey?: string;
}

export interface AppendLedgerResult {
  ok: boolean;
  error?: string;
  statusCode: number;
  entry?: PointsLedgerEntry;
  wallet?: UserWalletProfile;
  duplicate?: boolean;
}

const KNOWN_MEMO_EN_BY_REF: Record<string, string> = {
  "redeem-vote-senior-audio":
    "Civic Grant Vote: Fund Multilingual Senior Anti-Fraud Audio Kits",
  "redeem-ngo-clinic-voucher":
    "Sponsor 1 Grassroots NGO Domain Anti-Phishing Clinic Slot",
  "redeem-workshop-pass":
    "Reserve a Seat: Global Civic Security & Privacy Hands-On Workshop",
  "task-ngo-dmarc-clinic":
    "Completed SPF/DKIM/DMARC anti-spoofing audit for 2 grassroots NGOs (Verified)",
  "scam-rep-8841":
    "Verified anonymous report of an AI voice-cloning spoofed charity appeal",
  "thread-ngo-phishing-sop":
    "Co-edited and finalized NGO Phishing Incident Response SOP v1.2",
  "grant-2026-q4-senior-audio":
    "Civic grant vote supporting multilingual senior anti-fraud audio kits",
  "task-ai-script-audit":
    "Submitted 5 de-identified AI investment scam transcript annotations (Pending review)",
};

const KNOWN_MEMO_EN_BY_SOURCE: Record<string, string> = {
  GRANT_VOTE_ALLOCATION: "Civic grant vote allocation via bilateral WonderPoints",
  PARTNER_RESOURCE_REDEEM: "Partner ecosystem civic resource redemption",
  LEARNING_PASS_REDEEM: "Global civic security & privacy workshop pass redemption",
  SCAM_REPORT_SUBMITTED: "Submitted de-identified AI scam sample (Pending review)",
  SCAM_REPORT_VERIFIED: "Verified de-identified AI scam intelligence contribution",
  VOLUNTEER_TASK_VERIFIED: "Verified volunteer mission completion reward",
  VOLUNTEER_TASK_SUBMITTED: "Submitted volunteer mission deliverable (Pending review)",
  CO_EDIT_PLAYBOOK: "Alliance security playbook co-editing contribution",
};

function resolveMemoEn(memo: string, referenceId: string, sourceType: string): string {
  if (KNOWN_MEMO_EN_BY_REF[referenceId]) return KNOWN_MEMO_EN_BY_REF[referenceId];
  if (!/[\u4e00-\u9fff]/.test(memo)) return memo;
  return KNOWN_MEMO_EN_BY_SOURCE[sourceType] ?? `Verified ledger entry (${sourceType})`;
}

const DEFAULT_USER_ID = "vol-haven-demo-01";

interface MemoryLedgerStore {
  wallet: UserWalletProfile;
  entries: PointsLedgerEntry[];
  seenKeys: Map<string, PointsLedgerEntry>;
}

const initialEntries: PointsLedgerEntry[] = [
  {
    id: "ldg-20261215-001",
    userId: DEFAULT_USER_ID,
    side: "NGO_CORE",
    direction: "CREDIT",
    amount: 450,
    sourceType: "VOLUNTEER_TASK_VERIFIED",
    referenceId: "task-ngo-dmarc-clinic",
    memo: "完成 2 家社福團體 SPF/DKIM/DMARC 防釣魚健檢（工作小組核實）",
    memoEn: "Completed SPF/DKIM/DMARC anti-spoofing audit for 2 grassroots NGOs (Verified)",
    status: "SETTLED",
    settlementRail: "INTERNAL_LEDGER",
    externalTxHash: null,
    createdAt: "2026-12-15T14:20:00Z",
  },
  {
    id: "ldg-20261214-002",
    userId: DEFAULT_USER_ID,
    side: "NGO_CORE",
    direction: "CREDIT",
    amount: 200,
    sourceType: "SCAM_REPORT_VERIFIED",
    referenceId: "scam-rep-8841",
    memo: "匿名通報 AI 語音克隆假勸募樣本，通過情資組 Verified 審核",
    memoEn: "Verified anonymous report of an AI voice-cloning spoofed charity appeal",
    status: "SETTLED",
    settlementRail: "INTERNAL_LEDGER",
    externalTxHash: null,
    createdAt: "2026-12-14T10:15:00Z",
  },
  {
    id: "ldg-20261213-003",
    userId: DEFAULT_USER_ID,
    side: "NGO_CORE",
    direction: "CREDIT",
    amount: 750,
    sourceType: "CO_EDIT_PLAYBOOK",
    referenceId: "thread-ngo-phishing-sop",
    memo: "參與《中小型 NGO 釣魚應變 SOP v1.2》共筆定稿",
    memoEn: "Co-edited and finalized NGO Phishing Incident Response SOP v1.2",
    status: "SETTLED",
    settlementRail: "INTERNAL_LEDGER",
    externalTxHash: null,
    createdAt: "2026-12-13T18:05:00Z",
  },
  {
    id: "ldg-20261212-004",
    userId: DEFAULT_USER_ID,
    side: "PARTNER_ECOSYSTEM",
    direction: "DEBIT",
    amount: 150,
    sourceType: "GRANT_VOTE_ALLOCATION",
    referenceId: "grant-2026-q4-senior-audio",
    memo: "投票分配公益點數支持「高齡台語／客語防詐有聲教案錄製計畫」",
    memoEn: "Civic grant vote supporting multilingual senior anti-fraud audio kits",
    status: "SETTLED",
    settlementRail: "INTERNAL_LEDGER",
    externalTxHash: null,
    createdAt: "2026-12-12T09:40:00Z",
  },
  {
    id: "ldg-20261216-005",
    userId: DEFAULT_USER_ID,
    side: "NGO_CORE",
    direction: "CREDIT",
    amount: 180,
    sourceType: "VOLUNTEER_TASK_SUBMITTED",
    referenceId: "task-ai-script-audit",
    memo: "提交 5 則去識別化 AI 投資詐騙對話拆解（待情資組複核結算）",
    memoEn: "Submitted 5 de-identified AI investment scam transcript annotations (Pending review)",
    status: "PENDING",
    settlementRail: "INTERNAL_LEDGER",
    externalTxHash: null,
    createdAt: "2026-12-16T07:50:00Z",
  },
];

const globalStore = globalThis as unknown as { __wonderlandLedgerStore?: MemoryLedgerStore };

function getMemoryStore(): MemoryLedgerStore {
  if (!globalStore.__wonderlandLedgerStore) {
    globalStore.__wonderlandLedgerStore = {
      wallet: {
        userId: DEFAULT_USER_ID,
        displayName: "希望之園義工夥伴（示範帳戶）",
        displayNameEn: "Haven of Hope Volunteer (Demo Account)",
        reputationScore: 920,
        pointsBalance: 1250,
        pendingPoints: 180,
        kycLevel: "NONE",
        externalWalletAddress: null,
        taiusCoinBridgeEnabled: FEATURE_FLAGS.ENABLE_TAIUS_COIN_BRIDGE,
        updatedAt: "2026-12-16T07:50:00Z",
      },
      entries: [...initialEntries],
      seenKeys: new Map(),
    };
  }
  return globalStore.__wonderlandLedgerStore;
}

function recomputeWalletBalances(wallet: UserWalletProfile, entries: PointsLedgerEntry[]) {
  let settled = 0;
  let pending = 0;
  for (const e of entries) {
    if (e.status === "SETTLED") {
      settled += e.direction === "CREDIT" ? e.amount : -e.amount;
    } else if (e.status === "PENDING" && e.direction === "CREDIT") {
      pending += e.amount;
    }
  }
  wallet.pointsBalance = Math.max(0, settled);
  wallet.pendingPoints = Math.max(0, pending);
  wallet.taiusCoinBridgeEnabled = FEATURE_FLAGS.ENABLE_TAIUS_COIN_BRIDGE;
  wallet.updatedAt = new Date().toISOString();
}

export async function getWalletAndLedger(userId = DEFAULT_USER_ID): Promise<{
  wallet: UserWalletProfile;
  entries: PointsLedgerEntry[];
  storage: "d1" | "memory";
}> {
  const env = await getCloudflareEnv();
  if (env.DB) {
    try {
      const profileRow = await env.DB.prepare(
        "SELECT user_id, display_name, reputation_score, points_balance, pending_points, kyc_level, external_wallet_address, taius_coin_bridge_enabled, updated_at FROM user_wallet_profile WHERE user_id = ?"
      )
        .bind(userId)
        .first<Record<string, unknown>>();

      if (profileRow) {
        const rows = await env.DB.prepare(
          "SELECT id, user_id, side, direction, amount, source_type, reference_id, memo, status, settlement_rail, external_tx_hash, created_at FROM points_ledger_entry WHERE user_id = ? ORDER BY created_at DESC LIMIT 100"
        )
          .bind(userId)
          .all<Record<string, unknown>>();

        const entries: PointsLedgerEntry[] = (rows.results ?? []).map((r) => {
          const memo = String(r.memo);
          const referenceId = String(r.reference_id);
          const sourceType = String(r.source_type);
          return {
            id: String(r.id),
            userId: String(r.user_id),
            side: r.side as LedgerSide,
            direction: r.direction as LedgerDirection,
            amount: Number(r.amount),
            sourceType,
            referenceId,
            memo,
            memoEn: resolveMemoEn(memo, referenceId, sourceType),
            status: r.status as LedgerStatus,
            settlementRail: r.settlement_rail as SettlementRail,
            externalTxHash: r.external_tx_hash ? String(r.external_tx_hash) : null,
            createdAt: String(r.created_at),
          };
        });

        return {
          wallet: {
            userId: String(profileRow.user_id),
            displayName: String(profileRow.display_name),
            displayNameEn: "Haven of Hope Volunteer",
            reputationScore: Number(profileRow.reputation_score),
            pointsBalance: Number(profileRow.points_balance),
            pendingPoints: Number(profileRow.pending_points),
            kycLevel: profileRow.kyc_level as UserWalletProfile["kycLevel"],
            externalWalletAddress: profileRow.external_wallet_address
              ? String(profileRow.external_wallet_address)
              : null,
            taiusCoinBridgeEnabled:
              FEATURE_FLAGS.ENABLE_TAIUS_COIN_BRIDGE &&
              Boolean(profileRow.taius_coin_bridge_enabled),
            updatedAt: String(profileRow.updated_at),
          },
          entries,
          storage: "d1",
        };
      }
    } catch {
      // Fall back cleanly if migration 001 is not present locally
    }
  }

  const store = getMemoryStore();
  recomputeWalletBalances(store.wallet, store.entries);
  return {
    wallet: { ...store.wallet },
    entries: [...store.entries].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    storage: "memory",
  };
}

export async function appendLedgerEntry(input: AppendLedgerInput): Promise<AppendLedgerResult> {
  const rail: SettlementRail = input.settlementRail ?? "INTERNAL_LEDGER";

  if (
    (rail === "TAIUS_COIN_BRIDGE" || input.side === "FUTURE_TOKEN_BRIDGE") &&
    !FEATURE_FLAGS.ENABLE_TAIUS_COIN_BRIDGE
  ) {
    return {
      ok: false,
      statusCode: 501,
      error: "TaiUS Coin bridge settlement rail is disabled (ENABLE_TAIUS_COIN_BRIDGE = false).",
    };
  }

  const amount = Math.floor(Number(input.amount));
  if (!Number.isFinite(amount) || amount <= 0 || amount > 100000) {
    return {
      ok: false,
      statusCode: 400,
      error: "Amount must be a positive integer between 1 and 100,000.",
    };
  }

  const store = getMemoryStore();
  if (input.idempotencyKey && store.seenKeys.has(input.idempotencyKey)) {
    return {
      ok: true,
      statusCode: 200,
      duplicate: true,
      entry: store.seenKeys.get(input.idempotencyKey),
      wallet: { ...store.wallet },
    };
  }

  recomputeWalletBalances(store.wallet, store.entries);

  const status: LedgerStatus = input.status ?? "SETTLED";
  if (input.direction === "DEBIT" && status === "SETTLED" && store.wallet.pointsBalance < amount) {
    return {
      ok: false,
      statusCode: 409,
      error: `Insufficient WonderPoints balance (${store.wallet.pointsBalance} WP available, ${amount} WP required).`,
    };
  }

  const now = new Date().toISOString();
  const entry: PointsLedgerEntry = {
    id: `ldg-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    userId: input.userId ?? DEFAULT_USER_ID,
    side: input.side,
    direction: input.direction,
    amount,
    sourceType: input.sourceType.trim().slice(0, 64),
    referenceId: input.referenceId.trim().slice(0, 80),
    memo: input.memo.trim().slice(0, 240),
    memoEn: (input.memoEn ?? input.memo).trim().slice(0, 240),
    status,
    settlementRail: rail,
    externalTxHash: null,
    createdAt: now,
  };

  store.entries.unshift(entry);
  if (input.idempotencyKey) {
    store.seenKeys.set(input.idempotencyKey, entry);
  }
  if (input.reputationDelta && input.reputationDelta > 0) {
    store.wallet.reputationScore += Math.floor(input.reputationDelta);
  }
  recomputeWalletBalances(store.wallet, store.entries);

  const env = await getCloudflareEnv();
  if (env.DB) {
    try {
      const txGroupId = `txg-${crypto.randomUUID().slice(0, 12)}`;
      const statements = [
        env.DB.prepare(
          `INSERT OR IGNORE INTO user_wallet_profile
           (user_id, display_name, reputation_score, points_balance, pending_points, kyc_level, external_wallet_address, taius_coin_bridge_enabled, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, 'NONE', NULL, 0, ?, ?)`
        ).bind(
          store.wallet.userId,
          store.wallet.displayName,
          store.wallet.reputationScore,
          store.wallet.pointsBalance,
          store.wallet.pendingPoints,
          now,
          now
        ),
        env.DB.prepare(
          `INSERT INTO points_ledger_entry
           (id, tx_group_id, user_id, side, direction, amount, source_type, reference_id, memo, status, settlement_rail, external_tx_hash, idempotency_key, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?)`
        ).bind(
          entry.id,
          txGroupId,
          entry.userId,
          entry.side,
          entry.direction,
          entry.amount,
          entry.sourceType,
          entry.referenceId,
          entry.memo,
          entry.status,
          entry.settlementRail,
          input.idempotencyKey ?? entry.id,
          entry.createdAt
        ),
        env.DB.prepare(
          `UPDATE user_wallet_profile
           SET reputation_score = ?, points_balance = ?, pending_points = ?, updated_at = ?
           WHERE user_id = ?`
        ).bind(
          store.wallet.reputationScore,
          store.wallet.pointsBalance,
          store.wallet.pendingPoints,
          now,
          store.wallet.userId
        ),
      ];
      if (typeof env.DB.batch === "function") {
        await env.DB.batch(statements);
      } else {
        for (const s of statements) await s.run();
      }
    } catch {
      // Local/unmigrated D1 continues safely with memory store
    }
  }

  return {
    ok: true,
    statusCode: 201,
    entry,
    wallet: { ...store.wallet },
  };
}
