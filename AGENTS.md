# AGENTS.md — wonderland.ngo (`wonderland_center`)

Remote agent & CI/CD operating rules. Read `docs/REMOTE_HANDOFF.md` for full resource inventory, secret boundaries, and cutover runbook.

## Stack & Commands
- **Framework**: Next.js App Router + `vinext` (`^1.4.9`) + `@vinext/cloudflare` (`1.5.1`) + React 19 + TypeScript + Tailwind CSS v4.
- **Runtime**: Cloudflare Workers (`wonderlandcenter`, configured in `cloudflare.config.ts`).
- **Node version**: `>= 22.18` (pinned to `22` in `.nvmrc` and GitHub Actions).
- **Standard verification pipeline** (run before every push/PR):
  ```bash
  npm ci
  npm run typecheck
  npm test
  npm run build
  npm run verify:dry-run   # npx cf deploy --prebuilt --dry-run
  ```
- **Post-deploy smoke check**:
  ```bash
  npm run verify:live      # checks https://wonderland.ngo (override via SMOKE_BASE_URL)
  ```

## Cloudflare CLI Policy (`cf` vs `wrangler`)
- `cloudflare.config.ts` is the canonical Worker configuration. **Use `cf` CLI** for build, deploy, and previews. **NEVER create `wrangler.jsonc`, `wrangler.json`, or `wrangler.toml`.**
- Use `npx wrangler` ONLY for commands `cf` does not yet cover:
  - Single runtime secret: `npx wrangler secret put <NAME> --name wonderlandcenter`
  - Live tail logs: `npx wrangler tail wonderlandcenter`
  - D1 SQL execution / migrations: `npx wrangler d1 execute wonderland-ngo-community --remote --file db/migrations/<file>.sql`
- In CI, authenticate with `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID` (never `cf auth login`).

## Shared D1 Database Warning
- Database `wonderland-ngo-community` (`1886fbea-6b4d-4a37-86fe-20fd63c5eb2a`) is **shared with `wonderland.expert`**.
- Migrations `001`–`006` are **already applied** on production (`005_wonderland_expert.sql` and `006_sharepoint_sync.sql` are canonical).
- Any new migration **must start at `007_*.sql`**, be strictly **additive & idempotent** (`CREATE TABLE IF NOT EXISTS`, `INSERT OR IGNORE`), and run ONLY via manual approval (`.github/workflows/d1-migrate.yml` requires typing `APPLY-REMOTE` and `CLOUDFLARE_API_TOKEN` with `Account → D1 → Edit`, otherwise Wrangler fails with `Authentication error [code: 10000]`).

## Security & Architecture Invariants (Do Not Break)
- **Auth**: Google (`External / In production`) & Microsoft Entra ID (`common`) OAuth 2.0 + PKCE + Web Crypto HS256 JWT `wonderland_member` cookie (`HttpOnly`, `SameSite=Lax`, `Secure`). Direct `POST /api/v1/auth/session` MUST stay disabled (`405`) in production.
- **Admin**: `/admin` stays `noindex`, protected by Bearer `ADMIN_API_TOKEN` kept purely in React memory (never cookies/localStorage/URL).
- **Intake & Email**: Zero `mailto:` action links (Footer keeps plain-text `service.contact@wonderland.ngo` only). Forms persist to D1 `intake_submissions` and dispatch via `env.EMAIL` from `No_Reply@wonderland.ngo`; escape HTML and never include `pii_sensitive` raw values in emails.
- **Forum**: `/forum` persists to D1 (`forum_posts`, `forum_post_meta`, `forum_post_ext`, `forum_replies`, `forum_reply_meta`). Unauthenticated POSTs MUST return `401`.
- **PII & Ledger**: All user-submitted forum/scam content passes through `piiSanitizer.ts`. `points_ledger_entry` is append-only (no destructive balance overwrites).
- **Bridge Isolation**: Keep `ENABLE_TAIUS_COIN_BRIDGE = false` in `src/config/featureFlags.ts`. Core site NEVER generates, stores, or handles blockchain private keys.
- **Secrets**: Never read, print, commit, or copy `.dev.vars` or any runtime secret values into code, logs, or GitHub Secrets.
- **I18n & Responsive**: Keep ZH-TW & EN strictly separated (zero CJK leaks in EN mode) and `0px` horizontal overflow at `375px` / `768px` / `1280px`.

## Collaboration & Operational Ownership
- **Owner-First Execution**: Treat the user as the product/project owner, not a DevOps operator. Prefer running deployments, syncs, and verifications directly via GitHub Actions, APIs, or proxy-swapped `<credential-card>` tokens (e.g. `ADMIN_API_TOKEN` scoped to `wonderland.ngo` for `/api/v1/admin/sync/sharepoint`) instead of delegating manual steps.
- **Upfront Environment Boundaries**: In Remote sessions (no interactive browser takeover), state the boundary before starting Entra ID / M365 / Cloudflare portal tasks and offer either a scoped `<credential-card>` or switching to a Local Desktop session.
- **Zero-Friction Fallback**: If an unavoidable user step is required (e.g. MFA consent or Entra ID `Sites.Selected` permission cleanup), never label it "a few seconds"; provide verified commands with explicit full paths and handle all follow-up verification on the agent side.

## Agentic AI Governance Guardrails (Startup Checklist & CI/CD Worker Baseline)
- **Secret Hygiene & Rotation**: Prefer proxy-swapped `<credential-card>` over chat/screenshots; if a secret is accidentally exposed in a screenshot or log, never repeat it — flag immediately and rotate across provider, Worker Secrets, and local `.dev.vars`.
- **JIT Privilege Teardown**: Any temporary elevated permission used for bootstrap (e.g., Entra ID `Sites.FullControl.All`) must be tracked and revoked immediately after provisioning, leaving only least-privilege runtime scopes (e.g., `Sites.Selected`).
- **Data Boundary & PII Redaction**: Keep public user auth decoupled from internal M365 tenant identities; pass all user-submitted content through `piiSanitizer.ts` and HTML escaping before syncing to SharePoint or sending email.
- **Immutable Audit & Approval Gates**: Keep ledgers append-only with idempotency keys, record every sync run in `external_sync_runs`, and gate shared-D1 production migrations behind explicit human approval (`APPLY-REMOTE`).
