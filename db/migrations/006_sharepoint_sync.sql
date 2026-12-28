-- ============================================================================
-- Migration 006: Extensible Swarm Metadata & M365 SharePoint Sync Tracking
-- Shared D1: wonderland-ngo-community (1886fbea-6b4d-4a37-86fe-20fd63c5eb2a)
-- Strictly ADDITIVE & IDEMPOTENT (zero ALTER TABLE on 001-005 tables).
-- Execute ONLY via manual GitHub Actions workflow `d1-migrate.yml` (APPLY-REMOTE).
-- ============================================================================

PRAGMA foreign_keys = ON;

-- 1. Extensible Swarm Metadata Tier (roles, field presets, taxonomy)
-- Synced from M365 SharePoint List `Swarm_Metadata` or edited via /admin.
-- No closed CHECK constraint on `code` so new squads (e.g., legal-shield) require zero migrations.
CREATE TABLE IF NOT EXISTS swarm_metadata (
  category       TEXT NOT NULL,
  code           TEXT NOT NULL,
  label_zh       TEXT NOT NULL,
  label_en       TEXT NOT NULL,
  description_zh TEXT NOT NULL DEFAULT '',
  description_en TEXT NOT NULL DEFAULT '',
  badge_tone     TEXT NOT NULL DEFAULT 'gold',
  icon_key       TEXT NOT NULL DEFAULT 'shield-check',
  sort_order     INTEGER NOT NULL DEFAULT 100,
  is_active      INTEGER NOT NULL DEFAULT 1,
  extra_json     TEXT NOT NULL DEFAULT '{}',
  updated_at     TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  PRIMARY KEY (category, code)
);

CREATE INDEX IF NOT EXISTS idx_swarm_metadata_active
  ON swarm_metadata (category, is_active, sort_order);

-- 2. External M365 SharePoint Sync Links (sidecar tracking without altering 002/003 tables)
CREATE TABLE IF NOT EXISTS external_sync_links (
  entity_type      TEXT NOT NULL CHECK (entity_type IN ('swarm_metadata', 'task_template', 'task_claim', 'intake_submission')),
  entity_id        TEXT NOT NULL,
  provider         TEXT NOT NULL DEFAULT 'm365_sharepoint',
  external_item_id TEXT,
  external_etag    TEXT,
  sync_status      TEXT NOT NULL DEFAULT 'pending' CHECK (sync_status IN ('pending', 'synced', 'failed')),
  last_error       TEXT,
  last_synced_at   TEXT,
  updated_at       TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  PRIMARY KEY (entity_type, entity_id, provider)
);

CREATE INDEX IF NOT EXISTS idx_external_sync_status
  ON external_sync_links (provider, sync_status, updated_at DESC);

-- 3. Sync Execution Audit Log
CREATE TABLE IF NOT EXISTS external_sync_runs (
  run_id       TEXT PRIMARY KEY,
  provider     TEXT NOT NULL DEFAULT 'm365_sharepoint',
  direction    TEXT NOT NULL CHECK (direction IN ('pull_metadata', 'pull_templates', 'push_claims', 'pull_reviews', 'full')),
  status       TEXT NOT NULL CHECK (status IN ('ok', 'partial', 'failed')),
  processed    INTEGER NOT NULL DEFAULT 0,
  succeeded    INTEGER NOT NULL DEFAULT 0,
  failed       INTEGER NOT NULL DEFAULT 0,
  summary_json TEXT NOT NULL DEFAULT '{}',
  triggered_by TEXT NOT NULL DEFAULT 'admin',
  created_at   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_external_sync_runs_created
  ON external_sync_runs (created_at DESC);

-- 4. Governance parameter for newly registered OAuth member credit (default 0)
INSERT OR IGNORE INTO governance_config (config_key, config_value, value_type, description)
VALUES ('new_member_initial_credit', '0', 'integer', '新註冊 OAuth 會員初始治理點數（預設 0，完成任務審核後累積）');

-- 5. Initial 6 extensible Anti-Fraud Swarm roles (more can be added via SharePoint or /admin)
INSERT OR IGNORE INTO swarm_metadata (
  category, code, label_zh, label_en, description_zh, description_en, badge_tone, icon_key, sort_order, is_active, extra_json
) VALUES
  ('swarm_role', 'scout', '偵查蜂', 'Threat Scout',
   '標註可疑 AI 詐騙話術、釣魚網站與最新誘導樣本（去識別化情資）。',
   'Tag suspicious AI scam scripts, phishing links, and de-identified threat samples.',
   'alert', 'radar', 10, 1, '{"squad_group":"intelligence"}'),
  ('swarm_role', 'analyst', '拆解蜂', 'Playbook Analyst',
   '拆解 Deepfake 視訊／語音克隆與假投資群組劇本，產出防禦破綻清單。',
   'Break down deepfake voice/video and investment scam playbooks into defense guides.',
   'gold', 'microscope', 20, 1, '{"squad_group":"intelligence"}'),
  ('swarm_role', 'creator', '轉譯蜂', 'Multilingual Creator',
   '製作高齡友善大字體圖卡與台／客／越／印多語有聲防詐教材。',
   'Design WCAG AA large-print flyers and multilingual anti-fraud audio kits.',
   'orange', 'sparkles', 30, 1, '{"squad_group":"outreach"}'),
  ('swarm_role', 'verifier', '查核蜂', 'Evidence Verifier',
   '協助假訊息溯源查核、證據保全檢核表與 15 分鐘應變 SOP 共筆。',
   'Co-author provenance fact-checks, evidence checklists, and incident response SOPs.',
   'sky', 'shield-check', 40, 1, '{"squad_group":"governance"}'),
  ('swarm_role', 'medic', '義診工程蜂', 'NGO Security Medic',
   '協助中小型公益團體健檢 SPF/DKIM/DMARC 防釣魚設定與個資去識別化。',
   'Run SPF/DKIM/DMARC anti-spoofing and privacy redaction clinics for grassroots NGOs.',
   'emerald', 'wrench', 50, 1, '{"squad_group":"defense"}'),
  ('swarm_role', 'beacon', '社區引導蜂', 'Community Beacon',
   '串聯社區關懷據點防詐演練、跨國 NGO 協作聯盟與每週工作小組引導。',
   'Facilitate community drills, cross-border NGO alliances, and weekly working groups.',
   'gold', 'compass', 60, 1, '{"squad_group":"outreach"}');
