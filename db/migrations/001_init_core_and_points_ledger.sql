-- Migration 001: Additive Core & Double-Entry Points Ledger for wonderland-ngo-community (Cloudflare D1 / SQLite)
-- Safe for existing production DB (1886fbea-6b4d-4a37-86fe-20fd63c5eb2a):
-- Preserves existing `volunteers`, `forum_posts`, and `forum_replies` tables and rows.

-- 1. Ensure legacy baseline tables exist on fresh local/dev D1 instances
CREATE TABLE IF NOT EXISTS volunteers (
  id TEXT PRIMARY KEY,
  display_name TEXT NOT NULL,
  contact TEXT NOT NULL,
  role TEXT NOT NULL,
  skills_note TEXT NOT NULL,
  consent INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS forum_posts (
  id TEXT PRIMARY KEY,
  board TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  author_name TEXT NOT NULL,
  pinned INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS forum_replies (
  id TEXT PRIMARY KEY,
  post_id TEXT NOT NULL,
  author_name TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (post_id) REFERENCES forum_posts(id) ON DELETE CASCADE
);

-- 2. Structured Forum Post Metadata (additive sidecar table avoids ALTER failures on repeated runs)
CREATE TABLE IF NOT EXISTS forum_post_meta (
  post_id TEXT PRIMARY KEY,
  post_type TEXT NOT NULL DEFAULT 'discussion' CHECK (post_type IN ('discussion', 'scam_report', 'poll', 'co_edit')),
  issue_slug TEXT NOT NULL DEFAULT 'ai-security-anti-fraud',
  author_org TEXT,
  tags_json TEXT NOT NULL DEFAULT '[]',
  bounty_points INTEGER NOT NULL DEFAULT 0 CHECK (bounty_points >= 0),
  verified INTEGER NOT NULL DEFAULT 0 CHECK (verified IN (0, 1)),
  FOREIGN KEY (post_id) REFERENCES forum_posts(id) ON DELETE CASCADE
);

-- 3. De-identified AI Scam Reports
CREATE TABLE IF NOT EXISTS scam_reports (
  id TEXT PRIMARY KEY,
  channel TEXT NOT NULL,
  scam_technique TEXT NOT NULL,
  risk_level TEXT NOT NULL DEFAULT 'HIGH' CHECK (risk_level IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
  description_redacted TEXT NOT NULL,
  pii_redacted_count INTEGER NOT NULL DEFAULT 0,
  pii_categories_json TEXT NOT NULL DEFAULT '[]',
  issue_slug TEXT NOT NULL DEFAULT 'ai-security-anti-fraud',
  status TEXT NOT NULL DEFAULT 'PENDING_REVIEW' CHECK (status IN ('PENDING_REVIEW', 'VERIFIED', 'REJECTED')),
  reporter_alias TEXT NOT NULL DEFAULT '匿名通報者',
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_scam_reports_created ON scam_reports(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_scam_reports_status ON scam_reports(status, created_at DESC);

-- 4. Volunteer Tasks & Assignments (Volunteer Passport)
CREATE TABLE IF NOT EXISTS volunteer_tasks (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  organization TEXT NOT NULL,
  summary TEXT NOT NULL,
  issue_slug TEXT NOT NULL,
  participation_mode TEXT NOT NULL CHECK (participation_mode IN ('remote', 'onsite', 'hybrid')),
  time_commitment TEXT NOT NULL CHECK (time_commitment IN ('micro_30m', 'weekly_2_4h', 'project')),
  estimated_hours TEXT NOT NULL,
  skills_json TEXT NOT NULL DEFAULT '[]',
  reward_points INTEGER NOT NULL DEFAULT 0 CHECK (reward_points >= 0),
  spots_total INTEGER NOT NULL DEFAULT 5,
  spots_left INTEGER NOT NULL DEFAULT 5,
  urgent INTEGER NOT NULL DEFAULT 0 CHECK (urgent IN (0, 1)),
  active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1)),
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS volunteer_assignments (
  id TEXT PRIMARY KEY,
  task_id TEXT NOT NULL,
  volunteer_id TEXT,
  display_name TEXT NOT NULL,
  contact_hash TEXT,
  status TEXT NOT NULL DEFAULT 'CLAIMED' CHECK (status IN ('CLAIMED', 'IN_PROGRESS', 'COMPLETED', 'VERIFIED')),
  logged_hours REAL NOT NULL DEFAULT 0,
  awarded_points INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (task_id) REFERENCES volunteer_tasks(id)
);

CREATE INDEX IF NOT EXISTS idx_volunteer_assignments_task ON volunteer_assignments(task_id, created_at DESC);

-- 5. Dual-Track Wallet Profile (Non-transferable Reputation + Bilateral WonderPoints)
-- Core website NEVER generates, stores, or handles any blockchain private keys.
CREATE TABLE IF NOT EXISTS user_wallet_profile (
  user_id TEXT PRIMARY KEY,
  display_name TEXT NOT NULL,
  reputation_score INTEGER NOT NULL DEFAULT 0 CHECK (reputation_score >= 0),
  points_balance INTEGER NOT NULL DEFAULT 0 CHECK (points_balance >= 0),
  pending_points INTEGER NOT NULL DEFAULT 0 CHECK (pending_points >= 0),
  kyc_level TEXT NOT NULL DEFAULT 'NONE' CHECK (kyc_level IN ('NONE', 'BASIC', 'VERIFIED')),
  external_wallet_address TEXT,
  taius_coin_bridge_enabled INTEGER NOT NULL DEFAULT 0 CHECK (taius_coin_bridge_enabled IN (0, 1)),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- 6. Append-Only Double-Entry Points Ledger
-- Rule: NEVER overwrite balances directly without writing balanced ledger entries.
-- Reversals MUST insert a compensating entry referencing the original entry.
CREATE TABLE IF NOT EXISTS points_ledger_entry (
  id TEXT PRIMARY KEY,
  tx_group_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  side TEXT NOT NULL CHECK (side IN ('NGO_CORE', 'PARTNER_ECOSYSTEM', 'FUTURE_TOKEN_BRIDGE')),
  direction TEXT NOT NULL CHECK (direction IN ('CREDIT', 'DEBIT')),
  amount INTEGER NOT NULL CHECK (amount > 0),
  source_type TEXT NOT NULL,
  reference_id TEXT NOT NULL,
  memo TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'SETTLED' CHECK (status IN ('PENDING', 'SETTLED', 'REVERSED')),
  settlement_rail TEXT NOT NULL DEFAULT 'INTERNAL_LEDGER' CHECK (settlement_rail IN ('INTERNAL_LEDGER', 'TAIUS_COIN_BRIDGE')),
  external_tx_hash TEXT,
  idempotency_key TEXT UNIQUE,
  created_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES user_wallet_profile(user_id)
);

CREATE INDEX IF NOT EXISTS idx_points_ledger_user_created ON points_ledger_entry(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_points_ledger_tx_group ON points_ledger_entry(tx_group_id);
CREATE INDEX IF NOT EXISTS idx_points_ledger_rail_status ON points_ledger_entry(settlement_rail, status);

-- Immutability Guards: Prevent destructive mutation or deletion of settled ledger rows
CREATE TRIGGER IF NOT EXISTS trg_points_ledger_no_delete
BEFORE DELETE ON points_ledger_entry
BEGIN
  SELECT RAISE(ABORT, 'points_ledger_entry is append-only; DELETE is forbidden');
END;

CREATE TRIGGER IF NOT EXISTS trg_points_ledger_no_amount_update
BEFORE UPDATE OF amount, direction, side, user_id, settlement_rail ON points_ledger_entry
BEGIN
  SELECT RAISE(ABORT, 'points_ledger_entry core accounting columns are immutable');
END;
