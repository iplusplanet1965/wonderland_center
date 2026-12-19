-- ============================================================================
-- Wonderland.ngo (水月道場・希望之園) — Cloudflare D1 Migration 004
-- Additive Forum Persistence Sidecar Tables (preserves legacy forum_posts / forum_replies)
-- ============================================================================

CREATE TABLE IF NOT EXISTS forum_post_ext (
  post_id          TEXT PRIMARY KEY,
  board_v2         TEXT NOT NULL CHECK (board_v2 IN ('privacy_needs', 'co_action', 'ai_security', 'policy')),
  title_en         TEXT,
  body_en          TEXT,
  author_member_id TEXT,
  author_name_en   TEXT,
  author_org_en    TEXT,
  tags_en_json     TEXT NOT NULL DEFAULT '[]',
  FOREIGN KEY (post_id) REFERENCES forum_posts(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS forum_reply_meta (
  reply_id         TEXT PRIMARY KEY,
  author_member_id TEXT,
  author_name_en   TEXT,
  author_org       TEXT,
  body_en          TEXT,
  FOREIGN KEY (reply_id) REFERENCES forum_replies(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_forum_posts_feed
  ON forum_posts(pinned DESC, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_forum_replies_post
  ON forum_replies(post_id, created_at ASC);
