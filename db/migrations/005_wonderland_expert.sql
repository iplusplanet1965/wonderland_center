-- ============================================================================
-- Wonderland.expert — Cloudflare D1 Migration 005
-- Canonical copy synced with wonderland_expert_repo/db/migrations/005_wonderland_expert.sql
-- Shared Database: wonderland-ngo-community (1886fbea-6b4d-4a37-86fe-20fd63c5eb2a)
-- ============================================================================

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS expert_products (
  id TEXT PRIMARY KEY,
  sku TEXT UNIQUE NOT NULL,
  name_zh TEXT NOT NULL,
  name_en TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('hardware', 'core', 'governance', 'enterprise', 'collab', 'partner')),
  sealcore_integration_type TEXT NOT NULL CHECK (sealcore_integration_type IN ('core', 'module', 'api', 'hardware')),
  offline_local_admin INTEGER NOT NULL DEFAULT 1 CHECK (offline_local_admin IN (0, 1)),
  power_watts INTEGER,
  price_twd INTEGER NOT NULL CHECK (price_twd >= 0),
  sale_price_twd INTEGER,
  billing_cycle TEXT NOT NULL DEFAULT 'monthly' CHECK (billing_cycle IN ('monthly', 'annual', 'once', 'custom')),
  ngo_donation_ratio REAL NOT NULL DEFAULT 0.25,
  short_tagline_zh TEXT NOT NULL,
  short_tagline_en TEXT NOT NULL,
  entity_name TEXT NOT NULL,
  intro_path TEXT NOT NULL,
  spec_json TEXT NOT NULL DEFAULT '{}',
  hero_asset_path TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('draft', 'sealcore_audit', 'active', 'paused', 'delisted')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  CHECK (
    (category = 'hardware' AND ngo_donation_ratio >= 0.0)
    OR (category != 'hardware' AND ngo_donation_ratio >= 0.25)
  )
);

CREATE INDEX IF NOT EXISTS idx_expert_products_cat ON expert_products (category, status);

