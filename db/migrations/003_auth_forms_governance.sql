-- ============================================================================
-- Wonderland.ngo (水月道場・希望之園) — Cloudflare D1 Migration 003
-- Phase 1: Frontend OAuth Members, Dynamic Intake Forms (No mailto:),
--          Credit-Weighted Forum Governance, & Phase 2 Office Cloud Sync Hooks
-- Additive to 001 & 002 on wonderland-ngo-community.
-- ============================================================================

PRAGMA foreign_keys = ON;

-- 1. Frontend OAuth Members (Decoupled from M365 / Google Workspace staff licenses)
CREATE TABLE IF NOT EXISTS members (
  member_id          TEXT PRIMARY KEY,
  oauth_provider     TEXT NOT NULL CHECK (oauth_provider IN ('google', 'microsoft', 'email_magic')),
  oauth_subject      TEXT NOT NULL,
  email              TEXT NOT NULL,
  actor_type         TEXT NOT NULL DEFAULT 'individual_volunteer'
                     CHECK (actor_type IN ('individual_volunteer', 'ngo_organization')),
  display_name       TEXT NOT NULL,
  org_name           TEXT,
  is_verified_ngo    INTEGER NOT NULL DEFAULT 0,
  skills_json        TEXT NOT NULL DEFAULT '[]',
  effective_credit   INTEGER NOT NULL DEFAULT 0 CHECK (effective_credit >= 0),
  created_at         TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  updated_at         TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  UNIQUE (oauth_provider, oauth_subject)
);

CREATE INDEX IF NOT EXISTS idx_members_credit ON members (effective_credit DESC);

-- 2. Dynamic Personal / NGO Issue Interests (Members can switch/add focus anytime)
CREATE TABLE IF NOT EXISTS member_issue_interests (
  member_id   TEXT NOT NULL REFERENCES members(member_id) ON DELETE CASCADE,
  issue_slug  TEXT NOT NULL REFERENCES issue_tracks(slug) ON UPDATE CASCADE ON DELETE CASCADE,
  added_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  PRIMARY KEY (member_id, issue_slug)
);

-- 3. Unified Dynamic Intake Form Definitions (Replaces all mailto: links)
CREATE TABLE IF NOT EXISTS form_definitions (
  form_key           TEXT PRIMARY KEY,
  schema_version     TEXT NOT NULL DEFAULT '1.0.0',
  title_zh           TEXT NOT NULL,
  title_en           TEXT NOT NULL,
  description_zh     TEXT NOT NULL,
  description_en     TEXT NOT NULL,
  requires_oauth     INTEGER NOT NULL DEFAULT 1,
  min_credit_config  TEXT,
  fields_json        TEXT NOT NULL DEFAULT '[]',
  is_active          INTEGER NOT NULL DEFAULT 1,
  updated_at         TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

-- 4. Unified Intake Submissions (Phase 1 D1 storage + Phase 2 M365 / Google Workspace sync hooks)
CREATE TABLE IF NOT EXISTS intake_submissions (
  submission_id          TEXT PRIMARY KEY,
  tracking_code          TEXT NOT NULL UNIQUE,
  form_key               TEXT NOT NULL REFERENCES form_definitions(form_key),
  form_schema_version    TEXT NOT NULL DEFAULT '1.0.0',
  member_id              TEXT REFERENCES members(member_id),
  payload_json           TEXT NOT NULL DEFAULT '{}',
  approval_status        TEXT NOT NULL DEFAULT 'pending'
                         CHECK (approval_status IN ('pending', 'in_forum_review', 'approved', 'needs_info', 'rejected')),
  reviewer_notes         TEXT,
  external_sync_provider TEXT CHECK (external_sync_provider IN ('m365_sharepoint', 'google_workspace', NULL)),
  external_sync_id       TEXT,
  external_synced_at     TEXT,
  created_at             TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  updated_at             TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_intake_submissions_status
  ON intake_submissions (form_key, approval_status, created_at DESC);

-- 5. Dynamic Governance Parameters (Decoupled from unfinished wonderland.expert dual-track point formula)
CREATE TABLE IF NOT EXISTS governance_config (
  config_key    TEXT PRIMARY KEY,
  config_value  TEXT NOT NULL,
  value_type    TEXT NOT NULL CHECK (value_type IN ('integer', 'number', 'string', 'boolean', 'json')),
  description   TEXT NOT NULL,
  updated_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

-- 6. Forum Issue Proposals (Stage 2 -> Stage 4 of Issue Lifecycle)
CREATE TABLE IF NOT EXISTS issue_proposals (
  proposal_id             TEXT PRIMARY KEY,
  submission_id           TEXT REFERENCES intake_submissions(submission_id),
  proposer_member_id      TEXT NOT NULL REFERENCES members(member_id),
  proposed_slug           TEXT NOT NULL,
  title_zh                TEXT NOT NULL,
  title_en                TEXT,
  pain_point_summary      TEXT NOT NULL,
  initial_action_plan     TEXT NOT NULL,
  forum_thread_id         TEXT,
  status                  TEXT NOT NULL DEFAULT 'deliberating'
                          CHECK (status IN ('deliberating', 'ready_for_review', 'promoted', 'archived')),
  weighted_credit_sum     INTEGER NOT NULL DEFAULT 0,
  target_weight_threshold INTEGER NOT NULL DEFAULT 1500,
  promoted_issue_slug     TEXT REFERENCES issue_tracks(slug),
  created_at              TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  updated_at              TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_issue_proposals_status
  ON issue_proposals (status, weighted_credit_sum DESC);

-- 7. Credit-Weighted Proposal Endorsements (1 endorsement per member per proposal)
CREATE TABLE IF NOT EXISTS proposal_endorsements (
  proposal_id     TEXT NOT NULL REFERENCES issue_proposals(proposal_id) ON DELETE CASCADE,
  member_id       TEXT NOT NULL REFERENCES members(member_id) ON DELETE CASCADE,
  weight_snapshot INTEGER NOT NULL CHECK (weight_snapshot > 0),
  rationale       TEXT,
  endorsed_at     TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  PRIMARY KEY (proposal_id, member_id)
);

-- 8. Forum Leadership Recognition (Community Upvotes -> Credit Accrual)
CREATE TABLE IF NOT EXISTS forum_post_recognitions (
  post_id          TEXT NOT NULL,
  author_member_id TEXT NOT NULL REFERENCES members(member_id),
  voter_member_id  TEXT NOT NULL REFERENCES members(member_id),
  credit_awarded   INTEGER NOT NULL DEFAULT 0,
  created_at       TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  PRIMARY KEY (post_id, voter_member_id)
);
