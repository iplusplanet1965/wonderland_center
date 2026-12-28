import {
  DEFAULT_SWARM_ROLE_BY_TEMPLATE_ID,
  SEED_SWARM_ROLES,
} from "@/config/swarmMetadataSeedData";
import { SEED_ISSUE_TRACKS, SEED_TASK_TEMPLATES } from "@/config/templateSeedData";
import { getCloudflareEnv, type D1DatabaseLike } from "@/lib/db/cfEnv";
import { appendLedgerEntry, getWalletAndLedger } from "@/lib/points/ledgerService";
import {
  validateDynamicPayload,
  validateSwarmMetadataSchema,
  validateTaskTemplateSchema,
} from "@/lib/templates/schemaValidator";
import type {
  ActorType,
  ClaimStatus,
  HomepageApiPayload,
  IssueTrackRecord,
  MemberClaimItem,
  ParticipationMode,
  SwarmMetadataCategory,
  SwarmMetadataRecord,
  TaskClaimRecord,
  TaskTemplateRecord,
} from "@/types/template";

interface MemoryTemplateStore {
  issues: IssueTrackRecord[];
  templates: Map<string, TaskTemplateRecord>;
  claims: Map<string, TaskClaimRecord>;
  metadata: Map<string, SwarmMetadataRecord>;
}

const globalTemplateStore = globalThis as unknown as {
  __wonderlandTemplateStore?: MemoryTemplateStore;
};

function getMemoryTemplateStore(): MemoryTemplateStore {
  if (!globalTemplateStore.__wonderlandTemplateStore) {
    const map = new Map<string, TaskTemplateRecord>();
    for (const tpl of SEED_TASK_TEMPLATES) {
      map.set(tpl.id, structuredClone(tpl));
    }
    const metaMap = new Map<string, SwarmMetadataRecord>();
    for (const role of SEED_SWARM_ROLES) {
      metaMap.set(`${role.category}:${role.code}`, structuredClone(role));
    }
    globalTemplateStore.__wonderlandTemplateStore = {
      issues: structuredClone(SEED_ISSUE_TRACKS),
      templates: map,
      claims: new Map<string, TaskClaimRecord>(),
      metadata: metaMap,
    };
  }
  if (!globalTemplateStore.__wonderlandTemplateStore.metadata) {
    const metaMap = new Map<string, SwarmMetadataRecord>();
    for (const role of SEED_SWARM_ROLES) {
      metaMap.set(`${role.category}:${role.code}`, structuredClone(role));
    }
    globalTemplateStore.__wonderlandTemplateStore.metadata = metaMap;
  }
  return globalTemplateStore.__wonderlandTemplateStore;
}

function safeJsonParse<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== "string") return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function mapIssueRow(row: Record<string, unknown>): IssueTrackRecord {
  const slug = String(row.slug) as IssueTrackRecord["slug"];
  const seedMatch = SEED_ISSUE_TRACKS.find((s) => s.slug === slug);
  const parsedI18n = safeJsonParse<IssueTrackRecord["i18n"]>(row.i18n_json, undefined);
  return {
    slug,
    sort_order: Number(row.sort_order ?? 0),
    short_label: String(row.short_label ?? ""),
    title: String(row.title ?? ""),
    subtitle: String(row.subtitle ?? ""),
    description: String(row.description ?? ""),
    tag_label: String(row.tag_label ?? ""),
    tag_tone: (String(row.tag_tone ?? "gold") as IssueTrackRecord["tag_tone"]),
    cover_image_url: String(row.cover_image_url ?? "/images/watermoon/ai_fraud.jpg"),
    metrics: safeJsonParse(row.metrics_json, seedMatch?.metrics ?? []),
    i18n: parsedI18n?.en ? parsedI18n : seedMatch?.i18n,
    is_active: Number(row.is_active ?? 1) === 1,
  };
}

function mapTemplateRow(row: Record<string, unknown>): TaskTemplateRecord {
  const id = String(row.id);
  const seedMatch = SEED_TASK_TEMPLATES.find((s) => s.id === id);
  const extra = safeJsonParse<TaskTemplateRecord["extra_metadata"]>(row.extra_metadata_json, {});
  if (!extra.i18n && seedMatch?.extra_metadata?.i18n) {
    extra.i18n = seedMatch.extra_metadata.i18n;
  }
  if (!extra.swarm_role && DEFAULT_SWARM_ROLE_BY_TEMPLATE_ID[id]) {
    extra.swarm_role = DEFAULT_SWARM_ROLE_BY_TEMPLATE_ID[id];
  }
  return {
    id,
    schema_version: String(row.schema_version ?? "1.0.0"),
    status: String(row.status ?? "published") as TaskTemplateRecord["status"],
    issue_slug: String(row.issue_slug ?? "ai-fraud") as TaskTemplateRecord["issue_slug"],
    participation_mode: String(row.participation_mode ?? "microtask") as ParticipationMode,
    title: String(row.title ?? ""),
    summary: String(row.summary ?? ""),
    cover_image_url: String(row.cover_image_url ?? "/images/watermoon/ai_fraud.jpg"),
    effort: {
      time_label: String(row.time_label ?? ""),
      estimated_minutes:
        row.estimated_minutes === null || row.estimated_minutes === undefined
          ? null
          : Number(row.estimated_minutes),
      cadence: String(row.cadence ?? "one_time") as TaskTemplateRecord["effort"]["cadence"],
      difficulty: String(row.difficulty ?? "starter") as TaskTemplateRecord["effort"]["difficulty"],
    },
    incentive: {
      reward_label: String(row.reward_label ?? ""),
      wp_value: Number(row.wp_value ?? 0),
      reputation_points: Number(row.reputation_points ?? 10),
      is_free_ngo_support: Number(row.is_free_ngo_support ?? 0) === 1,
    },
    capacity: {
      slots_total: Number(row.slots_total ?? 10),
      slots_claimed: Number(row.slots_claimed ?? 0),
      allow_multiple_claims_per_actor: Number(row.allow_multiple_claims ?? 0) === 1,
      actor_eligibility: safeJsonParse<ActorType[]>(row.actor_eligibility_json, [
        "individual_volunteer",
        "ngo_organization",
      ]),
    },
    skills_required: safeJsonParse<string[]>(row.skills_json, []),
    steps: safeJsonParse<string[]>(row.steps_json, []),
    governance: safeJsonParse(row.governance_json, {
      license: "CC BY-SA 4.0",
      pii_policy: "strict_masked" as const,
      review_mode: "working_group_lead" as const,
    }),
    claim_form_fields: safeJsonParse(row.claim_form_fields_json, []),
    submission_fields: safeJsonParse(row.submission_fields_json, []),
    extra_metadata: extra,
    sort_order: Number(row.sort_order ?? 100),
  };
}

