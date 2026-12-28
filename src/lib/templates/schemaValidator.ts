import {
  CLAIM_FIELD_PRESETS,
  SUBMISSION_FIELD_PRESETS,
} from "@/config/swarmMetadataSeedData";
import { sanitizePiiText } from "@/lib/security/piiSanitizer";
import type {
  ActorType,
  DynamicFieldDefinition,
  DynamicFieldType,
  IssueTagTone,
  IssueTrackSlug,
  ParticipationMode,
  SwarmMetadataCategory,
  SwarmMetadataRecord,
  TaskTemplateRecord,
  TemplateStatus,
} from "@/types/template";

const VALID_STATUSES: TemplateStatus[] = ["draft", "published", "paused", "archived"];
const VALID_MODES: ParticipationMode[] = ["microtask", "ngo", "forum", "group"];
const VALID_CADENCES = ["one_time", "weekly", "biweekly", "monthly", "async_ongoing"] as const;
const VALID_DIFFICULTIES = ["starter", "intermediate", "specialist"] as const;
const VALID_ACTORS: ActorType[] = ["individual_volunteer", "ngo_organization"];
const VALID_TONES: IssueTagTone[] = ["alert", "gold", "orange", "sky", "emerald"];
const VALID_META_CATEGORIES: SwarmMetadataCategory[] = [
  "swarm_role",
  "field_preset",
  "taxonomy",
];
const VALID_FIELD_TYPES: DynamicFieldType[] = [
  "text",
  "textarea",
  "select",
  "multiselect",
  "checkbox",
  "checklist",
  "number",
  "url",
  "date",
  "file",
];
const VALID_PII_POLICIES = ["strict_masked", "org_contact_only", "anonymous_allowed"] as const;
const VALID_REVIEW_MODES = ["peer_review", "working_group_lead", "auto_approve"] as const;

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SEMVER_RE = /^\d+\.\d+\.\d+$/;
const FIELD_KEY_RE = /^[a-z][a-z0-9_]*$/;

export function resolveClaimFieldPreset(preset?: string): DynamicFieldDefinition[] | null {
  if (!preset) return null;
  const found = CLAIM_FIELD_PRESETS[preset.trim()];
  return found ? structuredClone(found) : null;
}

export function resolveSubmissionFieldPreset(preset?: string): DynamicFieldDefinition[] | null {
  if (!preset) return null;
  const found = SUBMISSION_FIELD_PRESETS[preset.trim()];
  return found ? structuredClone(found) : null;
}

