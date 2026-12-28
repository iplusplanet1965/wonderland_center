import type { TaskClaimRecord, TaskTemplateRecord } from "@/types/template";

export interface SharePointRawListItem {
  id: string;
  eTag?: string;
  fields: Record<string, unknown>;
}

function asString(v: unknown, fallback = ""): string {
  if (v === null || v === undefined) return fallback;
  return String(v).trim();
}

function asNumber(v: unknown, fallback: number): number {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string" && v.trim() !== "") {
    const n = Number(v);
    if (Number.isFinite(n)) return n;
  }
  return fallback;
}

function asBoolean(v: unknown, fallback: boolean): boolean {
  if (typeof v === "boolean") return v;
  if (typeof v === "number") return v !== 0;
  if (typeof v === "string") {
    const lower = v.trim().toLowerCase();
    if (["true", "1", "yes", "y"].includes(lower)) return true;
    if (["false", "0", "no", "n"].includes(lower)) return false;
  }
  return fallback;
}

function splitLines(v: unknown): string[] {
  const raw = asString(v);
  if (!raw) return [];
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length >= 4);
}

function splitCommaList(v: unknown): string[] {
  const raw = asString(v);
  if (!raw) return [];
  return raw
    .split(/[,，、;；]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function mapSharePointMetadataItem(item: SharePointRawListItem): {
  ok: boolean;
  error?: string;
  raw?: Record<string, unknown>;
} {
  const f = item.fields ?? {};
  const code = asString(f.Code ?? f.code ?? f.Title).toLowerCase();
  if (!code) {
    return { ok: false, error: `SharePoint metadata item ${item.id}: missing Code` };
  }

  let extra: Record<string, unknown> = {};
  const extraRaw = asString(f.ExtraJson ?? f.extra_json);
  if (extraRaw) {
    try {
      const parsed = JSON.parse(extraRaw) as unknown;
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        extra = parsed as Record<string, unknown>;
      }
    } catch {
      return { ok: false, error: `SharePoint metadata item ${item.id} (${code}): invalid ExtraJson` };
    }
  }

  return {
    ok: true,
    raw: {
      category: asString(f.Category ?? f.category, "swarm_role"),
      code,
      label_zh: asString(f.LabelZh ?? f.label_zh),
      label_en: asString(f.LabelEn ?? f.label_en),
      description_zh: asString(f.DescriptionZh ?? f.description_zh),
      description_en: asString(f.DescriptionEn ?? f.description_en),
      badge_tone: asString(f.BadgeTone ?? f.badge_tone, "gold"),
      icon_key: asString(f.IconKey ?? f.icon_key, "shield-check"),
      sort_order: asNumber(f.SortOrder ?? f.sort_order, 100),
      is_active: asBoolean(f.IsActive ?? f.is_active, true),
      extra: {
        ...extra,
        source_system: "m365_sharepoint",
        external_item_id: item.id,
      },
    },
  };
}

export function mapSharePointTemplateItem(item: SharePointRawListItem): {
  ok: boolean;
  error?: string;
  raw?: Record<string, unknown>;
} {
  const f = item.fields ?? {};
  const slug = asString(f.TemplateSlug ?? f.template_slug ?? f.id).toLowerCase();
  if (!slug) {
    return { ok: false, error: `SharePoint template item ${item.id}: missing TemplateSlug` };
  }

  const fieldPreset = asString(f.FieldPreset ?? f.field_preset, "swarm_volunteer");
  let claimFormFields: unknown = undefined;
  let submissionFields: unknown = undefined;

  const customClaimRaw = asString(f.CustomClaimFieldsJson ?? f.custom_claim_fields_json);
  if (customClaimRaw) {
    try {
      const parsed = JSON.parse(customClaimRaw);
      if (!Array.isArray(parsed)) {
        return {
          ok: false,
          error: `SharePoint template item ${item.id} (${slug}): CustomClaimFieldsJson must be a JSON array`,
        };
      }
      claimFormFields = parsed;
    } catch {
      return {
        ok: false,
        error: `SharePoint template item ${item.id} (${slug}): invalid CustomClaimFieldsJson`,
      };
    }
  }

  const customSubRaw = asString(f.CustomSubmissionFieldsJson ?? f.custom_submission_fields_json);
  if (customSubRaw) {
    try {
      const parsed = JSON.parse(customSubRaw);
      if (!Array.isArray(parsed)) {
        return {
          ok: false,
          error: `SharePoint template item ${item.id} (${slug}): CustomSubmissionFieldsJson must be a JSON array`,
        };
      }
      submissionFields = parsed;
    } catch {
      return {
        ok: false,
        error: `SharePoint template item ${item.id} (${slug}): invalid CustomSubmissionFieldsJson`,
      };
    }
  }

  const wpValue = Math.max(0, Math.floor(asNumber(f.WpValue ?? f.wp_value, 100)));
  const repPoints = Math.max(0, Math.floor(asNumber(f.ReputationPoints ?? f.reputation_points, 15)));
  const timeLabelZh = asString(f.TimeLabel ?? f.time_label, "30 分鐘");
  const timeLabelEn = asString(f.TimeLabelEn ?? f.time_label_en, "30 min");
  const rewardLabelZh = asString(f.RewardLabel ?? f.reward_label, wpValue > 0 ? `+${wpValue} WP` : "開放協作");
  const rewardLabelEn = asString(f.RewardLabelEn ?? f.reward_label_en, wpValue > 0 ? `+${wpValue} WP` : "Open Co-Op");
  const skillsZh = splitCommaList(f.SkillsZh ?? f.skills_zh);
  const skillsEn = splitCommaList(f.SkillsEn ?? f.skills_en);
  const stepsZh = splitLines(f.StepsZh ?? f.steps_zh);
  const stepsEn = splitLines(f.StepsEn ?? f.steps_en);
  const titleZh = asString(f.Title ?? f.title);
  const titleEn = asString(f.TitleEn ?? f.title_en, titleZh);
  const summaryZh = asString(f.Summary ?? f.summary);
  const summaryEn = asString(f.SummaryEn ?? f.summary_en, summaryZh);
  const swarmRole = asString(f.SwarmRole ?? f.swarm_role).toLowerCase() || undefined;
  const issueSlug = asString(f.IssueSlug ?? f.issue_slug, "ai-fraud").toLowerCase();
  const mode = asString(f.ParticipationMode ?? f.participation_mode, "microtask").toLowerCase();
  const coverImageUrl = asString(
    f.CoverImageUrl ?? f.cover_image_url,
    `/images/watermoon/${issueSlug === "digital-privacy" ? "privacy" : issueSlug === "senior-shield" ? "senior" : issueSlug === "fact-check" ? "factcheck" : issueSlug === "global-civic-tech" ? "civic" : "ai_fraud"}.jpg`
  );

  const actorEligibility =
    mode === "ngo"
      ? ["ngo_organization"]
      : ["individual_volunteer", "ngo_organization"];

  return {
    ok: true,
    raw: {
      id: slug,
      schema_version: asString(f.SchemaVersion ?? f.schema_version, "1.0.0"),
      status: asString(f.Status ?? f.status, "draft").toLowerCase(),
      issue_slug: issueSlug,
      participation_mode: mode,
      title: titleZh,
      summary: summaryZh,
      cover_image_url: coverImageUrl,
      effort: {
        time_label: timeLabelZh,
        estimated_minutes: asNumber(f.EstimatedMinutes ?? f.estimated_minutes, 30),
        cadence: asString(f.Cadence ?? f.cadence, "one_time").toLowerCase(),
        difficulty: asString(f.Difficulty ?? f.difficulty, "starter").toLowerCase(),
      },
      incentive: {
        reward_label: rewardLabelZh,
        wp_value: wpValue,
        reputation_points: repPoints,
        is_free_ngo_support: asBoolean(f.IsFreeNgoSupport ?? f.is_free_ngo_support, mode === "ngo"),
      },
      capacity: {
        slots_total: Math.max(1, Math.floor(asNumber(f.SlotsTotal ?? f.slots_total, 20))),
        slots_claimed: 0, // existing D1 slots_claimed is preserved on upsert
        allow_multiple_claims_per_actor: asBoolean(
          f.AllowMultipleClaims ?? f.allow_multiple_claims,
          false
        ),
        actor_eligibility: actorEligibility,
      },
      skills_required: skillsZh,
      steps: stepsZh,
      governance: {
        license: asString(f.License ?? f.license, "CC BY-SA 4.0"),
        pii_policy: asString(f.PiiPolicy ?? f.pii_policy, "strict_masked"),
        review_mode: asString(f.ReviewMode ?? f.review_mode, "working_group_lead"),
      },
      claim_form_fields: claimFormFields,
      submission_fields: submissionFields,
      extra_metadata: {
        swarm_role: swarmRole,
        field_preset: fieldPreset,
        source_system: "m365_sharepoint",
        external_item_id: item.id,
        i18n: {
          en: {
            title: titleEn,
            summary: summaryEn,
            time_label: timeLabelEn,
            reward_label: rewardLabelEn,
            ...(skillsEn.length > 0 ? { skills_required: skillsEn } : {}),
            ...(stepsEn.length > 0 ? { steps: stepsEn } : {}),
          },
        },
      },
      sort_order: Math.floor(asNumber(f.SortOrder ?? f.sort_order, 100)),
    },
  };
}

function summarizePayloadRedacted(
  fields: Array<{ key: string; label?: string; pii_sensitive?: boolean }>,
  payload: Record<string, unknown> | null | undefined
): string {
  if (!payload || typeof payload !== "object") return "";
  const fieldMeta = new Map(fields.map((f) => [f.key, f]));
  const lines: string[] = [];
  for (const [k, v] of Object.entries(payload)) {
    const meta = fieldMeta.get(k);
    if (meta?.pii_sensitive) {
      lines.push(`${meta.label ?? k}: [PRIVATE-STORED]`);
      continue;
    }
    const formatted =
      v === null || v === undefined
        ? ""
        : Array.isArray(v)
          ? v.map(String).join(", ")
          : typeof v === "object"
            ? JSON.stringify(v)
            : String(v);
    if (formatted) {
      lines.push(`${meta?.label ?? k}: ${formatted.slice(0, 400)}`);
    }
  }
  return lines.join("\n").slice(0, 3500);
}

export function buildSharePointClaimFields(
  claim: TaskClaimRecord,
  template: TaskTemplateRecord | null,
  member?: { oauth_provider?: string; email?: string } | null
): Record<string, unknown> {
  const claimSummary = summarizePayloadRedacted(
    template?.claim_form_fields ?? [],
    claim.claim_payload
  );
  const submissionSummary = summarizePayloadRedacted(
    template?.submission_fields ?? [],
    claim.submission_payload
  );

  const fields: Record<string, unknown> = {
    Title: claim.claim_id,
    ClaimId: claim.claim_id,
    TemplateSlug: claim.template_id,
    TemplateTitle: template?.title ?? claim.template_id,
    SwarmRole: template?.extra_metadata?.swarm_role ?? "",
    MemberId: claim.actor_id,
    OAuthProvider: member?.oauth_provider ?? "",
    ActorType: claim.actor_type,
    DisplayName: claim.actor_display_name,
    OrgName: claim.org_name ?? "",
    VerifiedEmail: member?.email ?? "",
    ClaimSummary: claimSummary,
    SubmissionSummary: submissionSummary,
    ReviewStatus: claim.status,
    ReviewerNotes: claim.reviewer_notes ?? "",
    LedgerEntryId: claim.ledger_entry_id ?? "",
    ClaimedAt: claim.claimed_at,
  };
  if (claim.submitted_at) {
    fields.SubmittedAt = claim.submitted_at;
  }
  return fields;
}

export function parseSharePointReviewDecision(item: SharePointRawListItem): {
  claimId: string;
  reviewStatus: "approved" | "revision_requested";
  reviewerNotes: string;
} | null {
  const f = item.fields ?? {};
  const claimId = asString(f.ClaimId ?? f.claim_id ?? f.Title);
  const status = asString(f.ReviewStatus ?? f.review_status).toLowerCase();
  if (!claimId) return null;
  if (status !== "approved" && status !== "revision_requested") return null;
  return {
    claimId,
    reviewStatus: status,
    reviewerNotes: asString(f.ReviewerNotes ?? f.reviewer_notes).slice(0, 800),
  };
}