function mapClaimRow(row: Record<string, unknown>): TaskClaimRecord {
  return {
    claim_id: String(row.claim_id),
    template_id: String(row.template_id),
    template_schema_version: String(row.template_schema_version ?? "1.0.0"),
    actor_id: String(row.actor_id),
    actor_type: String(row.actor_type) as ActorType,
    actor_display_name: String(row.actor_display_name),
    org_name: row.org_name ? String(row.org_name) : null,
    status: String(row.status) as ClaimStatus,
    claim_payload: safeJsonParse<Record<string, unknown>>(row.claim_payload_json, {}),
    submission_payload: row.submission_payload_json
      ? safeJsonParse<Record<string, unknown>>(row.submission_payload_json, {})
      : null,
    reviewer_notes: row.reviewer_notes ? String(row.reviewer_notes) : null,
    ledger_entry_id: row.ledger_entry_id ? String(row.ledger_entry_id) : null,
    claimed_at: String(row.claimed_at),
    submitted_at: row.submitted_at ? String(row.submitted_at) : null,
    reviewed_at: row.reviewed_at ? String(row.reviewed_at) : null,
  };
}

async function seedD1IfEmpty(db: D1DatabaseLike): Promise<boolean> {
  try {
    const existing = await db
      .prepare("SELECT COUNT(*) AS cnt FROM issue_tracks")
      .first<{ cnt: number }>();
    if ((existing?.cnt ?? 0) > 0) return true;

    for (const issue of SEED_ISSUE_TRACKS) {
      await db
        .prepare(
          `INSERT OR IGNORE INTO issue_tracks (
            slug, sort_order, short_label, title, subtitle, description,
            tag_label, tag_tone, cover_image_url, metrics_json, i18n_json, is_active
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`
        )
        .bind(
          issue.slug,
          issue.sort_order,
          issue.short_label,
          issue.title,
          issue.subtitle,
          issue.description,
          issue.tag_label,
          issue.tag_tone,
          issue.cover_image_url,
          JSON.stringify(issue.metrics),
          JSON.stringify(issue.i18n ?? {})
        )
        .run();
    }

    for (const tpl of SEED_TASK_TEMPLATES) {
      await db
        .prepare(
          `INSERT OR IGNORE INTO task_templates (
            id, schema_version, status, issue_slug, participation_mode, title, summary,
            cover_image_url, time_label, estimated_minutes, cadence, difficulty,
            reward_label, wp_value, reputation_points, is_free_ngo_support,
            slots_total, slots_claimed, allow_multiple_claims, actor_eligibility_json,
            skills_json, steps_json, governance_json,
            claim_form_fields_json, submission_fields_json, extra_metadata_json, sort_order
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(
          tpl.id,
          tpl.schema_version,
          tpl.status,
          tpl.issue_slug,
          tpl.participation_mode,
          tpl.title,
          tpl.summary,
          tpl.cover_image_url,
          tpl.effort.time_label,
          tpl.effort.estimated_minutes,
          tpl.effort.cadence,
          tpl.effort.difficulty,
          tpl.incentive.reward_label,
          tpl.incentive.wp_value,
          tpl.incentive.reputation_points,
          tpl.incentive.is_free_ngo_support ? 1 : 0,
          tpl.capacity.slots_total,
          tpl.capacity.slots_claimed,
          tpl.capacity.allow_multiple_claims_per_actor ? 1 : 0,
          JSON.stringify(tpl.capacity.actor_eligibility),
          JSON.stringify(tpl.skills_required),
          JSON.stringify(tpl.steps),
          JSON.stringify(tpl.governance),
          JSON.stringify(tpl.claim_form_fields),
          JSON.stringify(tpl.submission_fields),
          JSON.stringify(tpl.extra_metadata),
          tpl.sort_order
        )
        .run();
    }
    return true;
  } catch {
    return false;
  }
}

function mapMetadataRow(row: Record<string, unknown>): SwarmMetadataRecord {
  return {
    category: String(row.category ?? "swarm_role") as SwarmMetadataCategory,
    code: String(row.code ?? ""),
    label_zh: String(row.label_zh ?? ""),
    label_en: String(row.label_en ?? ""),
    description_zh: String(row.description_zh ?? ""),
    description_en: String(row.description_en ?? ""),
    badge_tone: String(row.badge_tone ?? "gold") as SwarmMetadataRecord["badge_tone"],
    icon_key: String(row.icon_key ?? "shield-check"),
    sort_order: Number(row.sort_order ?? 100),
    is_active: Number(row.is_active ?? 1) === 1,
    extra: safeJsonParse<Record<string, unknown>>(row.extra_json, {}),
  };
}

async function seedSwarmMetadataD1IfEmpty(db: D1DatabaseLike): Promise<boolean> {
  try {
    const existing = await db
      .prepare("SELECT COUNT(*) AS cnt FROM swarm_metadata")
      .first<{ cnt: number }>();
    if ((existing?.cnt ?? 0) > 0) return true;
    for (const role of SEED_SWARM_ROLES) {
      await db
        .prepare(
          `INSERT OR IGNORE INTO swarm_metadata (
            category, code, label_zh, label_en, description_zh, description_en,
            badge_tone, icon_key, sort_order, is_active, extra_json
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(
          role.category,
          role.code,
          role.label_zh,
          role.label_en,
          role.description_zh,
          role.description_en,
          role.badge_tone,
          role.icon_key,
          role.sort_order,
          role.is_active ? 1 : 0,
          JSON.stringify(role.extra ?? {})
        )
        .run();
    }
    return true;
  } catch {
    return false;
  }
}

export async function getSwarmMetadata(
  category: SwarmMetadataCategory = "swarm_role",
  includeInactive = false
): Promise<SwarmMetadataRecord[]> {
  const env = await getCloudflareEnv();
  if (env.DB) {
    const ready = await seedSwarmMetadataD1IfEmpty(env.DB);
    if (ready) {
      try {
        const sql = includeInactive
          ? "SELECT * FROM swarm_metadata WHERE category = ? ORDER BY sort_order ASC, code ASC"
          : "SELECT * FROM swarm_metadata WHERE category = ? AND is_active = 1 ORDER BY sort_order ASC, code ASC";
        const res = await env.DB.prepare(sql).bind(category).all<Record<string, unknown>>();
        return (res.results ?? []).map(mapMetadataRow);
      } catch {
        // graceful fallback if migration 006 is not yet applied
      }
    }
  }
  return Array.from(getMemoryTemplateStore().metadata.values())
    .filter((m) => m.category === category && (includeInactive || m.is_active))
    .sort((a, b) => a.sort_order - b.sort_order || a.code.localeCompare(b.code));
}

export async function upsertSwarmMetadata(raw: unknown): Promise<{
  ok: boolean;
  statusCode: number;
  errors?: string[];
  item?: SwarmMetadataRecord;
}> {
  const validated = validateSwarmMetadataSchema(raw);
  if (!validated.ok || !validated.value) {
    return { ok: false, statusCode: 400, errors: validated.errors };
  }
  const item = validated.value;
  const now = new Date().toISOString();
  const env = await getCloudflareEnv();

  if (env.DB) {
    const ready = await seedSwarmMetadataD1IfEmpty(env.DB);
    if (ready) {
      try {
        await env.DB.prepare(
          `INSERT INTO swarm_metadata (
            category, code, label_zh, label_en, description_zh, description_en,
            badge_tone, icon_key, sort_order, is_active, extra_json, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(category, code) DO UPDATE SET
            label_zh = excluded.label_zh,
            label_en = excluded.label_en,
            description_zh = excluded.description_zh,
            description_en = excluded.description_en,
            badge_tone = excluded.badge_tone,
            icon_key = excluded.icon_key,
            sort_order = excluded.sort_order,
            is_active = excluded.is_active,
            extra_json = excluded.extra_json,
            updated_at = excluded.updated_at`
        )
          .bind(
            item.category,
            item.code,
            item.label_zh,
            item.label_en,
            item.description_zh,
            item.description_en,
            item.badge_tone,
            item.icon_key,
            item.sort_order,
            item.is_active ? 1 : 0,
            JSON.stringify(item.extra ?? {}),
            now
          )
          .run();
        return { ok: true, statusCode: 201, item };
      } catch {
        // graceful fallback if migration 006 is not yet applied
      }
    }
  }

  getMemoryTemplateStore().metadata.set(`${item.category}:${item.code}`, structuredClone(item));
  return { ok: true, statusCode: 201, item };
}

export async function listAllTemplatesForAdmin(): Promise<TaskTemplateRecord[]> {
  const env = await getCloudflareEnv();
  if (env.DB) {
    const ready = await seedD1IfEmpty(env.DB);
    if (ready) {
      try {
        const res = await env.DB.prepare(
          "SELECT * FROM task_templates ORDER BY sort_order ASC, created_at DESC"
        ).all<Record<string, unknown>>();
        return (res.results ?? []).map(mapTemplateRow);
      } catch {
        // fallback below
      }
    }
  }
  return Array.from(getMemoryTemplateStore().templates.values()).sort(
    (a, b) => a.sort_order - b.sort_order
  );
}

export async function getHomepagePayload(filters?: {
  issue?: string | null;
  mode?: string | null;
  role?: string | null;
  q?: string | null;
}): Promise<HomepageApiPayload> {
  const env = await getCloudflareEnv();
  const ledger = await getWalletAndLedger();
  const wallet = {
    pointsBalance: ledger.wallet.pointsBalance,
    pendingPoints: ledger.wallet.pendingPoints,
    reputationScore: ledger.wallet.reputationScore,
  };

  let issues: IssueTrackRecord[] = [];
  let templates: TaskTemplateRecord[] = [];
  let storage: "d1" | "memory-fallback" = "memory-fallback";

  if (env.DB) {
    const ready = await seedD1IfEmpty(env.DB);
    if (ready) {
      try {
        const issueRows = await env.DB.prepare(
          "SELECT * FROM issue_tracks WHERE is_active = 1 ORDER BY sort_order ASC"
        ).all<Record<string, unknown>>();
        const tplRows = await env.DB.prepare(
          "SELECT * FROM task_templates WHERE status = 'published' ORDER BY sort_order ASC, created_at DESC"
        ).all<Record<string, unknown>>();

        issues = (issueRows.results ?? []).map(mapIssueRow);
        templates = (tplRows.results ?? []).map(mapTemplateRow);
        storage = "d1";
      } catch {
        // Fallback to memory store if migration 002 hasn't run on remote D1 yet
      }
    }
  }

  if (storage === "memory-fallback") {
    const store = getMemoryTemplateStore();
    issues = [...store.issues].sort((a, b) => a.sort_order - b.sort_order);
    templates = Array.from(store.templates.values())
      .filter((t) => t.status === "published")
      .sort((a, b) => a.sort_order - b.sort_order);
  }

  const swarmRoles = await getSwarmMetadata("swarm_role", false);

  if (filters?.issue && filters.issue !== "all") {
    templates = templates.filter((t) => t.issue_slug === filters.issue);
  }
  if (filters?.mode && filters.mode !== "all") {
    templates = templates.filter((t) => t.participation_mode === filters.mode);
  }
  if (filters?.role && filters.role !== "all") {
    templates = templates.filter((t) => t.extra_metadata?.swarm_role === filters.role);
  }
  if (filters?.q && filters.q.trim()) {
    const kw = filters.q.trim().toLowerCase();
    templates = templates.filter((t) => {
      const en = t.extra_metadata?.i18n?.en;
      const haystack = [
        t.title,
        t.summary,
        t.extra_metadata?.swarm_role ?? "",
        ...t.skills_required,
        en?.title ?? "",
        en?.summary ?? "",
        ...(en?.skills_required ?? []),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(kw);
    });
  }

  return {
    schema_version: "1.0.0",
    storage,
    issue_tracks: issues,
    task_templates: templates,
    swarm_roles: swarmRoles,
    wallet,
  };
}

export async function getTemplateById(id: string): Promise<TaskTemplateRecord | null> {
  const env = await getCloudflareEnv();
  if (env.DB) {
    const ready = await seedD1IfEmpty(env.DB);
    if (ready) {
      try {
        const row = await env.DB.prepare("SELECT * FROM task_templates WHERE id = ?")
          .bind(id)
          .first<Record<string, unknown>>();
        return row ? mapTemplateRow(row) : null;
      } catch {
        // fallback below
      }
    }
  }
  const store = getMemoryTemplateStore();
  return store.templates.get(id) ?? null;
}

export interface CreateClaimInput {
  templateId: string;
  memberId?: string;
  actorType?: ActorType;
  actorDisplayName?: string;
  orgName?: string;
  locale?: "zh-TW" | "en";
  claimPayload: Record<string, unknown>;
}

export async function createTemplateClaim(input: CreateClaimInput): Promise<{
  ok: boolean;
  statusCode: number;
  error?: string;
  errors?: string[];
  claim?: TaskClaimRecord;
  template?: TaskTemplateRecord;
  piiRedactedCount?: number;
  interestSynced?: boolean;
}> {
  const template = await getTemplateById(input.templateId);
  if (!template) {
    return { ok: false, statusCode: 404, error: `Template "${input.templateId}" not found` };
  }
  if (template.status !== "published") {
    return { ok: false, statusCode: 409, error: "Template is not currently open for claims" };
  }

  const validation = validateDynamicPayload(
    template.claim_form_fields,
    input.claimPayload,
    input.locale ?? "zh-TW"
  );
  if (!validation.ok) {
    return {
      ok: false,
      statusCode: 400,
      error: validation.errors[0] ?? "Invalid claim payload",
      errors: validation.errors,
    };
  }

  const inferredActorType: ActorType =
    input.actorType && ["individual_volunteer", "ngo_organization"].includes(input.actorType)
      ? input.actorType
      : template.participation_mode === "ngo"
        ? "ngo_organization"
        : "individual_volunteer";

  const displayName =
    String(
      input.actorDisplayName ||
        validation.sanitizedPayload.actor_alias ||
        validation.sanitizedPayload.org_name ||
        "Haven of Hope Contributor"
    )
      .trim()
      .slice(0, 80);

  const orgName =
    inferredActorType === "ngo_organization"
      ? String(input.orgName || validation.sanitizedPayload.org_name || displayName)
          .trim()
          .slice(0, 120)
      : null;

  const claimId = `clm-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const actorId = input.memberId?.startsWith("mem-")
    ? input.memberId
    : `${inferredActorType === "ngo_organization" ? "ngo" : "vol"}-${displayName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .slice(0, 24) || "member"}`;
  const now = new Date().toISOString();

  // Strip pii_sensitive fields from public-returned claim_payload copy
  const sensitiveKeys = new Set(
    template.claim_form_fields.filter((f) => f.pii_sensitive).map((f) => f.key)
  );
  const publicPayload: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(validation.sanitizedPayload)) {
    publicPayload[k] = sensitiveKeys.has(k) ? "[PRIVATE-STORED]" : v;
  }

  const claim: TaskClaimRecord = {
    claim_id: claimId,
    template_id: template.id,
    template_schema_version: template.schema_version,
    actor_id: actorId,
    actor_type: inferredActorType,
    actor_display_name: displayName,
    org_name: orgName,
    status: "claimed",
    claim_payload: publicPayload,
    submission_payload: null,
    reviewer_notes: null,
    ledger_entry_id: null,
    claimed_at: now,
    submitted_at: null,
    reviewed_at: null,
  };

  const env = await getCloudflareEnv();
  if (env.DB) {
    const ready = await seedD1IfEmpty(env.DB);
    if (ready) {
      try {
        if (!template.capacity.allow_multiple_claims_per_actor && input.memberId?.startsWith("mem-")) {
          const dup = await env.DB.prepare(
            `SELECT claim_id FROM task_claims
             WHERE template_id = ? AND actor_id = ? AND status != 'cancelled'
             LIMIT 1`
          )
            .bind(template.id, actorId)
            .first<{ claim_id: string }>();
          if (dup) {
            return {
              ok: false,
              statusCode: 409,
              error:
                input.locale === "en"
                  ? "You have already joined this mission template. Check your Swarm Passport to track or submit deliverables."
                  : "您已經認領過此任務樣板，請前往「我的蜂群護照」查看進度或線上交件。",
            };
          }
        }

        const updateRes = (await env.DB.prepare(
          `UPDATE task_templates
           SET slots_claimed = slots_claimed + 1, updated_at = ?
           WHERE id = ? AND status = 'published' AND slots_claimed < slots_total`
        )
          .bind(now, template.id)
          .run()) as { meta?: { changes?: number } };

        if ((updateRes?.meta?.changes ?? 0) === 0) {
          return {
            ok: false,
            statusCode: 409,
            error:
              input.locale === "en"
                ? "No remaining slots available for this template"
                : "此樣板目前名額已額滿",
          };
        }

        await env.DB.prepare(
          `INSERT INTO task_claims (
            claim_id, template_id, template_schema_version, actor_id, actor_type,
            actor_display_name, org_name, status, claim_payload_json, claimed_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, 'claimed', ?, ?)`
        )
          .bind(
            claim.claim_id,
            claim.template_id,
            claim.template_schema_version,
            claim.actor_id,
            claim.actor_type,
            claim.actor_display_name,
            claim.org_name,
            JSON.stringify(validation.sanitizedPayload),
            claim.claimed_at
          )
          .run();

        // Auto-sync claimed template's issue track into member_issue_interests
        let interestSynced = false;
        if (input.memberId?.startsWith("mem-")) {
          try {
            await env.DB.prepare(
              "INSERT OR IGNORE INTO member_issue_interests (member_id, issue_slug) VALUES (?, ?)"
            )
              .bind(input.memberId, template.issue_slug)
              .run();
            interestSynced = true;
          } catch {
            // Non-blocking if member row isn't present in edge race
          }
        }

        const refreshed = await getTemplateById(template.id);
        return {
          ok: true,
          statusCode: 201,
          claim,
          template: refreshed ?? {
            ...template,
            capacity: { ...template.capacity, slots_claimed: template.capacity.slots_claimed + 1 },
          },
          piiRedactedCount: validation.piiRedactedCount,
          interestSynced,
        };
      } catch {
        // Fallback to memory below if D1 tables aren't migrated yet
      }
    }
  }

  const store = getMemoryTemplateStore();
  if (!template.capacity.allow_multiple_claims_per_actor && input.memberId?.startsWith("mem-")) {
    const dupMem = Array.from(store.claims.values()).find(
      (c) => c.template_id === template.id && c.actor_id === actorId && c.status !== "cancelled"
    );
    if (dupMem) {
      return {
        ok: false,
        statusCode: 409,
        error:
          input.locale === "en"
            ? "You have already joined this mission template. Check your Swarm Passport to track or submit deliverables."
            : "您已經認領過此任務樣板，請前往「我的蜂群護照」查看進度或線上交件。",
      };
    }
  }
  const liveTpl = store.templates.get(template.id);
  if (!liveTpl || liveTpl.capacity.slots_claimed >= liveTpl.capacity.slots_total) {
    return {
      ok: false,
      statusCode: 409,
      error:
        input.locale === "en"
          ? "No remaining slots available for this template"
          : "此樣板目前名額已額滿",
    };
  }
  liveTpl.capacity.slots_claimed += 1;
  store.claims.set(claim.claim_id, claim);

  return {
    ok: true,
    statusCode: 201,
    claim,
    template: structuredClone(liveTpl),
    piiRedactedCount: validation.piiRedactedCount,
  };
}

export async function getClaimById(claimId: string): Promise<TaskClaimRecord | null> {
  const env = await getCloudflareEnv();
  if (env.DB) {
    try {
      const row = await env.DB.prepare("SELECT * FROM task_claims WHERE claim_id = ?")
        .bind(claimId)
        .first<Record<string, unknown>>();
      if (row) return mapClaimRow(row);
    } catch {
      // fallback below
    }
  }
  return getMemoryTemplateStore().claims.get(claimId) ?? null;
}

export async function listMemberClaims(memberId: string): Promise<MemberClaimItem[]> {
  if (!memberId) return [];
  const env = await getCloudflareEnv();
  if (env.DB) {
    try {
      const res = await env.DB.prepare(
        `SELECT c.*, t.title AS template_title, t.issue_slug, t.wp_value, t.reputation_points,
                t.estimated_minutes, t.time_label, t.claim_form_fields_json, t.submission_fields_json,
                t.extra_metadata_json
         FROM task_claims c
         LEFT JOIN task_templates t ON t.id = c.template_id
         WHERE c.actor_id = ?
         ORDER BY c.claimed_at DESC
         LIMIT 100`
      )
        .bind(memberId)
        .all<Record<string, unknown>>();

      return (res.results ?? []).map((row) => {
        const claim = mapClaimRow(row);
        const claimFields = safeJsonParse<TaskTemplateRecord["claim_form_fields"]>(
          row.claim_form_fields_json,
          []
        );
        const submissionFields = safeJsonParse<TaskTemplateRecord["submission_fields"]>(
          row.submission_fields_json,
          []
        );
        const extra = safeJsonParse<TaskTemplateRecord["extra_metadata"]>(
          row.extra_metadata_json,
          {}
        );
        const sensitiveKeys = new Set(claimFields.filter((f) => f.pii_sensitive).map((f) => f.key));
        const redactedPayload: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(claim.claim_payload)) {
          redactedPayload[k] = sensitiveKeys.has(k) ? "[PRIVATE-STORED]" : v;
        }
        return {
          ...claim,
          claim_payload: redactedPayload,
          template_title: String(row.template_title ?? claim.template_id),
          template_title_en: extra.i18n?.en?.title,
          issue_slug: String(row.issue_slug ?? "ai-fraud"),
          swarm_role: extra.swarm_role ?? DEFAULT_SWARM_ROLE_BY_TEMPLATE_ID[claim.template_id],
          wp_value: Number(row.wp_value ?? 0),
          reputation_points: Number(row.reputation_points ?? 0),
          estimated_minutes:
            row.estimated_minutes === null || row.estimated_minutes === undefined
              ? null
              : Number(row.estimated_minutes),
          time_label: String(row.time_label ?? ""),
          time_label_en: extra.i18n?.en?.time_label,
          submission_fields: submissionFields,
        };
      });
    } catch {
      // fallback below
    }
  }

  const store = getMemoryTemplateStore();
  return Array.from(store.claims.values())
    .filter((c) => c.actor_id === memberId)
    .sort((a, b) => b.claimed_at.localeCompare(a.claimed_at))
    .map((c) => {
      const tpl = store.templates.get(c.template_id);
      return {
        ...c,
        template_title: tpl?.title ?? c.template_id,
        template_title_en: tpl?.extra_metadata?.i18n?.en?.title,
        issue_slug: tpl?.issue_slug ?? "ai-fraud",
        swarm_role: tpl?.extra_metadata?.swarm_role ?? DEFAULT_SWARM_ROLE_BY_TEMPLATE_ID[c.template_id],
        wp_value: tpl?.incentive.wp_value ?? 0,
        reputation_points: tpl?.incentive.reputation_points ?? 0,
        estimated_minutes: tpl?.effort.estimated_minutes ?? null,
        time_label: tpl?.effort.time_label ?? "",
        time_label_en: tpl?.extra_metadata?.i18n?.en?.time_label,
        submission_fields: tpl?.submission_fields ?? [],
      };
    });
}

export async function submitClaimDeliverable(
  claimId: string,
  submissionPayload: Record<string, unknown>,
  requesterMemberId?: string
): Promise<{
  ok: boolean;
  statusCode: number;
  error?: string;
  errors?: string[];
  claim?: TaskClaimRecord;
}> {
  const env = await getCloudflareEnv();
  let claim: TaskClaimRecord | null = null;
  let usingD1 = false;

  if (env.DB) {
    try {
      const row = await env.DB.prepare("SELECT * FROM task_claims WHERE claim_id = ?")
        .bind(claimId)
        .first<Record<string, unknown>>();
      if (row) {
        claim = mapClaimRow(row);
        usingD1 = true;
      }
    } catch {
      // fallback below
    }
  }

  if (!claim) {
    claim = getMemoryTemplateStore().claims.get(claimId) ?? null;
  }

  if (!claim) {
    return { ok: false, statusCode: 404, error: `Claim "${claimId}" not found` };
  }

  if (requesterMemberId && claim.actor_id.startsWith("mem-") && claim.actor_id !== requesterMemberId) {
    return {
      ok: false,
      statusCode: 403,
      error: "You do not have permission to submit deliverables for another member's claim",
    };
  }

  const template = await getTemplateById(claim.template_id);
  if (!template) {
    return { ok: false, statusCode: 404, error: "Associated template not found" };
  }

  const validation = validateDynamicPayload(template.submission_fields, submissionPayload);
  if (!validation.ok) {
    return {
      ok: false,
      statusCode: 400,
      error: validation.errors[0] ?? "Invalid submission payload",
      errors: validation.errors,
    };
  }

  const now = new Date().toISOString();
  const updated: TaskClaimRecord = {
    ...claim,
    status: "submitted",
    submission_payload: validation.sanitizedPayload,
    submitted_at: now,
  };

  if (usingD1 && env.DB) {
    await env.DB.prepare(
      `UPDATE task_claims
       SET status = 'submitted', submission_payload_json = ?, submitted_at = ?
       WHERE claim_id = ?`
    )
      .bind(JSON.stringify(validation.sanitizedPayload), now, claimId)
      .run();
  } else {
    getMemoryTemplateStore().claims.set(claimId, updated);
  }

  return { ok: true, statusCode: 200, claim: updated };
}

export async function upsertAdminTemplate(rawTemplate: unknown): Promise<{
  ok: boolean;
  statusCode: number;
  errors?: string[];
  template?: TaskTemplateRecord;
}> {
  const validated = validateTaskTemplateSchema(rawTemplate);
  if (!validated.ok || !validated.value) {
    return { ok: false, statusCode: 400, errors: validated.errors };
  }

  const tpl = validated.value;
  const now = new Date().toISOString();
  const env = await getCloudflareEnv();

  if (env.DB) {
    const ready = await seedD1IfEmpty(env.DB);
    if (ready) {
      try {
        await env.DB.prepare(
          `INSERT INTO task_templates (
            id, schema_version, status, issue_slug, participation_mode, title, summary,
            cover_image_url, time_label, estimated_minutes, cadence, difficulty,
            reward_label, wp_value, reputation_points, is_free_ngo_support,
            slots_total, slots_claimed, allow_multiple_claims, actor_eligibility_json,
            skills_json, steps_json, governance_json,
            claim_form_fields_json, submission_fields_json, extra_metadata_json,
            sort_order, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(id) DO UPDATE SET
            schema_version = excluded.schema_version,
            status = excluded.status,
            issue_slug = excluded.issue_slug,
            participation_mode = excluded.participation_mode,
            title = excluded.title,
            summary = excluded.summary,
            cover_image_url = excluded.cover_image_url,
            time_label = excluded.time_label,
            estimated_minutes = excluded.estimated_minutes,
            cadence = excluded.cadence,
            difficulty = excluded.difficulty,
            reward_label = excluded.reward_label,
            wp_value = excluded.wp_value,
            reputation_points = excluded.reputation_points,
            is_free_ngo_support = excluded.is_free_ngo_support,
            slots_total = excluded.slots_total,
            allow_multiple_claims = excluded.allow_multiple_claims,
            actor_eligibility_json = excluded.actor_eligibility_json,
            skills_json = excluded.skills_json,
            steps_json = excluded.steps_json,
            governance_json = excluded.governance_json,
            claim_form_fields_json = excluded.claim_form_fields_json,
            submission_fields_json = excluded.submission_fields_json,
            extra_metadata_json = excluded.extra_metadata_json,
            sort_order = excluded.sort_order,
            updated_at = excluded.updated_at`
        )
          .bind(
            tpl.id,
            tpl.schema_version,
            tpl.status,
            tpl.issue_slug,
            tpl.participation_mode,
            tpl.title,
            tpl.summary,
            tpl.cover_image_url,
            tpl.effort.time_label,
            tpl.effort.estimated_minutes,
            tpl.effort.cadence,
            tpl.effort.difficulty,
            tpl.incentive.reward_label,
            tpl.incentive.wp_value,
            tpl.incentive.reputation_points,
            tpl.incentive.is_free_ngo_support ? 1 : 0,
            tpl.capacity.slots_total,
            tpl.capacity.slots_claimed,
            tpl.capacity.allow_multiple_claims_per_actor ? 1 : 0,
            JSON.stringify(tpl.capacity.actor_eligibility),
            JSON.stringify(tpl.skills_required),
            JSON.stringify(tpl.steps),
            JSON.stringify(tpl.governance),
            JSON.stringify(tpl.claim_form_fields),
            JSON.stringify(tpl.submission_fields),
            JSON.stringify(tpl.extra_metadata),
            tpl.sort_order,
            now
          )
          .run();
        return { ok: true, statusCode: 201, template: tpl };
      } catch {
        // fallback to memory store
      }
    }
  }

  getMemoryTemplateStore().templates.set(tpl.id, structuredClone(tpl));
  return { ok: true, statusCode: 201, template: tpl };
}

export async function approveAdminClaim(
  claimId: string,
  reviewerNotes?: string
): Promise<{
  ok: boolean;
  statusCode: number;
  error?: string;
  claim?: TaskClaimRecord;
  ledgerEntryId?: string;
  memberCreditAdded?: number;
}> {
  const env = await getCloudflareEnv();
  let claim: TaskClaimRecord | null = null;
  let usingD1 = false;

  if (env.DB) {
    try {
      const row = await env.DB.prepare("SELECT * FROM task_claims WHERE claim_id = ?")
        .bind(claimId)
        .first<Record<string, unknown>>();
      if (row) {
        claim = mapClaimRow(row);
        usingD1 = true;
      }
    } catch {
      // fallback
    }
  }
  if (!claim) {
    claim = getMemoryTemplateStore().claims.get(claimId) ?? null;
  }
  if (!claim) {
    return { ok: false, statusCode: 404, error: `Claim "${claimId}" not found` };
  }
  if (claim.status === "approved") {
    return {
      ok: true,
      statusCode: 200,
      claim,
      ledgerEntryId: claim.ledger_entry_id ?? undefined,
      memberCreditAdded: 0,
    };
  }

  const template = await getTemplateById(claim.template_id);
  if (!template) {
    return { ok: false, statusCode: 404, error: "Template for claim not found" };
  }

  // Write balanced double-entry credit into unified `points_ledger_entry` (Migration 001)
  let ledgerEntryId: string | undefined;
  if (template.incentive.wp_value > 0) {
    const ledgerResult = await appendLedgerEntry({
      side: "NGO_CORE",
      direction: "CREDIT",
      amount: template.incentive.wp_value,
      sourceType: "VOLUNTEER_TASK_VERIFIED",
      referenceId: template.id,
      memo: `審核通過任務模板：${template.title}（${claim.actor_display_name}）`,
      memoEn: `Approved template claim: ${template.extra_metadata?.i18n?.en?.title ?? template.id}`,
      status: "SETTLED",
      reputationDelta: template.incentive.reputation_points,
      idempotencyKey: `claim-approve:${claimId}`,
    });
    if (!ledgerResult.ok) {
      return {
        ok: false,
        statusCode: ledgerResult.statusCode,
        error: ledgerResult.error ?? "Failed to credit double-entry ledger",
      };
    }
    ledgerEntryId = ledgerResult.entry?.id;
  }

  const now = new Date().toISOString();
  const updated: TaskClaimRecord = {
    ...claim,
    status: "approved",
    reviewer_notes: reviewerNotes?.trim() || null,
    ledger_entry_id: ledgerEntryId ?? null,
    reviewed_at: now,
  };

  let memberCreditAdded = 0;
  if (usingD1 && env.DB) {
    await env.DB.prepare(
      `UPDATE task_claims
       SET status = 'approved', reviewer_notes = ?, ledger_entry_id = ?, reviewed_at = ?
       WHERE claim_id = ?`
    )
      .bind(updated.reviewer_notes, updated.ledger_entry_id, now, claimId)
      .run();

    // Closed-loop governance credit accrual for authenticated OAuth members
    const creditDelta = Math.max(0, template.incentive.reputation_points || 0);
    if (claim.actor_id.startsWith("mem-") && creditDelta > 0) {
      try {
        const res = (await env.DB.prepare(
          `UPDATE members
           SET effective_credit = effective_credit + ?, updated_at = ?
           WHERE member_id = ?`
        )
          .bind(creditDelta, now, claim.actor_id)
          .run()) as { meta?: { changes?: number } };
        if ((res?.meta?.changes ?? 0) > 0) {
          memberCreditAdded = creditDelta;
        }
      } catch {
        // Non-blocking if member table isn't migrated
      }
    }
  } else {
    getMemoryTemplateStore().claims.set(claimId, updated);
  }

  return { ok: true, statusCode: 200, claim: updated, ledgerEntryId, memberCreditAdded };
}

export interface AdminClaimSummary extends TaskClaimRecord {
  template_title: string;
  issue_slug: string;
  wp_value: number;
  reputation_points: number;
}

export async function listAdminClaims(filters?: {
  status?: string;
  templateId?: string;
  limit?: number;
}): Promise<AdminClaimSummary[]> {
  const limit = Math.min(200, Math.max(1, filters?.limit ?? 100));
  const env = await getCloudflareEnv();

  if (env.DB) {
    try {
      const clauses: string[] = [];
      const binds: unknown[] = [];
      if (filters?.status) {
        clauses.push("c.status = ?");
        binds.push(filters.status);
      }
      if (filters?.templateId) {
        clauses.push("c.template_id = ?");
        binds.push(filters.templateId);
      }
      const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
      binds.push(limit);

      const res = await env.DB.prepare(
        `SELECT c.*, t.title AS template_title, t.issue_slug, t.wp_value, t.reputation_points
         FROM task_claims c
         LEFT JOIN task_templates t ON t.id = c.template_id
         ${whereSql}
         ORDER BY c.claimed_at DESC
         LIMIT ?`
      )
        .bind(...binds)
        .all<Record<string, unknown>>();

      return (res.results ?? []).map((row) => ({
        ...mapClaimRow(row),
        template_title: String(row.template_title ?? row.template_id),
        issue_slug: String(row.issue_slug ?? "ai-fraud"),
        wp_value: Number(row.wp_value ?? 0),
        reputation_points: Number(row.reputation_points ?? 0),
      }));
    } catch {
      // fallback below
    }
  }

  const store = getMemoryTemplateStore();
  return Array.from(store.claims.values())
    .filter((c) => !filters?.status || c.status === filters.status)
    .filter((c) => !filters?.templateId || c.template_id === filters.templateId)
    .slice(0, limit)
    .map((c) => {
      const tpl = store.templates.get(c.template_id);
      return {
        ...c,
        template_title: tpl?.title ?? c.template_id,
        issue_slug: tpl?.issue_slug ?? "ai-fraud",
        wp_value: tpl?.incentive.wp_value ?? 0,
        reputation_points: tpl?.incentive.reputation_points ?? 0,
      };
    });
}

export async function rejectAdminClaim(
  claimId: string,
  reviewerNotes?: string
): Promise<{
  ok: boolean;
  statusCode: number;
  error?: string;
  claim?: TaskClaimRecord;
}> {
  const env = await getCloudflareEnv();
  const now = new Date().toISOString();
  const notes = reviewerNotes?.trim().slice(0, 800) || null;

  if (env.DB) {
    try {
      const row = await env.DB.prepare("SELECT * FROM task_claims WHERE claim_id = ?")
        .bind(claimId)
        .first<Record<string, unknown>>();
      if (row) {
        const existing = mapClaimRow(row);
        if (existing.status === "approved") {
          return {
            ok: false,
            statusCode: 409,
            error: "Cannot reject an already approved & ledger-settled claim",
          };
        }
        await env.DB.prepare(
          `UPDATE task_claims
           SET status = 'revision_requested', reviewer_notes = ?, reviewed_at = ?
           WHERE claim_id = ?`
        )
          .bind(notes, now, claimId)
          .run();
        return {
          ok: true,
          statusCode: 200,
          claim: {
            ...existing,
            status: "revision_requested",
            reviewer_notes: notes,
            reviewed_at: now,
          },
        };
      }
    } catch {
      // fallback below
    }
  }

  const store = getMemoryTemplateStore();
  const existing = store.claims.get(claimId);
  if (!existing) return { ok: false, statusCode: 404, error: `Claim "${claimId}" not found` };
  if (existing.status === "approved") {
    return { ok: false, statusCode: 409, error: "Cannot reject an already approved claim" };
  }
  const updated: TaskClaimRecord = {
    ...existing,
    status: "revision_requested",
    reviewer_notes: notes,
    reviewed_at: now,
  };
  store.claims.set(claimId, updated);
  return { ok: true, statusCode: 200, claim: updated };
}

export async function verifyAdminAuth(request: Request): Promise<{ ok: boolean; status: number; error?: string }> {
  const env = await getCloudflareEnv();
  const expected = env.ADMIN_API_TOKEN || process.env.ADMIN_API_TOKEN;
  if (!expected) {
    return {
      ok: false,
      status: 503,
      error: "ADMIN_API_TOKEN is not configured on this worker",
    };
  }
  const auth = request.headers.get("authorization") ?? "";
  if (!auth.startsWith("Bearer ") || auth.slice(7).trim() !== expected) {
    return { ok: false, status: 401, error: "Unauthorized admin bearer token" };
  }
  return { ok: true, status: 200 };
}