export interface ValidationOutcome<T = unknown> {
  ok: boolean;
  errors: string[];
  value?: T;
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function validateDynamicField(raw: unknown, path: string, errors: string[]): DynamicFieldDefinition | null {
  if (!isPlainObject(raw)) {
    errors.push(`${path} must be an object`);
    return null;
  }

  const key = typeof raw.key === "string" ? raw.key : "";
  const label = typeof raw.label === "string" ? raw.label.trim() : "";
  const type = raw.type as DynamicFieldType;

  if (!FIELD_KEY_RE.test(key)) {
    errors.push(`${path}.key must match ^[a-z][a-z0-9_]*$`);
  }
  if (!label) {
    errors.push(`${path}.label is required`);
  }
  if (!VALID_FIELD_TYPES.includes(type)) {
    errors.push(`${path}.type must be one of: ${VALID_FIELD_TYPES.join(", ")}`);
  }

  if (["select", "multiselect", "checklist"].includes(type)) {
    if (!Array.isArray(raw.options) || raw.options.length === 0) {
      errors.push(`${path}.options is required for type "${type}"`);
    } else {
      raw.options.forEach((opt, idx) => {
        if (!isPlainObject(opt) || typeof opt.value !== "string" || typeof opt.label !== "string") {
          errors.push(`${path}.options[${idx}] must have string value and label`);
        }
      });
    }
  }

  return {
    key,
    label,
    label_en: typeof raw.label_en === "string" ? raw.label_en : undefined,
    type,
    required: Boolean(raw.required),
    placeholder: typeof raw.placeholder === "string" ? raw.placeholder : undefined,
    placeholder_en: typeof raw.placeholder_en === "string" ? raw.placeholder_en : undefined,
    help_text: typeof raw.help_text === "string" ? raw.help_text : undefined,
    help_text_en: typeof raw.help_text_en === "string" ? raw.help_text_en : undefined,
    options: Array.isArray(raw.options)
      ? raw.options
          .filter((o): o is { value: string; label: string; label_en?: string } =>
            isPlainObject(o) && typeof o.value === "string" && typeof o.label === "string"
          )
          .map((o) => ({ value: o.value, label: o.label, label_en: typeof o.label_en === "string" ? o.label_en : undefined }))
      : undefined,
    validation: isPlainObject(raw.validation)
      ? {
          min_length: typeof raw.validation.min_length === "number" ? raw.validation.min_length : undefined,
          max_length: typeof raw.validation.max_length === "number" ? raw.validation.max_length : undefined,
          pattern: typeof raw.validation.pattern === "string" ? raw.validation.pattern : undefined,
          accepted_mime_types: Array.isArray(raw.validation.accepted_mime_types)
            ? raw.validation.accepted_mime_types.filter((m): m is string => typeof m === "string")
            : undefined,
          max_file_mb: typeof raw.validation.max_file_mb === "number" ? raw.validation.max_file_mb : undefined,
        }
      : undefined,
    pii_sensitive: Boolean(raw.pii_sensitive),
  };
}

/**
 * Validates extensible `swarm_metadata` records synced from SharePoint `Swarm_Metadata` or /admin.
 */
export function validateSwarmMetadataSchema(raw: unknown): ValidationOutcome<SwarmMetadataRecord> {
  const errors: string[] = [];
  if (!isPlainObject(raw)) {
    return { ok: false, errors: ["Metadata record must be a JSON object"] };
  }

  const category = String(raw.category ?? "swarm_role").trim() as SwarmMetadataCategory;
  if (!VALID_META_CATEGORIES.includes(category)) {
    errors.push(`category must be one of: ${VALID_META_CATEGORIES.join(", ")}`);
  }

  const code = typeof raw.code === "string" ? raw.code.trim().toLowerCase() : "";
  if (!SLUG_RE.test(code) || code.length > 48) {
    errors.push("code must be a lowercase slug (max 48 chars, e.g., scout, legal-shield)");
  }

  const labelZh = typeof raw.label_zh === "string" ? raw.label_zh.trim() : "";
  if (!labelZh || labelZh.length > 60) {
    errors.push("label_zh is required (max 60 chars)");
  }

  const labelEn = typeof raw.label_en === "string" ? raw.label_en.trim() : "";
  if (!labelEn || labelEn.length > 80) {
    errors.push("label_en is required (max 80 chars)");
  }

  const badgeTone = String(raw.badge_tone ?? "gold").trim() as IssueTagTone;
  const safeTone = VALID_TONES.includes(badgeTone) ? badgeTone : "gold";

  const iconKey =
    typeof raw.icon_key === "string" && raw.icon_key.trim()
      ? raw.icon_key.trim().toLowerCase().slice(0, 40)
      : "shield-check";

  const sortOrder =
    typeof raw.sort_order === "number" && Number.isFinite(raw.sort_order)
      ? Math.floor(raw.sort_order)
      : 100;

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    errors: [],
    value: {
      category,
      code,
      label_zh: labelZh,
      label_en: labelEn,
      description_zh: typeof raw.description_zh === "string" ? raw.description_zh.trim().slice(0, 300) : "",
      description_en: typeof raw.description_en === "string" ? raw.description_en.trim().slice(0, 300) : "",
      badge_tone: safeTone,
      icon_key: iconKey,
      sort_order: sortOrder,
      is_active: raw.is_active === undefined ? true : Boolean(raw.is_active),
      extra: isPlainObject(raw.extra) ? raw.extra : {},
    },
  };
}

