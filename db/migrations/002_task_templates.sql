-- ============================================================================
-- Migration 002: Extensible Issue Tracks, Task Templates & Claims (Cloudflare D1)
-- Additive to 001_init_core_and_points_ledger.sql on wonderland-ngo-community.
-- Reuses existing `points_ledger_entry` & `user_wallet_profile` for WP accounting
-- (no duplicate ledger table created).
-- ============================================================================

PRAGMA foreign_keys = ON;

-- 1. Five Core Social Issue Tracks (drives Hero 5-slide carousel & filter pills)
CREATE TABLE IF NOT EXISTS issue_tracks (
  slug            TEXT PRIMARY KEY,
  sort_order      INTEGER NOT NULL DEFAULT 0,
  short_label     TEXT NOT NULL,
  title           TEXT NOT NULL,
  subtitle        TEXT NOT NULL,
  description     TEXT NOT NULL,
  tag_label       TEXT NOT NULL,
  tag_tone        TEXT NOT NULL DEFAULT 'gold',       -- alert | gold | orange | sky | emerald
  cover_image_url TEXT NOT NULL,
  metrics_json    TEXT NOT NULL DEFAULT '[]',         -- JSON array: [{"val":"...","lbl":"...","valEn":"...","lblEn":"..."}]
  i18n_json       TEXT NOT NULL DEFAULT '{}',         -- Bilingual overlay {"en": {"short_label":..., "title":..., "subtitle":..., "description":..., "tag_label":...}}
  is_active       INTEGER NOT NULL DEFAULT 1,
  created_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  updated_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

-- 2. Extensible Claimable Task Templates (drives lower Template Gallery + Quick-Claim Modal)
CREATE TABLE IF NOT EXISTS task_templates (
  id                     TEXT PRIMARY KEY,
  schema_version         TEXT NOT NULL DEFAULT '1.0.0',
  status                 TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'paused', 'archived')),
  issue_slug             TEXT NOT NULL REFERENCES issue_tracks(slug) ON UPDATE CASCADE,
  participation_mode     TEXT NOT NULL CHECK (participation_mode IN ('microtask', 'ngo', 'forum', 'group')),
  title                  TEXT NOT NULL,
  summary                TEXT NOT NULL,
  cover_image_url        TEXT NOT NULL,

  -- Effort & Incentive (fixed core columns for fast SQL sorting/filtering)
  time_label             TEXT NOT NULL,
  estimated_minutes      INTEGER,
  cadence                TEXT NOT NULL DEFAULT 'one_time',
  difficulty             TEXT NOT NULL DEFAULT 'starter',
  reward_label           TEXT NOT NULL,
  wp_value               INTEGER NOT NULL DEFAULT 0 CHECK (wp_value >= 0),
  reputation_points      INTEGER NOT NULL DEFAULT 10 CHECK (reputation_points >= 0),
  is_free_ngo_support    INTEGER NOT NULL DEFAULT 0,

  -- Capacity
  slots_total            INTEGER NOT NULL DEFAULT 10 CHECK (slots_total >= 1),
  slots_claimed          INTEGER NOT NULL DEFAULT 0 CHECK (slots_claimed >= 0),
  allow_multiple_claims  INTEGER NOT NULL DEFAULT 0,
  actor_eligibility_json TEXT NOT NULL DEFAULT '["individual_volunteer","ngo_organization"]',

  -- Structured & Extensible JSON Layers (validated against task_template.schema.json)
  skills_json            TEXT NOT NULL DEFAULT '[]',
  steps_json             TEXT NOT NULL DEFAULT '[]',
  governance_json        TEXT NOT NULL DEFAULT '{"license":"CC BY-SA 4.0","pii_policy":"strict_masked","review_mode":"working_group_lead"}',
  claim_form_fields_json TEXT NOT NULL DEFAULT '[]',  -- Dynamic form fields for Quick-Claim Modal
  submission_fields_json TEXT NOT NULL DEFAULT '[]',  -- Dynamic form fields for Deliverable Submission
  extra_metadata_json    TEXT NOT NULL DEFAULT '{}',  -- Extensible template-specific metadata (incl. i18n.en)

  sort_order             INTEGER NOT NULL DEFAULT 100,
  created_by             TEXT,
  created_at             TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  updated_at             TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_task_templates_filter
  ON task_templates (status, issue_slug, participation_mode, sort_order);

-- 3. Template Claims & Work Submissions (supports both Individual Volunteers & NGO Orgs)
CREATE TABLE IF NOT EXISTS task_claims (
  claim_id                TEXT PRIMARY KEY,
  template_id             TEXT NOT NULL REFERENCES task_templates(id) ON UPDATE CASCADE,
  template_schema_version TEXT NOT NULL DEFAULT '1.0.0',
  actor_id                TEXT NOT NULL,              -- Pseudonymous volunteer ID or NGO ID
  actor_type              TEXT NOT NULL CHECK (actor_type IN ('individual_volunteer', 'ngo_organization')),
  actor_display_name      TEXT NOT NULL,
  org_name                TEXT,                       -- Populated when actor_type = 'ngo_organization'
  status                  TEXT NOT NULL DEFAULT 'claimed'
                          CHECK (status IN ('claimed', 'submitted', 'under_review', 'approved', 'revision_requested', 'cancelled')),
  claim_payload_json      TEXT NOT NULL DEFAULT '{}', -- Answers to claim_form_fields_json
  submission_payload_json TEXT,                       -- Answers to submission_fields_json
  reviewer_notes          TEXT,
  ledger_entry_id         TEXT,                       -- Links to 001 `points_ledger_entry.id` upon approval
  claimed_at              TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  submitted_at            TEXT,
  reviewed_at             TEXT
);

CREATE INDEX IF NOT EXISTS idx_task_claims_template_status
  ON task_claims (template_id, status);
CREATE INDEX IF NOT EXISTS idx_task_claims_actor
  ON task_claims (actor_id, claimed_at DESC);
