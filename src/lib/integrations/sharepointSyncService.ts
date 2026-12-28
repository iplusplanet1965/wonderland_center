import { readEnvValue } from "@/lib/auth/sessionToken";
import { getCloudflareEnv } from "@/lib/db/cfEnv";
import { getMemberById } from "@/lib/governance/governanceService";
import {
  createSharePointItem,
  getSharePointConfigStatus,
  listSharePointItems,
  patchSharePointItem,
  type SharePointConfigStatus,
} from "@/lib/integrations/sharepointClient";
import {
  buildSharePointClaimFields,
  mapSharePointMetadataItem,
  mapSharePointTemplateItem,
  parseSharePointReviewDecision,
} from "@/lib/integrations/sharepointMapper";
import {
  approveAdminClaim,
  getClaimById,
  getTemplateById,
  listAdminClaims,
  rejectAdminClaim,
  upsertAdminTemplate,
  upsertSwarmMetadata,
} from "@/lib/templates/templateService";

export type SyncDirection =
  | "pull_metadata"
  | "pull_templates"
  | "push_claims"
  | "pull_reviews"
  | "full";

export interface SyncRunSummary {
  run_id: string;
  direction: SyncDirection;
  status: "ok" | "partial" | "failed";
  processed: number;
  succeeded: number;
  failed: number;
  summary: {
    skipped?: boolean;
    reason?: string;
    errors?: string[];
    [key: string]: unknown;
  };
  triggered_by: string;
  created_at: string;
}

interface SyncLinkRecord {
  entity_type: "swarm_metadata" | "task_template" | "task_claim" | "intake_submission";
  entity_id: string;
  provider: "m365_sharepoint";
  external_item_id: string | null;
  external_etag: string | null;
  sync_status: "pending" | "synced" | "failed";
  last_error: string | null;
  last_synced_at: string | null;
}

interface MemorySyncStore {
  links: Map<string, SyncLinkRecord>;
  runs: SyncRunSummary[];
}

const gSync = globalThis as unknown as { __wonderlandSpSyncStore?: MemorySyncStore };
function getMemorySyncStore(): MemorySyncStore {
  if (!gSync.__wonderlandSpSyncStore) {
    gSync.__wonderlandSpSyncStore = {
      links: new Map(),
      runs: [],
    };
  }
  return gSync.__wonderlandSpSyncStore;
}

async function getSyncLink(
  entityType: SyncLinkRecord["entity_type"],
  entityId: string
): Promise<SyncLinkRecord | null> {
  const env = await getCloudflareEnv();
  if (env.DB) {
    try {
      const row = await env.DB.prepare(
        `SELECT entity_type, entity_id, provider, external_item_id, external_etag,
                sync_status, last_error, last_synced_at
         FROM external_sync_links
         WHERE entity_type = ? AND entity_id = ? AND provider = 'm365_sharepoint'`
      )
        .bind(entityType, entityId)
        .first<Record<string, unknown>>();
      if (row) {
        return {
          entity_type: String(row.entity_type) as SyncLinkRecord["entity_type"],
          entity_id: String(row.entity_id),
          provider: "m365_sharepoint",
          external_item_id: row.external_item_id ? String(row.external_item_id) : null,
          external_etag: row.external_etag ? String(row.external_etag) : null,
          sync_status: String(row.sync_status) as SyncLinkRecord["sync_status"],
          last_error: row.last_error ? String(row.last_error) : null,
          last_synced_at: row.last_synced_at ? String(row.last_synced_at) : null,
        };
      }
    } catch {
      // graceful fallback if migration 006 isn't applied yet
    }
  }
  return getMemorySyncStore().links.get(`${entityType}:${entityId}`) ?? null;
}