/**
 * Workers-safe (zero eval / zero new Function) strict validator matching
 * `_handoff/wonderland_ngo_antigravity_handoff/schema/task_template.schema.json` (Draft 2020-12).
 * Supports extensible `issue_slug` and `extra_metadata.swarm_role` slugs plus `field_preset` expansion.
 */
export function validateTaskTemplateSchema(raw: unknown): ValidationOutcome<TaskTemplateRecord> {
  const errors: string[] = [];
  if (!isPlainObject(raw)) {
    return { ok: false, errors: ["Request body must be a JSON object"] };
  }

  const id = typeof raw.id === "string" ? raw.id.trim() : "";
  if (!SLUG_RE.test(id)) {
    errors.push("id must be a URL-safe lowercase slug (e.g., task-ai-audit)");
  }

  const schemaVersion = typeof raw.schema_version === "string" ? raw.schema_version : "1.0.0";
  if (!SEMVER_RE.test(schemaVersion)) {
    errors.push("schema_version must be semver (e.g., 1.0.0)");
  }

  const status = raw.status as TemplateStatus;
  if (!VALID_STATUSES.includes(status)) {
    errors.push(`status must be one of: ${VALID_STATUSES.join(", ")}`);
  }

  const issueSlug = (typeof raw.issue_slug === "string" ? raw.issue_slug.trim().toLowerCase() : "") as IssueTrackSlug;
  if (!SLUG_RE.test(issueSlug)) {
    errors.push("issue_slug must be a URL-safe lowercase slug (e.g., ai-fraud)");
  }

  const mode = raw.participation_mode as ParticipationMode;
  if (!VALID_MODES.includes(mode)) {
    errors.push(`participation_mode must be one of: ${VALID_MODES.join(", ")}`);
  }

  const title = typeof raw.title === "string" ? raw.title.trim() : "";
  if (title.length < 4 || title.length > 120) {
    errors.push("title must be 4–120 characters");
  }

  const summary = typeof raw.summary === "string" ? raw.summary.trim() : "";
  if (summary.length < 10 || summary.length > 300) {
    errors.push("summary must be 10–300 characters");
  }

  const coverImageUrl = typeof raw.cover_image_url === "string" ? raw.cover_image_url.trim() : "";
  if (!coverImageUrl) {
    errors.push("cover_image_url is required");
  }

  const effortRaw = isPlainObject(raw.effort) ? raw.effort : null;
  if (!effortRaw || typeof effortRaw.time_label !== "string" || !effortRaw.time_label.trim()) {
    errors.push("effort.time_label is required");
  }

  const incentiveRaw = isPlainObject(raw.incentive) ? raw.incentive : null;
  if (
    !incentiveRaw ||
    typeof incentiveRaw.reward_label !== "string" ||
    typeof incentiveRaw.wp_value !== "number" ||
    !Number.isInteger(incentiveRaw.wp_value) ||
    incentiveRaw.wp_value < 0
  ) {
    errors.push("incentive.reward_label (string) and incentive.wp_value (integer >= 0) are required");
  }

  const capacityRaw = isPlainObject(raw.capacity) ? raw.capacity : null;
  if (
    !capacityRaw ||
    typeof capacityRaw.slots_total !== "number" ||
    !Number.isInteger(capacityRaw.slots_total) ||
    capacityRaw.slots_total < 1 ||
    typeof capacityRaw.slots_claimed !== "number" ||
    !Number.isInteger(capacityRaw.slots_claimed) ||
    capacityRaw.slots_claimed < 0
  ) {
    errors.push("capacity.slots_total (>=1) and capacity.slots_claimed (>=0) are required integers");
  }

  const steps = Array.isArray(raw.steps)
    ? raw.steps.filter((s): s is string => typeof s === "string" && s.trim().length >= 4)
    : [];
  if (steps.length < 1 || steps.length > 8) {
    errors.push("steps must contain 1–8 strings (min length 4 each)");
  }

  const extraMetaRaw = isPlainObject(raw.extra_metadata) ? { ...raw.extra_metadata } : {};
  const fieldPreset =
    typeof extraMetaRaw.field_preset === "string" ? extraMetaRaw.field_preset.trim() : undefined;

  if (extraMetaRaw.swarm_role !== undefined && extraMetaRaw.swarm_role !== null && extraMetaRaw.swarm_role !== "") {
    const roleSlug = String(extraMetaRaw.swarm_role).trim().toLowerCase();
    if (!SLUG_RE.test(roleSlug)) {
      errors.push("extra_metadata.swarm_role must be a lowercase slug (e.g., scout, legal-shield)");
    } else {
      extraMetaRaw.swarm_role = roleSlug;
    }
  }

  let claimFields: DynamicFieldDefinition[] = [];
  if (Array.isArray(raw.claim_form_fields) && raw.claim_form_fields.length > 0) {
    raw.claim_form_fields.forEach((f, i) => {
      const parsed = validateDynamicField(f, `claim_form_fields[${i}]`, errors);
      if (parsed) claimFields.push(parsed);
    });
  } else {
    const presetFields = resolveClaimFieldPreset(fieldPreset);
    if (presetFields) {
      claimFields = presetFields;
    } else if (!Array.isArray(raw.claim_form_fields)) {
      errors.push("claim_form_fields must be an array or extra_metadata.field_preset must match a known preset");
    }
  }

  let submissionFields: DynamicFieldDefinition[] = [];
  if (Array.isArray(raw.submission_fields) && raw.submission_fields.length > 0) {
    raw.submission_fields.forEach((f, i) => {
      const parsed = validateDynamicField(f, `submission_fields[${i}]`, errors);
      if (parsed) submissionFields.push(parsed);
    });
  } else {
    const presetSub = resolveSubmissionFieldPreset(fieldPreset);
    if (presetSub) {
      submissionFields = presetSub;
    }
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  const cadence = VALID_CADENCES.includes(effortRaw!.cadence as (typeof VALID_CADENCES)[number])
    ? (effortRaw!.cadence as (typeof VALID_CADENCES)[number])
    : "one_time";
  const difficulty = VALID_DIFFICULTIES.includes(
    effortRaw!.difficulty as (typeof VALID_DIFFICULTIES)[number]
  )
    ? (effortRaw!.difficulty as (typeof VALID_DIFFICULTIES)[number])
    : "starter";

  const eligibility: ActorType[] = Array.isArray(capacityRaw!.actor_eligibility)
    ? capacityRaw!.actor_eligibility.filter((a): a is ActorType =>
        VALID_ACTORS.includes(a as ActorType)
      )
    : ["individual_volunteer", "ngo_organization"];

  const govRaw = isPlainObject(raw.governance) ? raw.governance : {};

  const record: TaskTemplateRecord = {
    id,
    schema_version: schemaVersion,
    status,
    issue_slug: issueSlug,
    participation_mode: mode,
    title,
    summary,
    cover_image_url: coverImageUrl,
    effort: {
      time_label: String(effortRaw!.time_label).trim(),
      estimated_minutes:
        typeof effortRaw!.estimated_minutes === "number" ? effortRaw!.estimated_minutes : null,
      cadence,
      difficulty,
    },
    incentive: {
      reward_label: String(incentiveRaw!.reward_label).trim(),
      wp_value: Number(incentiveRaw!.wp_value),
      reputation_points:
        typeof incentiveRaw!.reputation_points === "number"
          ? Math.max(0, Math.floor(incentiveRaw!.reputation_points))
          : 10,
      is_free_ngo_support: Boolean(incentiveRaw!.is_free_ngo_support),
    },
    capacity: {
      slots_total: Number(capacityRaw!.slots_total),
      slots_claimed: Number(capacityRaw!.slots_claimed),
      allow_multiple_claims_per_actor: Boolean(capacityRaw!.allow_multiple_claims_per_actor),
      actor_eligibility: eligibility.length > 0 ? eligibility : ["individual_volunteer", "ngo_organization"],
    },
    skills_required: Array.isArray(raw.skills_required)
      ? raw.skills_required.filter((s): s is string => typeof s === "string").slice(0, 6)
      : [],
    steps,
    governance: {
      license: typeof govRaw.license === "string" ? govRaw.license : "CC BY-SA 4.0",
      pii_policy: VALID_PII_POLICIES.includes(
        govRaw.pii_policy as (typeof VALID_PII_POLICIES)[number]
      )
        ? (govRaw.pii_policy as (typeof VALID_PII_POLICIES)[number])
        : "strict_masked",
      review_mode: VALID_REVIEW_MODES.includes(
        govRaw.review_mode as (typeof VALID_REVIEW_MODES)[number]
      )
        ? (govRaw.review_mode as (typeof VALID_REVIEW_MODES)[number])
        : "working_group_lead",
    },
    claim_form_fields: claimFields,
    submission_fields: submissionFields,
    extra_metadata: extraMetaRaw,
    sort_order: typeof raw.sort_order === "number" ? Math.floor(raw.sort_order) : 100,
  };

  return { ok: true, errors: [], value: record };
}

export interface DynamicPayloadResult {
  ok: boolean;
  errors: string[];
  sanitizedPayload: Record<string, unknown>;
  piiRedactedCount: number;
}

/**
 * Validates and PII-sanitizes a submitted `claim_payload` or `submission_payload`
 * against a template's dynamic field definitions.
 */
export function validateDynamicPayload(
  fields: DynamicFieldDefinition[],
  rawPayload: unknown,
  locale: "zh-TW" | "en" = "zh-TW"
): DynamicPayloadResult {
  const errors: string[] = [];
  const sanitizedPayload: Record<string, unknown> = {};
  let piiRedactedCount = 0;

  if (!isPlainObject(rawPayload)) {
    return {
      ok: false,
      errors: [locale === "en" ? "Payload must be a JSON object" : "提交格式必須為 JSON 物件"],
      sanitizedPayload: {},
      piiRedactedCount: 0,
    };
  }

  for (const field of fields) {
    const fieldLabel = locale === "en" && field.label_en ? field.label_en : field.label;
    const val = rawPayload[field.key];
    const isEmpty =
      val === undefined ||
      val === null ||
      (typeof val === "string" && val.trim() === "") ||
      (Array.isArray(val) && val.length === 0);

    if (field.required) {
      if (field.type === "checkbox") {
        if (val !== true) {
          errors.push(
            locale === "en"
              ? `Field "${fieldLabel}" must be checked`
              : `請勾選必填項目「${fieldLabel}」`
          );
          continue;
        }
      } else if (isEmpty) {
        errors.push(
          locale === "en"
            ? `Field "${fieldLabel}" is required`
            : `請填寫必填欄位「${fieldLabel}」`
        );
        continue;
      }
    }

    if (isEmpty && field.type !== "checkbox") {
      continue;
    }

    switch (field.type) {
      case "text":
      case "textarea": {
        if (typeof val !== "string") {
          errors.push(`Field "${field.key}" must be a string`);
          break;
        }
        const trimmed = val.trim();
        if (field.validation?.min_length && trimmed.length < field.validation.min_length) {
          errors.push(
            locale === "en"
              ? `Field "${fieldLabel}" requires at least ${field.validation.min_length} characters`
              : `欄位「${fieldLabel}」至少需填寫 ${field.validation.min_length} 字`
          );
        }
        if (field.validation?.max_length && trimmed.length > field.validation.max_length) {
          errors.push(
            locale === "en"
              ? `Field "${fieldLabel}" exceeds max length of ${field.validation.max_length}`
              : `欄位「${fieldLabel}」超過上限 ${field.validation.max_length} 字`
          );
        }
        if (field.pii_sensitive) {
          // Retain privately for coordinator notification; excluded from public responses
          sanitizedPayload[field.key] = trimmed;
        } else {
          const pii = sanitizePiiText(trimmed, locale);
          piiRedactedCount += pii.totalMatches;
          sanitizedPayload[field.key] = pii.sanitizedText;
        }
        break;
      }

      case "checkbox": {
        sanitizedPayload[field.key] = Boolean(val);
        break;
      }

      case "select": {
        const str = String(val);
        const allowed = field.options?.map((o) => o.value) ?? [];
        if (allowed.length > 0 && !allowed.includes(str)) {
          errors.push(`Field "${field.key}" has invalid option "${str}"`);
        } else {
          sanitizedPayload[field.key] = str;
        }
        break;
      }

      case "multiselect":
      case "checklist": {
        if (!Array.isArray(val)) {
          errors.push(`Field "${field.key}" must be an array`);
          break;
        }
        const allowed = new Set(field.options?.map((o) => o.value) ?? []);
        const cleaned = val.filter((v): v is string => typeof v === "string" && (allowed.size === 0 || allowed.has(v)));
        if (field.required && cleaned.length === 0) {
          errors.push(
            locale === "en"
              ? `Field "${fieldLabel}" requires at least one valid selection`
              : `欄位「${fieldLabel}」請至少選擇一項`
          );
        } else {
          sanitizedPayload[field.key] = cleaned;
        }
        break;
      }

      case "number": {
        const num = typeof val === "number" ? val : Number(val);
        if (Number.isNaN(num)) {
          errors.push(`Field "${field.key}" must be a valid number`);
        } else {
          sanitizedPayload[field.key] = num;
        }
        break;
      }

      case "url": {
        const str = String(val).trim();
        try {
          const u = new URL(str);
          if (!["http:", "https:"].includes(u.protocol)) {
            errors.push(`Field "${field.key}" must use http or https URL`);
          } else {
            sanitizedPayload[field.key] = str;
          }
        } catch {
          errors.push(
            locale === "en"
              ? `Field "${fieldLabel}" must be a valid URL`
              : `欄位「${fieldLabel}」必須為有效的網址`
          );
        }
        break;
      }

      case "date": {
        const str = String(val).trim();
        if (!/^\d{4}-\d{2}-\d{2}$/.test(str)) {
          errors.push(`Field "${field.key}" must be YYYY-MM-DD`);
        } else {
          sanitizedPayload[field.key] = str;
        }
        break;
      }

      case "file": {
        // Accepts file metadata descriptor { name, size_bytes, mime_type, url? } or filename string
        if (typeof val === "string") {
          sanitizedPayload[field.key] = val.trim().slice(0, 200);
        } else if (isPlainObject(val) && typeof val.name === "string") {
          const maxMb = field.validation?.max_file_mb ?? 20;
          const sizeBytes = typeof val.size_bytes === "number" ? val.size_bytes : 0;
          if (sizeBytes > maxMb * 1024 * 1024) {
            errors.push(
              locale === "en"
                ? `Field "${fieldLabel}" exceeds ${maxMb}MB limit`
                : `欄位「${fieldLabel}」超過 ${maxMb}MB 檔案上限`
            );
          } else {
            sanitizedPayload[field.key] = {
              name: val.name.slice(0, 180),
              size_bytes: sizeBytes,
              mime_type: typeof val.mime_type === "string" ? val.mime_type : "application/octet-stream",
            };
          }
        } else {
          errors.push(
            locale === "en"
              ? `Field "${fieldLabel}" must provide a valid file reference`
              : `欄位「${fieldLabel}」請提供有效的檔案`
          );
        }
        break;
      }
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    sanitizedPayload,
    piiRedactedCount,
  };
}