CREATE TABLE IF NOT EXISTS partner_workflow_submissions (
  id TEXT PRIMARY KEY,
  intake_submission_id TEXT REFERENCES intake_submissions(submission_id) ON DELETE SET NULL,
  member_id TEXT REFERENCES members(member_id) ON DELETE SET NULL,
  form_type TEXT NOT NULL CHECK (form_type IN ('partner_onboarding', 'product_listing', 'product_update_delist')),
  org_name TEXT NOT NULL,
  contact_email TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  sealcore_confirmed INTEGER NOT NULL DEFAULT 0 CHECK (sealcore_confirmed IN (0, 1)),
  donation_25_confirmed INTEGER NOT NULL DEFAULT 0 CHECK (donation_25_confirmed IN (0, 1)),
  approval_status TEXT NOT NULL DEFAULT 'pending_review' CHECK (approval_status IN ('pending_review', 'sealcore_audit', 'approved', 'rejected')),
  external_sync_id TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_partner_submissions_status
  ON partner_workflow_submissions (form_type, approval_status, created_at DESC);

CREATE TABLE IF NOT EXISTS expert_community_posts (
  id TEXT PRIMARY KEY,
  member_id TEXT REFERENCES members(member_id) ON DELETE SET NULL,
  author_display_name TEXT NOT NULL,
  author_badge TEXT NOT NULL DEFAULT 'general_buyer'
    CHECK (author_badge IN ('general_buyer', 'verified_buyer', 'ngo_volunteer', 'verified_ngo')),
  member_since TEXT,
  product_id TEXT NOT NULL REFERENCES expert_products(id) ON DELETE CASCADE,
  post_type TEXT NOT NULL CHECK (post_type IN ('review', 'insight', 'usage_share')),
  verified_purchase INTEGER NOT NULL DEFAULT 0 CHECK (verified_purchase IN (0, 1)),
  rating INTEGER CHECK (rating BETWEEN 1 AND 5),
  body TEXT NOT NULL,
  likes_count INTEGER NOT NULL DEFAULT 0 CHECK (likes_count >= 0),
  credit_awarded INTEGER NOT NULL DEFAULT 0 CHECK (credit_awarded >= 0),
  ledger_tx_group_id TEXT,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('pending_review', 'published', 'hidden')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_expert_posts_product
  ON expert_community_posts (product_id, verified_purchase, status, created_at DESC);

CREATE TABLE IF NOT EXISTS expert_post_likes (
  post_id TEXT NOT NULL REFERENCES expert_community_posts(id) ON DELETE CASCADE,
  member_id TEXT NOT NULL REFERENCES members(member_id) ON DELETE CASCADE,
  credit_awarded INTEGER NOT NULL DEFAULT 0,
  ledger_tx_group_id TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  PRIMARY KEY (post_id, member_id)
);

CREATE TABLE IF NOT EXISTS impact_ledger_entries (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL UNIQUE,
  order_type TEXT NOT NULL CHECK (order_type IN ('hardware', 'software', 'bundle', 'blind_box')),
  product_sku TEXT,
  gross_amount_twd INTEGER NOT NULL CHECK (gross_amount_twd >= 0),
  eligible_software_twd INTEGER NOT NULL DEFAULT 0 CHECK (eligible_software_twd >= 0),
  ngo_donation_ratio REAL NOT NULL DEFAULT 0.25,
  ngo_donation_twd INTEGER NOT NULL CHECK (ngo_donation_twd >= 0),
  target_ngo_track TEXT NOT NULL DEFAULT 'general_pool',
  member_id TEXT REFERENCES members(member_id) ON DELETE SET NULL,
  credit_tx_group_id TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_impact_ledger_track ON impact_ledger_entries (target_ngo_track, created_at DESC);

CREATE TRIGGER IF NOT EXISTS trg_impact_ledger_no_delete
BEFORE DELETE ON impact_ledger_entries
BEGIN
  SELECT RAISE(ABORT, 'impact_ledger_entries is append-only; DELETE is forbidden');
END;

INSERT OR IGNORE INTO governance_config (config_key, config_value, value_type, description) VALUES
  ('expert_twd_per_credit', '100', 'integer', 'Wonderland.expert: 每 NT$100 消費累積 1 raw Credit'),
  ('expert_volunteer_multiplier', '1.25', 'number', 'Wonderland.expert: .ngo 認證義工消費 Credit 加乘倍率'),
  ('expert_review_insight_credit', '15', 'integer', 'Wonderland.expert: 發表深度心得／使用分享審核通過獎勵 Credit'),
  ('expert_post_like_credit', '3', 'integer', 'Wonderland.expert: 社群貼文每獲 1 讚獎勵作者 Credit'),
  ('expert_purchase_cap_base', '500', 'integer', 'Wonderland.expert: 單季消費類 Credit 對數防壟斷上限基準'),
  ('expert_purchase_cap_scale', '200', 'integer', 'Wonderland.expert: 單季消費類 Credit 對數防壟斷縮放係數'),
  ('expert_software_donation_ratio', '0.25', 'number', 'Wonderland.expert: 純軟體與盲盒固定 25% 公益提撥比例（未稅）'),
  ('expert_hardware_donation_ratio', '0.0', 'number', 'Wonderland.expert: 選購硬體主機／USB 金鑰不適用 25% 公益提撥');

INSERT OR IGNORE INTO form_definitions (
  form_key, schema_version, title_zh, title_en, description_zh, description_en, requires_oauth, fields_json, is_active
) VALUES
  (
    'expert_partner_onboarding',
    '1.0.0',
    '後 SaaS 時代 Partner 夥伴申請',
    'Post-SaaS Partner Onboarding',
    '邀請擁有產業 Domain Knowledge 的團隊提交 SealCore 整合意願與 25% 公益反哺確認。',
    'Invite domain-expert teams to integrate SealCore privacy inference with 25% software revenue for good.',
    0,
    '[{"name":"org_name","type":"string","title":"公司 / 團隊名稱","required":true},{"name":"contact_email","type":"email","title":"聯絡信箱","required":true},{"name":"domain_knowledge","type":"string","title":"核心產業 Domain Knowledge 領域","required":true},{"name":"sealcore_plan","type":"select","title":"預計整合 SealCore 方式","options":["SealCore 模組內嵌","SealCore API 串接","需要架構師評估"],"required":true},{"name":"agree_policy","type":"boolean","title":"同意強制整合 SealCore 隱私推論並承擔純軟體 25% 公益反哺","required":true}]',
    1
  ),
  (
    'expert_product_listing',
    '1.0.0',
    '新產品上架審查申請',
    'New Product Listing Review',
    '強制驗證 SealCore 模組／API 整合形式、離線本地管理員備援與純軟體 25% 公益協議。',
    'Mandatory verification for SealCore module/API integration, offline admin fallback, and 25% NGO allocation.',
    0,
    '[{"name":"org_name","type":"string","title":"已認證 Partner 名稱","required":true},{"name":"contact_email","type":"email","title":"技術窗口信箱","required":true},{"name":"product_name","type":"string","title":"產品名稱","required":true},{"name":"version","type":"string","title":"版本號（如 v1.2.0）","required":true},{"name":"sealcore_integration_type","type":"select","title":"SealCore 整合形式（強制必填）","options":["module","api"],"required":true},{"name":"sealcore_audit_endpoint","type":"url","title":"SealCore 隱私推論驗證端點或測試說明","required":false},{"name":"offline_fallback","type":"boolean","title":"支援本地端離線管理員備援（無雲端鎖定）","required":true},{"name":"price_twd","type":"number","title":"定價（TWD，純軟體內含 25% 公益捐贈）","required":true},{"name":"agree_policy","type":"boolean","title":"確認零廣告、零未授權遙測並同意公開 25% 公益提撥","required":true}]',
    1
  ),
  (
    'expert_product_update_delist',
    '1.0.0',
    '既有產品版本更新 / 下架申請',
    'Product Update or Delisting Request',
    '提交版本升版、安全修補、暫停維護或主動下架方案（含既有買家過渡與點數保障）。',
    'Submit version upgrades, security patches, maintenance pauses, or delisting transition plans.',
    0,
    '[{"name":"org_name","type":"string","title":"Partner 名稱","required":true},{"name":"contact_email","type":"email","title":"聯絡信箱","required":true},{"name":"sku","type":"string","title":"既有商品 SKU 或產品名稱","required":true},{"name":"action_type","type":"select","title":"申請異動類型","options":["版本升版與安全修補","暫停販售（維護中）","主動下架（含既有買家過渡方案）"],"required":true},{"name":"reason","type":"textarea","title":"異動說明與既有買家權益保障措施","required":true}]',
    1
  );

INSERT OR IGNORE INTO expert_products (
  id, sku, name_zh, name_en, category, sealcore_integration_type, offline_local_admin,
  power_watts, price_twd, sale_price_twd, billing_cycle, ngo_donation_ratio,
  short_tagline_zh, short_tagline_en, entity_name, intro_path, spec_json, hero_asset_path, status
) VALUES
  ('prod-00-sc', 'P00-SC', 'SealCore 密態雙鑰隱私推論', 'SealCore Dual-Key Private Inference', 'core', 'core', 1, NULL, 3000, 3000, 'once', 0.25,
   '用 AI 保護 AI｜資料不出門，智慧不出盒。', 'Dual-key encrypted inference. Never decrypted.', '貝理斯商全視界數位內容有限公司台灣分公司', '/sealcore.html',
   '{"quota":"一年期","seat":"一人、一機、一年","noDiscount":true,"hfProUsdMonthly":9}', '/assets/expert/sealcore-shield-core.jpg', 'active'),
  ('prod-01-ol', 'P01-OL', '寰境再製 OrbiLocale', 'OrbiLocale', 'collab', 'module', 1, NULL, 4900, 3675, 'monthly', 0.25,
   '凍結事實、重寫文化語感的 8 語系在地化引擎。', 'Lock facts first, rewrite resonance across 8 locales.', 'AllView (allview.today)', '/OrbiLocale/',
   '{"plan":"Starter","quota":"每月 8 次再製任務","annual":49000,"annualSale":36750}', '/assets/expert/cat-collab-forge.jpg', 'active'),
  ('prod-02-cc', 'P02-CC', '密圈 CipherCircle', 'CipherCircle', 'collab', 'module', 1, NULL, 6900, 5175, 'monthly', 0.25,
   '公開不露名、紀錄可查證的偽匿名知識社群。', 'Pseudonymous in public, verifiable where it counts.', 'AllView (allview.today)', '/CipherCircle/',
   '{"plan":"Community","quota":"每月 50 活躍成員席次","annual":69000,"annualSale":51750}', '/assets/expert/cat-collab-forge.jpg', 'active'),
  ('prod-03-vp', 'P03-VP', '隱證 VeilProof', 'VeilProof', 'collab', 'api', 1, NULL, 7900, 5925, 'monthly', 0.25,
   '底牌不攤牌、動作可回放的商務沙盤與談判引擎。', 'Tabletop negotiation replay without exposing your hand.', 'AllView (allview.today)', '/VeilProof/',
   '{"plan":"Practice","quota":"每月 6 場推演場次","annual":79000,"annualSale":59250}', '/assets/expert/cat-collab-forge.jpg', 'active'),
  ('prod-04-hs', 'P04-HS', '神盾殼 HEShell', 'HEShell', 'enterprise', 'module', 1, NULL, 1900, 1425, 'monthly', 0.25,
   '不支援密文就不送的本機 AI 安全殼層。', 'Fail-closed local AI shell, zero plaintext fallback.', 'AEGIS (aegis.expert)', '/HEShell/',
   '{"plan":"Starter","quota":"每月 100 次密文運算請求","annual":19000,"annualSale":14250}', '/assets/expert/cat-enterprise-vault.jpg', 'active'),
  ('prod-05-av', 'P05-AV', '密文智庫 EncryMind', 'EncryMind', 'enterprise', 'module', 1, NULL, 2900, 2175, 'monthly', 0.25,
   '知識留在地端，問題密文進、答案密文出。', 'On-prem knowledge base: encrypted in, encrypted out.', 'AEGIS (aegis.expert)', '/Encrymind/',
   '{"plan":"Basic","quota":"每月 300 次 AI 問答","annual":29000,"annualSale":21750}', '/assets/expert/cat-enterprise-vault.jpg', 'active'),
  ('prod-06-s123', 'P06-S123', '斜槓一二三 Slash123', 'Slash123', 'enterprise', 'api', 1, NULL, 1900, 1425, 'monthly', 0.25,
   '買授權不買資料的個人專家數位分身平台。', 'License personal expertise without surrendering raw IP.', '獨立法人 (slash1to3.com)', '/Slash123/',
   '{"plan":"Expert Starter","annual":19000,"annualSale":14250}', '/assets/expert/cat-enterprise-vault.jpg', 'active'),
  ('prod-07-s104', 'P07-S104', '斜槓104 Slash104', 'Slash104', 'enterprise', 'module', 1, NULL, 9900, 7425, 'monthly', 0.25,
   '知識不跟著離職走的企業級智財分身庫。', 'Enterprise AI twin vault that keeps institutional IP.', '獨立法人 (slash1ofours.com)', '/Slash104/',
   '{"plan":"Team","annual":99000,"annualSale":74250}', '/assets/expert/cat-enterprise-vault.jpg', 'active'),
  ('prod-08-dmr', 'C2-WC-DMR', '永恆記憶 EternalMemory', 'EternalMemory', 'governance', 'module', 1, NULL, 4900, 3675, 'monthly', 0.25,
   '有邊界、可審計的數位思想與聲音容器。', 'Bounded, auditable digital legacy container.', '水月道場 / Haven of Hope', '/EternalMemory/',
   '{"plan":"Family","annual":49000,"annualSale":36750}', '/assets/expert/cat-governance-care.jpg', 'active'),
  ('prod-09-acp', 'C2-WC-ACP', '善終守護 AdvanceCare', 'AdvanceCare', 'governance', 'module', 1, NULL, 1900, 1425, 'monthly', 0.25,
   '非診斷性預立醫療意願整理，零外洩保護隱私。', 'Non-diagnostic advance care directive assistant.', '水月道場 / Haven of Hope', '/AdvanceCare/',
   '{"plan":"Personal","annual":19000,"annualSale":14250}', '/assets/expert/cat-governance-care.jpg', 'active'),
  ('prod-10-vst', 'C2-WC-VST', '寰宇無界 SeniorTravel', 'SeniorTravel', 'governance', 'api', 1, NULL, 1900, 1425, 'monthly', 0.25,
   'AI 帶路、真人陪伴的高齡無障礙虛擬漫遊。', 'AI-guided pacing with human companionship for seniors.', '水月道場 / Haven of Hope', '/SeniorTravel/',
   '{"plan":"Home","annual":19000,"annualSale":14250}', '/assets/expert/cat-governance-care.jpg', 'active'),
  ('hw-appliance-eco', 'HW-APP-ECO', 'AI Appliance 永續合規旗艦版', 'AI Appliance Sustainable Compliance Flagship', 'hardware', 'hardware', 1, 45, 125000, 125000, 'once', 0.0,
   '低功耗綠能設計（預約選購區間 $115K–$135K）。', 'Low-power green edge AI appliance (pre-order).', 'wonderland.expert', '/appliance.html',
   '{"priceRange":"NT$115,000–135,000","taxBasis":"untaxed","noDiscount":true,"note":"選購硬體不適用 25% 公益提撥"}', '/assets/expert/hardware-appliance-angle.jpg', 'active'),
  ('hw-appliance-std16', 'HW-APP-STD16', 'AI Appliance 企業即戰版（16GB 標準版）', 'AI Appliance Enterprise Ready (16GB)', 'hardware', 'hardware', 1, 85, 175000, 175000, 'once', 0.0,
   '成熟架構可快速出貨的 Time-to-Market 機型。', 'Turnkey edge AI appliance ready for immediate deployment.', 'wonderland.expert', '/appliance.html',
   '{"memory":"16GB","taxBasis":"untaxed","noDiscount":true,"note":"選購硬體不適用 25% 公益提撥"}', '/assets/expert/hardware-appliance-angle.jpg', 'active'),
  ('hw-appliance-pro', 'HW-APP-PRO', 'AI Appliance 企業即戰版（高階版）', 'AI Appliance Enterprise Ready (Pro)', 'hardware', 'hardware', 1, 120, 245000, 245000, 'once', 0.0,
   '高階多工邊緣推論主機，保留離線本地管理員。', 'High-throughput edge AI appliance with offline admin key.', 'wonderland.expert', '/appliance.html',
   '{"tier":"Pro","taxBasis":"untaxed","noDiscount":true,"note":"選購硬體不適用 25% 公益提撥"}', '/assets/expert/hardware-appliance-angle.jpg', 'active'),
  ('hw-usb-key-hs', 'HW-USB-HS', 'HEShell 硬體 USB 金鑰', 'HEShell Hardware USB Key', 'hardware', 'hardware', 1, NULL, 12900, 12900, 'once', 0.0,
   'Starter／Pro／Team 通用實體私鑰（遺失不補發）。', 'Physical signing key for HEShell (non-replaceable).', 'AEGIS (aegis.expert)', '/HEShell/',
   '{"taxBasis":"untaxed","noDiscount":true,"note":"選購硬體不適用 25% 公益提撥"}', '/assets/expert/sealcore-shield-core.jpg', 'active');