async function recordSyncLink(link: SyncLinkRecord): Promise<void> {
  const now = new Date().toISOString();
  getMemorySyncStore().links.set(`${link.entity_type}:${link.entity_id}`, { ...link });
  const env = await getCloudflareEnv();
  if (!env.DB) return;
  try {
    await env.DB.prepare(
      `INSERT INTO external_sync_links (
        entity_type, entity_id, provider, external_item_id, external_etag,
        sync_status, last_error, last_synced_at, updated_at
      ) VALUES (?, ?, 'm365_sharepoint', ?, ?, ?, ?, ?, ?)
      ON CONFLICT(entity_type, entity_id, provider) DO UPDATE SET
        external_item_id = COALESCE(excluded.external_item_id, external_sync_links.external_item_id),
        external_etag = COALESCE(excluded.external_etag, external_sync_links.external_etag),
        sync_status = excluded.sync_status,
        last_error = excluded.last_error,
        last_synced_at = excluded.last_synced_at,
        updated_at = excluded.updated_at`
    )
      .bind(
        link.entity_type,
        link.entity_id,
        link.external_item_id,
        link.external_etag,
        link.sync_status,
        link.last_error,
        link.last_synced_at,
        now
      )
      .run();
  } catch {
    // graceful fallback if migration 006 isn't applied yet
  }
}

async function recordSyncRun(run: SyncRunSummary): Promise<SyncRunSummary> {
  const store = getMemorySyncStore();
  store.runs.unshift(run);
  if (store.runs.length > 30) store.runs.length = 30;
  const env = await getCloudflareEnv();
  if (env.DB) {
    try {
      await env.DB.prepare(
        `INSERT INTO external_sync_runs (
          run_id, provider, direction, status, processed, succeeded, failed,
          summary_json, triggered_by, created_at
        ) VALUES (?, 'm365_sharepoint', ?, ?, ?, ?, ?, ?, ?, ?)`
      )
        .bind(
          run.run_id,
          run.direction,
          run.status,
          run.processed,
          run.succeeded,
          run.failed,
          JSON.stringify(run.summary ?? {}),
          run.triggered_by,
          run.created_at
        )
        .run();
    } catch {
      // graceful fallback if migration 006 isn't applied yet
    }
  }
  return run;
}

function makeRunId(prefix: string): string {
  return `sync-${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export async function pullMetadataFromSharePoint(triggeredBy = "admin"): Promise<SyncRunSummary> {
  const env = await getCloudflareEnv();
  const status = getSharePointConfigStatus(env);
  const now = new Date().toISOString();
  const listId = readEnvValue(env, "M365_SP_LIST_METADATA_ID");
  if (!status.authConfigured || !status.siteConfigured || !status.metadataListConfigured) {
    return recordSyncRun({
      run_id: makeRunId("meta"),
      direction: "pull_metadata",
      status: "ok",
      processed: 0,
      succeeded: 0,
      failed: 0,
      summary: { skipped: true, reason: "sharepoint_metadata_not_configured" },
      triggered_by: triggeredBy,
      created_at: now,
    });
  }

  let processed = 0;
  let succeeded = 0;
  let failed = 0;
  const errors: string[] = [];

  try {
    const items = await listSharePointItems(env, listId);
    for (const item of items) {
      processed += 1;
      const mapped = mapSharePointMetadataItem(item);
      if (!mapped.ok || !mapped.raw) {
        failed += 1;
        errors.push(mapped.error ?? `item ${item.id}: mapping failed`);
        continue;
      }
      const res = await upsertSwarmMetadata(mapped.raw);
      if (!res.ok || !res.item) {
        failed += 1;
        errors.push(`item ${item.id}: ${(res.errors ?? ["validation_failed"]).join("; ")}`);
        continue;
      }
      succeeded += 1;
      await recordSyncLink({
        entity_type: "swarm_metadata",
        entity_id: `${res.item.category}:${res.item.code}`,
        provider: "m365_sharepoint",
        external_item_id: item.id,
        external_etag: item.eTag ?? null,
        sync_status: "synced",
        last_error: null,
        last_synced_at: now,
      });
    }
  } catch (err) {
    failed += 1;
    errors.push(err instanceof Error ? err.message : "pull_metadata_failed");
  }

  return recordSyncRun({
    run_id: makeRunId("meta"),
    direction: "pull_metadata",
    status: failed === 0 ? "ok" : succeeded > 0 ? "partial" : "failed",
    processed,
    succeeded,
    failed,
    summary: { errors: errors.slice(0, 20) },
    triggered_by: triggeredBy,
    created_at: now,
  });
}

export async function pullTemplatesFromSharePoint(triggeredBy = "admin"): Promise<SyncRunSummary> {
  const env = await getCloudflareEnv();
  const status = getSharePointConfigStatus(env);
  const now = new Date().toISOString();
  const listId = readEnvValue(env, "M365_SP_LIST_TEMPLATES_ID");
  if (!status.authConfigured || !status.siteConfigured || !status.templatesListConfigured) {
    return recordSyncRun({
      run_id: makeRunId("tpl"),
      direction: "pull_templates",
      status: "ok",
      processed: 0,
      succeeded: 0,
      failed: 0,
      summary: { skipped: true, reason: "sharepoint_templates_not_configured" },
      triggered_by: triggeredBy,
      created_at: now,
    });
  }

  let processed = 0;
  let succeeded = 0;
  let failed = 0;
  const errors: string[] = [];

  try {
    const items = await listSharePointItems(env, listId);
    for (const item of items) {
      processed += 1;
      const mapped = mapSharePointTemplateItem(item);
      if (!mapped.ok || !mapped.raw) {
        failed += 1;
        errors.push(mapped.error ?? `item ${item.id}: mapping failed`);
        continue;
      }
      const res = await upsertAdminTemplate(mapped.raw);
      if (!res.ok || !res.template) {
        failed += 1;
        errors.push(`item ${item.id}: ${(res.errors ?? ["validation_failed"]).join("; ")}`);
        continue;
      }
      succeeded += 1;
      await recordSyncLink({
        entity_type: "task_template",
        entity_id: res.template.id,
        provider: "m365_sharepoint",
        external_item_id: item.id,
        external_etag: item.eTag ?? null,
        sync_status: "synced",
        last_error: null,
        last_synced_at: now,
      });
    }
  } catch (err) {
    failed += 1;
    errors.push(err instanceof Error ? err.message : "pull_templates_failed");
  }

  return recordSyncRun({
    run_id: makeRunId("tpl"),
    direction: "pull_templates",
    status: failed === 0 ? "ok" : succeeded > 0 ? "partial" : "failed",
    processed,
    succeeded,
    failed,
    summary: { errors: errors.slice(0, 20) },
    triggered_by: triggeredBy,
    created_at: now,
  });
}

export async function pushClaimToSharePoint(claimId: string): Promise<{
  ok: boolean;
  skipped?: boolean;
  externalItemId?: string;
  error?: string;
}> {
  const env = await getCloudflareEnv();
  const status = getSharePointConfigStatus(env);
  const listId = readEnvValue(env, "M365_SP_LIST_CLAIMS_ID");
  if (!status.authConfigured || !status.siteConfigured || !status.claimsListConfigured) {
    return { ok: true, skipped: true };
  }

  const claim = await getClaimById(claimId);
  if (!claim) {
    return { ok: false, error: `claim_not_found:${claimId}` };
  }
  const template = await getTemplateById(claim.template_id);
  const member = claim.actor_id.startsWith("mem-") ? await getMemberById(claim.actor_id) : null;
  const fields = buildSharePointClaimFields(claim, template, member);
  const existingLink = await getSyncLink("task_claim", claimId);
  const now = new Date().toISOString();

  try {
    let externalItemId = existingLink?.external_item_id ?? null;
    let externalEtag = existingLink?.external_etag ?? null;
    if (externalItemId) {
      await patchSharePointItem(env, listId, externalItemId, fields);
    } else {
      const created = await createSharePointItem(env, listId, fields);
      externalItemId = created.id;
      externalEtag = created.eTag ?? null;
    }
    await recordSyncLink({
      entity_type: "task_claim",
      entity_id: claimId,
      provider: "m365_sharepoint",
      external_item_id: externalItemId,
      external_etag: externalEtag,
      sync_status: "synced",
      last_error: null,
      last_synced_at: now,
    });
    return { ok: true, externalItemId: externalItemId ?? undefined };
  } catch (err) {
    const message = err instanceof Error ? err.message : "push_claim_failed";
    await recordSyncLink({
      entity_type: "task_claim",
      entity_id: claimId,
      provider: "m365_sharepoint",
      external_item_id: existingLink?.external_item_id ?? null,
      external_etag: existingLink?.external_etag ?? null,
      sync_status: "failed",
      last_error: message.slice(0, 400),
      last_synced_at: existingLink?.last_synced_at ?? null,
    });
    return { ok: false, error: message };
  }
}

export async function pushPendingClaimsToSharePoint(triggeredBy = "admin"): Promise<SyncRunSummary> {
  const env = await getCloudflareEnv();
  const status = getSharePointConfigStatus(env);
  const now = new Date().toISOString();
  if (!status.authConfigured || !status.siteConfigured || !status.claimsListConfigured) {
    return recordSyncRun({
      run_id: makeRunId("push"),
      direction: "push_claims",
      status: "ok",
      processed: 0,
      succeeded: 0,
      failed: 0,
      summary: { skipped: true, reason: "sharepoint_claims_not_configured" },
      triggered_by: triggeredBy,
      created_at: now,
    });
  }

  let processed = 0;
  let succeeded = 0;
  let failed = 0;
  const errors: string[] = [];

  try {
    const claims = await listAdminClaims({ limit: 100 });
    for (const claim of claims) {
      const link = await getSyncLink("task_claim", claim.claim_id);
      if (link?.sync_status === "synced") continue;
      processed += 1;
      const res = await pushClaimToSharePoint(claim.claim_id);
      if (res.ok) succeeded += 1;
      else {
        failed += 1;
        errors.push(`${claim.claim_id}: ${res.error ?? "failed"}`);
      }
    }
  } catch (err) {
    failed += 1;
    errors.push(err instanceof Error ? err.message : "push_pending_failed");
  }

  return recordSyncRun({
    run_id: makeRunId("push"),
    direction: "push_claims",
    status: failed === 0 ? "ok" : succeeded > 0 ? "partial" : "failed",
    processed,
    succeeded,
    failed,
    summary: { errors: errors.slice(0, 20) },
    triggered_by: triggeredBy,
    created_at: now,
  });
}

export async function pullReviewDecisionsFromSharePoint(triggeredBy = "admin"): Promise<SyncRunSummary> {
  const env = await getCloudflareEnv();
  const status = getSharePointConfigStatus(env);
  const now = new Date().toISOString();
  const listId = readEnvValue(env, "M365_SP_LIST_CLAIMS_ID");
  if (!status.authConfigured || !status.siteConfigured || !status.claimsListConfigured) {
    return recordSyncRun({
      run_id: makeRunId("rev"),
      direction: "pull_reviews",
      status: "ok",
      processed: 0,
      succeeded: 0,
      failed: 0,
      summary: { skipped: true, reason: "sharepoint_claims_not_configured" },
      triggered_by: triggeredBy,
      created_at: now,
    });
  }

  let processed = 0;
  let succeeded = 0;
  let failed = 0;
  const errors: string[] = [];

  try {
    const items = await listSharePointItems(env, listId);
    for (const item of items) {
      const decision = parseSharePointReviewDecision(item);
      if (!decision) continue;
      const existing = await getClaimById(decision.claimId);
      if (!existing) continue;
      if (existing.status === decision.reviewStatus) continue;
      if (existing.status === "approved" && decision.reviewStatus === "revision_requested") {
        continue; // never revert ledger-settled claim
      }

      processed += 1;
      if (decision.reviewStatus === "approved") {
        const res = await approveAdminClaim(decision.claimId, decision.reviewerNotes);
        if (!res.ok) {
          failed += 1;
          errors.push(`${decision.claimId}: ${res.error ?? "approve_failed"}`);
          continue;
        }
        if (res.ledgerEntryId) {
          try {
            await patchSharePointItem(env, listId, item.id, {
              LedgerEntryId: res.ledgerEntryId,
            });
          } catch {
            // non-fatal; ledger entry is safely persisted in D1
          }
        }
        succeeded += 1;
      } else {
        const res = await rejectAdminClaim(decision.claimId, decision.reviewerNotes);
        if (!res.ok) {
          failed += 1;
          errors.push(`${decision.claimId}: ${res.error ?? "reject_failed"}`);
          continue;
        }
        succeeded += 1;
      }
    }
  } catch (err) {
    failed += 1;
    errors.push(err instanceof Error ? err.message : "pull_reviews_failed");
  }

  return recordSyncRun({
    run_id: makeRunId("rev"),
    direction: "pull_reviews",
    status: failed === 0 ? "ok" : succeeded > 0 ? "partial" : "failed",
    processed,
    succeeded,
    failed,
    summary: { errors: errors.slice(0, 20) },
    triggered_by: triggeredBy,
    created_at: now,
  });
}

export async function runFullSharePointSync(triggeredBy = "admin"): Promise<{
  status: "ok" | "partial" | "failed";
  steps: {
    metadata: SyncRunSummary;
    templates: SyncRunSummary;
    reviews: SyncRunSummary;
    pushClaims: SyncRunSummary;
  };
}> {
  const metadata = await pullMetadataFromSharePoint(triggeredBy);
  const templates = await pullTemplatesFromSharePoint(triggeredBy);
  const reviews = await pullReviewDecisionsFromSharePoint(triggeredBy);
  const pushClaims = await pushPendingClaimsToSharePoint(triggeredBy);
  const all = [metadata, templates, reviews, pushClaims];
  const anyFailed = all.some((s) => s.status === "failed");
  const anyPartial = all.some((s) => s.status === "partial");
  const status: "ok" | "partial" | "failed" = anyFailed
    ? all.some((s) => s.status === "ok" || s.status === "partial")
      ? "partial"
      : "failed"
    : anyPartial
      ? "partial"
      : "ok";
  return { status, steps: { metadata, templates, reviews, pushClaims } };
}

export async function getSharePointSyncOverview(): Promise<{
  config: SharePointConfigStatus;
  failedLinksCount: number;
  recentRuns: SyncRunSummary[];
}> {
  const env = await getCloudflareEnv();
  const config = getSharePointConfigStatus(env);
  let failedLinksCount = 0;
  let recentRuns: SyncRunSummary[] = [];

  if (env.DB) {
    try {
      const cntRow = await env.DB.prepare(
        "SELECT COUNT(*) AS cnt FROM external_sync_links WHERE provider = 'm365_sharepoint' AND sync_status = 'failed'"
      ).first<{ cnt: number }>();
      failedLinksCount = Number(cntRow?.cnt ?? 0);

      const runsRes = await env.DB.prepare(
        "SELECT * FROM external_sync_runs ORDER BY created_at DESC LIMIT 12"
      ).all<Record<string, unknown>>();
      recentRuns = (runsRes.results ?? []).map((r) => {
        let summary: Record<string, unknown> = {};
        try {
          summary = JSON.parse(String(r.summary_json ?? "{}")) as Record<string, unknown>;
        } catch {
          summary = {};
        }
        return {
          run_id: String(r.run_id),
          direction: String(r.direction) as SyncDirection,
          status: String(r.status) as SyncRunSummary["status"],
          processed: Number(r.processed ?? 0),
          succeeded: Number(r.succeeded ?? 0),
          failed: Number(r.failed ?? 0),
          summary,
          triggered_by: String(r.triggered_by ?? "admin"),
          created_at: String(r.created_at),
        };
      });
      return { config, failedLinksCount, recentRuns };
    } catch {
      // graceful fallback if migration 006 isn't applied yet
    }
  }

  const mem = getMemorySyncStore();
  failedLinksCount = Array.from(mem.links.values()).filter((l) => l.sync_status === "failed").length;
  recentRuns = mem.runs.slice(0, 12);
  return { config, failedLinksCount, recentRuns };
}
