import { cookies, headers } from "next/headers";
import {
  DEFAULT_GOVERNANCE_CONFIG,
  SEED_FORM_DEFINITIONS,
  SEED_ISSUE_PROPOSALS,
} from "@/config/governanceSeedData";
import {
  MEMBER_COOKIE_NAME,
  getSessionSecret,
  sha256Base64Url,
  verifyMemberSessionToken,
} from "@/lib/auth/sessionToken";
import { getCloudflareEnv, type D1DatabaseLike } from "@/lib/db/cfEnv";
import {
  sendIntakeNotifications,
  sendIntakeReviewEmail,
  type EmailDispatchOutcome,
  type IntakeNotificationReport,
} from "@/lib/notifications/intakeEmail";
import { sanitizePiiText } from "@/lib/security/piiSanitizer";
import type {
  GovernanceConfigMap,
  IntakeFormDefinition,
  IntakeFormKey,
  IssueProposalRecord,
  MemberProfile,
  OAuthProvider,
} from "@/types/governance";

export { MEMBER_COOKIE_NAME };

interface MemoryGovernanceStore {
  config: GovernanceConfigMap;
  forms: Map<IntakeFormKey, IntakeFormDefinition>;
  members: Map<string, MemberProfile>;
  proposals: Map<string, IssueProposalRecord>;
  endorsements: Set<string>; // `${proposalId}:${memberId}`
  submissions: Map<string, Record<string, unknown>>;
  seq: number;
}

const gGov = globalThis as unknown as { __wonderlandGovernanceStore?: MemoryGovernanceStore };

function getMemoryGovStore(): MemoryGovernanceStore {
  if (!gGov.__wonderlandGovernanceStore) {
    const forms = new Map<IntakeFormKey, IntakeFormDefinition>();
    for (const f of SEED_FORM_DEFINITIONS) forms.set(f.form_key, structuredClone(f));
    const proposals = new Map<string, IssueProposalRecord>();
    for (const p of SEED_ISSUE_PROPOSALS) proposals.set(p.proposal_id, structuredClone(p));
    const members = new Map<string, MemberProfile>();
    members.set("mem-haven-seed", {
      member_id: "mem-haven-seed",
      oauth_provider: "google",
      email: "editorial@wonderland.ngo",
      actor_type: "ngo_organization",
      display_name: "水月道場編輯組",
      org_name: "Haven of Hope",
      is_verified_ngo: true,
      skills: ["AI Security", "Community Education"],
      effective_credit: 680,
      interests: ["ai-fraud", "digital-privacy"],
    });
    gGov.__wonderlandGovernanceStore = {
      config: { ...DEFAULT_GOVERNANCE_CONFIG },
      forms,
      members,
      proposals,
      endorsements: new Set<string>(),
      submissions: new Map<string, Record<string, unknown>>(),
      seq: 42,
    };
  }
  return gGov.__wonderlandGovernanceStore;
}

async function seedGovernanceD1IfEmpty(db: D1DatabaseLike): Promise<boolean> {
  try {
    const row = await db
      .prepare("SELECT COUNT(*) AS cnt FROM governance_config")
      .first<{ cnt: number }>();
    if ((row?.cnt ?? 0) === 0) {
      const entries: [string, string, string, string][] = [
        ["credit_formula_mode", "phase1_d1_stub", "string", "點數公式模式（預留 wonderland.expert 雙軌整合）"],
        ["new_member_initial_credit", "0", "integer", "新註冊 OAuth 會員初始治理點數（預設 0，完成任務審核後累積）"],
        ["ngo_initial_credit", "300", "integer", "NGO 團體通過審核後之初始基準貢獻點數"],
        ["min_credit_to_endorse", "50", "integer", "於論壇連署新議題提案所需最低 Credit 門檻"],
        ["min_credit_to_propose", "200", "integer", "發起新議題提案所需最低 Credit 門檻"],
        ["promotion_weight_threshold", "1500", "integer", "新議題連署累積支持權重達標門檻"],
        ["forum_upvote_credit_delta", "5", "integer", "論壇建設性發言獲社群認同時增加之 Credit"],
      ];
      for (const [k, v, t, d] of entries) {
        await db
          .prepare(
            "INSERT OR IGNORE INTO governance_config (config_key, config_value, value_type, description) VALUES (?, ?, ?, ?)"
          )
          .bind(k, v, t, d)
          .run();
      }
    }

    const formCount = await db
      .prepare("SELECT COUNT(*) AS cnt FROM form_definitions")
      .first<{ cnt: number }>();
    if ((formCount?.cnt ?? 0) === 0) {
      for (const f of SEED_FORM_DEFINITIONS) {
        await db
          .prepare(
            `INSERT OR IGNORE INTO form_definitions (
              form_key, schema_version, title_zh, title_en, description_zh, description_en,
              requires_oauth, min_credit_config, fields_json, is_active
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`
          )
          .bind(
            f.form_key,
            f.schema_version,
            f.title_zh,
            f.title_en,
            f.description_zh,
            f.description_en,
            f.requires_oauth ? 1 : 0,
            f.min_credit_config,
            JSON.stringify(f.fields)
          )
          .run();
      }
    }

    await db
      .prepare(
        `INSERT OR IGNORE INTO members (
          member_id, oauth_provider, oauth_subject, email, actor_type, display_name, org_name, is_verified_ngo, skills_json, effective_credit
        ) VALUES ('mem-haven-seed', 'google', 'seed-haven', 'editorial@wonderland.ngo', 'ngo_organization', '水月道場編輯組', 'Haven of Hope', 1, '["AI Security"]', 680)`
      )
      .run();

    const propCount = await db
      .prepare("SELECT COUNT(*) AS cnt FROM issue_proposals")
      .first<{ cnt: number }>();
    if ((propCount?.cnt ?? 0) === 0) {
      for (const p of SEED_ISSUE_PROPOSALS) {
        await db
          .prepare(
            `INSERT OR IGNORE INTO issue_proposals (
              proposal_id, submission_id, proposer_member_id, proposed_slug,
              title_zh, title_en, pain_point_summary, initial_action_plan,
              forum_thread_id, status, weighted_credit_sum, target_weight_threshold
            ) VALUES (?, NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(
            p.proposal_id,
            p.proposer_member_id,
            p.proposed_slug,
            p.title_zh,
            p.title_en ?? null,
            p.pain_point_summary,
            p.initial_action_plan,
            p.forum_thread_id ?? null,
            p.status,
            p.weighted_credit_sum,
            p.target_weight_threshold
          )
          .run();
      }
    }
    return true;
  } catch {
    return false;
  }
}

export async function getGovernanceConfig(): Promise<GovernanceConfigMap> {
  const env = await getCloudflareEnv();
  if (env.DB) {
    const ready = await seedGovernanceD1IfEmpty(env.DB);
    if (ready) {
      try {
        const res = await env.DB.prepare(
          "SELECT config_key, config_value, value_type FROM governance_config"
        ).all<{ config_key: string; config_value: string; value_type: string }>();
        const out: GovernanceConfigMap = { ...DEFAULT_GOVERNANCE_CONFIG };
        for (const r of res.results ?? []) {
          if (r.value_type === "integer") out[r.config_key] = parseInt(r.config_value, 10);
          else if (r.value_type === "number") out[r.config_key] = Number(r.config_value);
          else if (r.value_type === "boolean") out[r.config_key] = r.config_value === "true";
          else out[r.config_key] = r.config_value;
        }
        return out;
      } catch {
        // fallback below
      }
    }
  }
  return { ...getMemoryGovStore().config };
}

/**
 * Unified Credit interface decoupled from unfinished wonderland.expert dual-track formula.
 */
export async function getEffectiveCredit(memberId: string): Promise<number> {
  const env = await getCloudflareEnv();
  if (env.DB) {
    const ready = await seedGovernanceD1IfEmpty(env.DB);
    if (ready) {
      try {
        const row = await env.DB.prepare(
          "SELECT effective_credit FROM members WHERE member_id = ?"
        )
          .bind(memberId)
          .first<{ effective_credit: number }>();
        if (row) return Number(row.effective_credit ?? 0);
      } catch {
        // fallback
      }
    }
  }
  return getMemoryGovStore().members.get(memberId)?.effective_credit ?? 0;
}

export async function getMemberById(memberId: string): Promise<MemberProfile | null> {
  const env = await getCloudflareEnv();
  if (env.DB) {
    const ready = await seedGovernanceD1IfEmpty(env.DB);
    if (ready) {
      try {
        const row = await env.DB.prepare("SELECT * FROM members WHERE member_id = ?")
          .bind(memberId)
          .first<Record<string, unknown>>();
        if (!row) return null;
        const intRows = await env.DB.prepare(
          "SELECT issue_slug FROM member_issue_interests WHERE member_id = ?"
        )
          .bind(memberId)
          .all<{ issue_slug: string }>();
        return {
          member_id: String(row.member_id),
          oauth_provider: String(row.oauth_provider) as OAuthProvider,
          email: String(row.email),
          actor_type: String(row.actor_type) as MemberProfile["actor_type"],
          display_name: String(row.display_name),
          org_name: row.org_name ? String(row.org_name) : null,
          is_verified_ngo: Number(row.is_verified_ngo ?? 0) === 1,
          skills: JSON.parse(String(row.skills_json ?? "[]")) as string[],
          effective_credit: Number(row.effective_credit ?? 0),
          interests: (intRows.results ?? []).map((i) => i.issue_slug),
        };
      } catch {
        // fallback
      }
    }
  }
  return getMemoryGovStore().members.get(memberId) ?? null;
}

export async function getCurrentSessionMember(): Promise<MemberProfile | null> {
  try {
    const store = await cookies();
    const rawToken = store.get(MEMBER_COOKIE_NAME)?.value;
    if (!rawToken) return null;

    let isLocal = false;
    try {
      const hdrs = await headers();
      const host = (hdrs.get("x-forwarded-host") || hdrs.get("host") || "").toLowerCase();
      isLocal = host.startsWith("localhost") || host.startsWith("127.0.0.1");
    } catch {
      isLocal = false;
    }

    const secret = await getSessionSecret({ allowEphemeralDev: isLocal });
    if (!secret) return null;

    const claims = await verifyMemberSessionToken(rawToken, secret);
    if (!claims) return null;

    return await getMemberById(claims.sub);
  } catch {
    return null;
  }
}

export async function upsertOAuthMember(input: {
  provider: OAuthProvider;
  subject?: string;
  email: string;
  displayName?: string;
  actorType?: "individual_volunteer" | "ngo_organization";
  orgName?: string;
}): Promise<MemberProfile> {
  const email = input.email.trim().toLowerCase();
  const providerSubject = (input.subject?.trim() || `${input.provider}:${email}`).slice(0, 180);
  const displayName =
    (input.displayName?.trim() || email.split("@")[0] || "Civic Member").slice(0, 60);
  const actorType =
    input.actorType === "ngo_organization" ? "ngo_organization" : "individual_volunteer";
  const hash = (await sha256Base64Url(`${input.provider}:${providerSubject}`)).slice(0, 16);
  const memberId = `mem-${input.provider}-${hash}`;
  const cleanOrgName = input.orgName?.trim().slice(0, 80) || null;
  const nowIso = new Date().toISOString();

  const govConfig = await getGovernanceConfig();
  const initialCredit = Math.max(0, Math.floor(Number(govConfig.new_member_initial_credit ?? 0)));

  const env = await getCloudflareEnv();
  if (env.DB) {
    const ready = await seedGovernanceD1IfEmpty(env.DB);
    if (ready) {
      try {
        const existing = await env.DB.prepare(
          "SELECT member_id FROM members WHERE oauth_provider = ? AND oauth_subject = ?"
        )
          .bind(input.provider, providerSubject)
          .first<{ member_id: string }>();

        const targetId = existing?.member_id ?? memberId;
        if (!existing) {
          await env.DB.prepare(
            `INSERT INTO members (
              member_id, oauth_provider, oauth_subject, email, actor_type,
              display_name, org_name, is_verified_ngo, skills_json, effective_credit
            ) VALUES (?, ?, ?, ?, ?, ?, ?, 0, '[]', ?)`
          )
            .bind(
              targetId,
              input.provider,
              providerSubject,
              email,
              actorType,
              displayName,
              cleanOrgName,
              initialCredit
            )
            .run();
          await env.DB.prepare(
            "INSERT OR IGNORE INTO member_issue_interests (member_id, issue_slug) VALUES (?, 'ai-fraud')"
          )
            .bind(targetId)
            .run();
        } else {
          // Keep existing actor_type, is_verified_ngo, effective_credit, and interests intact.
          await env.DB.prepare(
            "UPDATE members SET email = ?, updated_at = ? WHERE member_id = ?"
          )
            .bind(email, nowIso, targetId)
            .run();
        }
        const loaded = await getMemberById(targetId);
        if (loaded) return loaded;
      } catch {
        // fallback
      }
    }
  }

  const store = getMemoryGovStore();
  let mem = store.members.get(memberId);
  if (!mem) {
    mem = {
      member_id: memberId,
      oauth_provider: input.provider,
      email,
      actor_type: actorType,
      display_name: displayName,
      org_name: cleanOrgName,
      is_verified_ngo: false,
      skills: [],
      effective_credit: initialCredit,
      interests: ["ai-fraud"],
    };
    store.members.set(memberId, mem);
  } else {
    mem.email = email;
  }
  return structuredClone(mem);
}

const DEFAULT_ALLOWED_ISSUES = [
  "ai-fraud",
  "digital-privacy",
  "senior-shield",
  "fact-check",
  "global-civic-tech",
];

export async function updateMemberInterests(
  memberId: string,
  issueSlugs: string[]
): Promise<MemberProfile | null> {
  const env = await getCloudflareEnv();
  let allowed = new Set<string>(DEFAULT_ALLOWED_ISSUES);

  if (env.DB) {
    try {
      const trackRows = await env.DB.prepare(
        "SELECT slug FROM issue_tracks WHERE is_active = 1"
      ).all<{ slug: string }>();
      const dbSlugs = (trackRows.results ?? []).map((r) => String(r.slug).trim()).filter(Boolean);
      if (dbSlugs.length > 0) {
        allowed = new Set(dbSlugs);
      }
    } catch {
      // keep default allowed list
    }
  }

  const clean = Array.from(new Set(issueSlugs.filter((s) => allowed.has(s))));

  if (env.DB) {
    const ready = await seedGovernanceD1IfEmpty(env.DB);
    if (ready) {
      try {
        await env.DB.prepare("DELETE FROM member_issue_interests WHERE member_id = ?")
          .bind(memberId)
          .run();
        for (const slug of clean) {
          await env.DB.prepare(
            "INSERT OR IGNORE INTO member_issue_interests (member_id, issue_slug) VALUES (?, ?)"
          )
            .bind(memberId, slug)
            .run();
        }
        return await getMemberById(memberId);
      } catch {
        // fallback
      }
    }
  }

  const mem = getMemoryGovStore().members.get(memberId);
  if (!mem) return null;
  mem.interests = clean;
  return structuredClone(mem);
}

export async function getFormDefinition(
  formKey: IntakeFormKey
): Promise<IntakeFormDefinition | null> {
  const env = await getCloudflareEnv();
  if (env.DB) {
    const ready = await seedGovernanceD1IfEmpty(env.DB);
    if (ready) {
      try {
        const row = await env.DB.prepare(
          "SELECT * FROM form_definitions WHERE form_key = ? AND is_active = 1"
        )
          .bind(formKey)
          .first<Record<string, unknown>>();
        if (row) {
          return {
            form_key: String(row.form_key) as IntakeFormKey,
            schema_version: String(row.schema_version ?? "1.0.0"),
            title_zh: String(row.title_zh),
            title_en: String(row.title_en),
            description_zh: String(row.description_zh),
            description_en: String(row.description_en),
            requires_oauth: Number(row.requires_oauth ?? 1) === 1,
            min_credit_config: row.min_credit_config ? String(row.min_credit_config) : null,
            fields: JSON.parse(String(row.fields_json ?? "[]")),
          };
        }
      } catch {
        // fallback
      }
    }
  }
  return getMemoryGovStore().forms.get(formKey) ?? null;
}

export async function submitIntakeForm(input: {
  formKey: IntakeFormKey;
  member: MemberProfile | null;
  payload: Record<string, unknown>;
  locale: "zh-TW" | "en";
}): Promise<{
  ok: boolean;
  statusCode: number;
  error?: string;
  trackingCode?: string;
  submissionId?: string;
  proposal?: IssueProposalRecord;
  notifications?: IntakeNotificationReport;
}> {
  const form = await getFormDefinition(input.formKey);
  if (!form) {
    return { ok: false, statusCode: 404, error: "Form definition not found" };
  }
  if (form.requires_oauth && !input.member) {
    return {
      ok: false,
      statusCode: 401,
      error:
        input.locale === "en"
          ? "Please sign in with Google or Microsoft OAuth before submitting."
          : "請先透過 Google 或 Microsoft OAuth 登入會員帳號再送出申請。",
    };
  }

  const config = await getGovernanceConfig();
  if (form.min_credit_config && input.member) {
    const threshold = Number(config[form.min_credit_config] ?? 0);
    const credit = await getEffectiveCredit(input.member.member_id);
    if (credit < threshold) {
      return {
        ok: false,
        statusCode: 403,
        error:
          input.locale === "en"
            ? `Minimum ${threshold} Credit required to submit (yours: ${credit}).`
            : `需達 ${threshold} 貢獻點數（Credit）方可發起提案（您目前為 ${credit}）。`,
      };
    }
  }

  const sanitized: Record<string, unknown> = {};
  for (const field of form.fields) {
    const rawVal = input.payload[field.key];
    const label = input.locale === "en" ? field.label_en : field.label_zh;
    const isEmpty =
      rawVal === undefined ||
      rawVal === null ||
      (typeof rawVal === "string" && rawVal.trim() === "") ||
      (Array.isArray(rawVal) && rawVal.length === 0);

    if (field.required) {
      if (field.type === "checkbox" && rawVal !== true) {
        return {
          ok: false,
          statusCode: 400,
          error:
            input.locale === "en"
              ? `Please check "${label}"`
              : `請勾選「${label}」`,
        };
      }
      if (field.type !== "checkbox" && isEmpty) {
        return {
          ok: false,
          statusCode: 400,
          error:
            input.locale === "en"
              ? `Please complete "${label}"`
              : `請填寫必填欄位「${label}」`,
        };
      }
    }

    if ((field.type === "text" || field.type === "textarea") && typeof rawVal === "string") {
      sanitized[field.key] = field.pii_sensitive
        ? rawVal.trim()
        : sanitizePiiText(rawVal.trim(), input.locale).sanitizedText;
    } else if (rawVal !== undefined) {
      sanitized[field.key] = rawVal;
    }
  }

  const submissionId = `sub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const randNum = String(Math.floor(1000 + Math.random() * 9000));
  const trackingCode = `WL-2026-${randNum}`;
  const env = await getCloudflareEnv();

  let createdProposal: IssueProposalRecord | undefined;

  const approvalStatus: "pending" | "in_forum_review" =
    form.form_key === "issue_proposal" ? "in_forum_review" : "pending";

  if (env.DB) {
    const ready = await seedGovernanceD1IfEmpty(env.DB);
    if (ready) {
      try {
        await env.DB.prepare(
          `INSERT INTO intake_submissions (
            submission_id, tracking_code, form_key, form_schema_version,
            member_id, payload_json, approval_status
          ) VALUES (?, ?, ?, ?, ?, ?, ?)`
        )
          .bind(
            submissionId,
            trackingCode,
            form.form_key,
            form.schema_version,
            input.member?.member_id ?? null,
            JSON.stringify(sanitized),
            approvalStatus
          )
          .run();

        if (form.form_key === "individual_join" && input.member && Array.isArray(sanitized.focus_issues)) {
          await updateMemberInterests(
            input.member.member_id,
            sanitized.focus_issues.map(String)
          );
        }

        if (form.form_key === "issue_proposal" && input.member) {
          const proposalId = `prop-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
          const titleZh = String(sanitized.title_zh ?? "新社會議題提案");
          const slug = `prop-${Date.now().toString(36)}`;
          const targetWeight = Number(config.promotion_weight_threshold ?? 1500);
          const initialWeight = await getEffectiveCredit(input.member.member_id);
          await env.DB.prepare(
            `INSERT INTO issue_proposals (
              proposal_id, submission_id, proposer_member_id, proposed_slug,
              title_zh, pain_point_summary, initial_action_plan,
              status, weighted_credit_sum, target_weight_threshold
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          )
            .bind(
              proposalId,
              submissionId,
              input.member.member_id,
              slug,
              titleZh,
              String(sanitized.pain_point_summary ?? ""),
              String(sanitized.initial_action_plan ?? ""),
              initialWeight >= targetWeight ? "ready_for_review" : "deliberating",
              initialWeight,
              targetWeight
            )
            .run();

          createdProposal = {
            proposal_id: proposalId,
            submission_id: submissionId,
            proposer_member_id: input.member.member_id,
            proposer_name: input.member.display_name,
            proposed_slug: slug,
            title_zh: titleZh,
            pain_point_summary: String(sanitized.pain_point_summary ?? ""),
            initial_action_plan: String(sanitized.initial_action_plan ?? ""),
            status: initialWeight >= targetWeight ? "ready_for_review" : "deliberating",
            weighted_credit_sum: initialWeight,
            target_weight_threshold: targetWeight,
            created_at: new Date().toISOString(),
          };
        }

        const notifications = await sendIntakeNotifications({
          form,
          trackingCode,
          submissionId,
          member: input.member,
          sanitizedPayload: sanitized,
          approvalStatus,
          locale: input.locale,
        });

        return {
          ok: true,
          statusCode: 201,
          trackingCode,
          submissionId,
          proposal: createdProposal,
          notifications,
        };
      } catch {
        // fallback below
      }
    }
  }

  const store = getMemoryGovStore();
  store.submissions.set(submissionId, {
    submissionId,
    trackingCode,
    formKey: form.form_key,
    memberId: input.member?.member_id ?? null,
    memberEmail: input.member?.email ?? null,
    memberName: input.member?.display_name ?? null,
    approvalStatus,
    reviewerNotes: null,
    payload: sanitized,
    createdAt: new Date().toISOString(),
  });

  if (form.form_key === "individual_join" && input.member && Array.isArray(sanitized.focus_issues)) {
    await updateMemberInterests(input.member.member_id, sanitized.focus_issues.map(String));
  }

  if (form.form_key === "issue_proposal" && input.member) {
    const proposalId = `prop-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const targetWeight = Number(config.promotion_weight_threshold ?? 1500);
    const initialWeight = input.member.effective_credit;
    createdProposal = {
      proposal_id: proposalId,
      submission_id: submissionId,
      proposer_member_id: input.member.member_id,
      proposer_name: input.member.display_name,
      proposed_slug: `prop-${Date.now().toString(36)}`,
      title_zh: String(sanitized.title_zh ?? "新議題提案"),
      pain_point_summary: String(sanitized.pain_point_summary ?? ""),
      initial_action_plan: String(sanitized.initial_action_plan ?? ""),
      status: initialWeight >= targetWeight ? "ready_for_review" : "deliberating",
      weighted_credit_sum: initialWeight,
      target_weight_threshold: targetWeight,
      created_at: new Date().toISOString(),
    };
    store.proposals.set(proposalId, createdProposal);
  }

  const notifications = await sendIntakeNotifications({
    form,
    trackingCode,
    submissionId,
    member: input.member,
    sanitizedPayload: sanitized,
    approvalStatus,
    locale: input.locale,
  });

  return {
    ok: true,
    statusCode: 201,
    trackingCode,
    submissionId,
    proposal: createdProposal,
    notifications,
  };
}

export async function listIssueProposals(viewerMemberId?: string | null): Promise<{
  config: GovernanceConfigMap;
  proposals: IssueProposalRecord[];
}> {
  const config = await getGovernanceConfig();
  const env = await getCloudflareEnv();

  if (env.DB) {
    const ready = await seedGovernanceD1IfEmpty(env.DB);
    if (ready) {
      try {
        const res = await env.DB.prepare(
          `SELECT p.*, m.display_name AS proposer_name
           FROM issue_proposals p
           LEFT JOIN members m ON m.member_id = p.proposer_member_id
           ORDER BY p.weighted_credit_sum DESC, p.created_at DESC`
        ).all<Record<string, unknown>>();

        const endorsedSet = new Set<string>();
        if (viewerMemberId) {
          const endRes = await env.DB.prepare(
            "SELECT proposal_id FROM proposal_endorsements WHERE member_id = ?"
          )
            .bind(viewerMemberId)
            .all<{ proposal_id: string }>();
          for (const e of endRes.results ?? []) endorsedSet.add(e.proposal_id);
        }

        const proposals: IssueProposalRecord[] = (res.results ?? []).map((r) => ({
          proposal_id: String(r.proposal_id),
          submission_id: r.submission_id ? String(r.submission_id) : null,
          proposer_member_id: String(r.proposer_member_id),
          proposer_name: r.proposer_name ? String(r.proposer_name) : "Member",
          proposed_slug: String(r.proposed_slug),
          title_zh: String(r.title_zh),
          title_en: r.title_en ? String(r.title_en) : null,
          pain_point_summary: String(r.pain_point_summary),
          initial_action_plan: String(r.initial_action_plan),
          forum_thread_id: r.forum_thread_id ? String(r.forum_thread_id) : null,
          status: String(r.status) as IssueProposalRecord["status"],
          weighted_credit_sum: Number(r.weighted_credit_sum ?? 0),
          target_weight_threshold: Number(r.target_weight_threshold ?? 1500),
          promoted_issue_slug: r.promoted_issue_slug ? String(r.promoted_issue_slug) : null,
          endorsed_by_me: endorsedSet.has(String(r.proposal_id)),
          created_at: String(r.created_at),
        }));
        return { config, proposals };
      } catch {
        // fallback
      }
    }
  }

  const store = getMemoryGovStore();
  const proposals = Array.from(store.proposals.values()).map((p) => ({
    ...p,
    endorsed_by_me: viewerMemberId
      ? store.endorsements.has(`${p.proposal_id}:${viewerMemberId}`)
      : false,
  }));
  return { config, proposals };
}

export async function endorseProposal(input: {
  proposalId: string;
  member: MemberProfile;
  rationale?: string;
  locale: "zh-TW" | "en";
}): Promise<{
  ok: boolean;
  statusCode: number;
  error?: string;
  proposal?: IssueProposalRecord;
}> {
  const config = await getGovernanceConfig();
  const minCredit = Number(config.min_credit_to_endorse ?? 50);
  const myCredit = await getEffectiveCredit(input.member.member_id);

  if (myCredit < minCredit) {
    return {
      ok: false,
      statusCode: 403,
      error:
        input.locale === "en"
          ? `Minimum ${minCredit} Credit required to endorse (yours: ${myCredit}).`
          : `需達 ${minCredit} 貢獻點數（Credit）方可連署（您目前為 ${myCredit}）。`,
    };
  }

  const env = await getCloudflareEnv();
  if (env.DB) {
    const ready = await seedGovernanceD1IfEmpty(env.DB);
    if (ready) {
      try {
        const existing = await env.DB.prepare(
          "SELECT proposal_id FROM proposal_endorsements WHERE proposal_id = ? AND member_id = ?"
        )
          .bind(input.proposalId, input.member.member_id)
          .first();
        if (existing) {
          return {
            ok: false,
            statusCode: 409,
            error:
              input.locale === "en"
                ? "You have already endorsed this proposal."
                : "您已完成過此提案的貢獻度連署。",
          };
        }

        await env.DB.prepare(
          "INSERT INTO proposal_endorsements (proposal_id, member_id, weight_snapshot, rationale) VALUES (?, ?, ?, ?)"
        )
          .bind(input.proposalId, input.member.member_id, myCredit, input.rationale ?? null)
          .run();

        await env.DB.prepare(
          `UPDATE issue_proposals
           SET weighted_credit_sum = weighted_credit_sum + ?,
               status = CASE WHEN weighted_credit_sum + ? >= target_weight_threshold AND status = 'deliberating' THEN 'ready_for_review' ELSE status END,
               updated_at = ?
           WHERE proposal_id = ?`
        )
          .bind(myCredit, myCredit, new Date().toISOString(), input.proposalId)
          .run();

        const list = await listIssueProposals(input.member.member_id);
        const updated = list.proposals.find((p) => p.proposal_id === input.proposalId);
        return { ok: true, statusCode: 200, proposal: updated };
      } catch {
        // fallback
      }
    }
  }

  const store = getMemoryGovStore();
  const key = `${input.proposalId}:${input.member.member_id}`;
  if (store.endorsements.has(key)) {
    return {
      ok: false,
      statusCode: 409,
      error:
        input.locale === "en"
          ? "You have already endorsed this proposal."
          : "您已完成過此提案的貢獻度連署。",
    };
  }
  const prop = store.proposals.get(input.proposalId);
  if (!prop) return { ok: false, statusCode: 404, error: "Proposal not found" };

  store.endorsements.add(key);
  prop.weighted_credit_sum += myCredit;
  if (prop.weighted_credit_sum >= prop.target_weight_threshold && prop.status === "deliberating") {
    prop.status = "ready_for_review";
  }
  return {
    ok: true,
    statusCode: 200,
    proposal: { ...prop, endorsed_by_me: true },
  };
}

export interface IntakeSubmissionSummary {
  submission_id: string;
  tracking_code: string;
  form_key: IntakeFormKey;
  approval_status: "pending" | "in_forum_review" | "approved" | "needs_info" | "rejected";
  reviewer_notes: string | null;
  member_id: string | null;
  member_email: string | null;
  member_name: string | null;
  member_actor_type: string | null;
  payload: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export async function listIntakeSubmissions(filters?: {
  formKey?: string;
  status?: string;
  limit?: number;
}): Promise<IntakeSubmissionSummary[]> {
  const limit = Math.min(200, Math.max(1, filters?.limit ?? 50));
  const env = await getCloudflareEnv();

  if (env.DB) {
    const ready = await seedGovernanceD1IfEmpty(env.DB);
    if (ready) {
      try {
        const clauses: string[] = [];
        const binds: unknown[] = [];
        if (filters?.formKey) {
          clauses.push("s.form_key = ?");
          binds.push(filters.formKey);
        }
        if (filters?.status) {
          clauses.push("s.approval_status = ?");
          binds.push(filters.status);
        }
        const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
        binds.push(limit);

        const res = await env.DB.prepare(
          `SELECT s.*, m.email AS member_email, m.display_name AS member_name, m.actor_type AS member_actor_type
           FROM intake_submissions s
           LEFT JOIN members m ON m.member_id = s.member_id
           ${whereSql}
           ORDER BY s.created_at DESC
           LIMIT ?`
        )
          .bind(...binds)
          .all<Record<string, unknown>>();

        return (res.results ?? []).map((r) => ({
          submission_id: String(r.submission_id),
          tracking_code: String(r.tracking_code),
          form_key: String(r.form_key) as IntakeFormKey,
          approval_status: String(r.approval_status) as IntakeSubmissionSummary["approval_status"],
          reviewer_notes: r.reviewer_notes ? String(r.reviewer_notes) : null,
          member_id: r.member_id ? String(r.member_id) : null,
          member_email: r.member_email ? String(r.member_email) : null,
          member_name: r.member_name ? String(r.member_name) : null,
          member_actor_type: r.member_actor_type ? String(r.member_actor_type) : null,
          payload: (() => {
            try {
              return JSON.parse(String(r.payload_json ?? "{}")) as Record<string, unknown>;
            } catch {
              return {};
            }
          })(),
          created_at: String(r.created_at),
          updated_at: String(r.updated_at),
        }));
      } catch {
        // fallback below
      }
    }
  }

  const store = getMemoryGovStore();
  return Array.from(store.submissions.values())
    .filter((s) => (!filters?.formKey || s.formKey === filters.formKey))
    .filter((s) => (!filters?.status || s.approvalStatus === filters.status))
    .slice(0, limit)
    .map((s) => ({
      submission_id: String(s.submissionId),
      tracking_code: String(s.trackingCode),
      form_key: String(s.formKey) as IntakeFormKey,
      approval_status: String(s.approvalStatus ?? "pending") as IntakeSubmissionSummary["approval_status"],
      reviewer_notes: s.reviewerNotes ? String(s.reviewerNotes) : null,
      member_id: s.memberId ? String(s.memberId) : null,
      member_email: s.memberEmail ? String(s.memberEmail) : null,
      member_name: s.memberName ? String(s.memberName) : null,
      member_actor_type: null,
      payload: (s.payload as Record<string, unknown>) ?? {},
      created_at: String(s.createdAt ?? new Date().toISOString()),
      updated_at: String(s.updatedAt ?? s.createdAt ?? new Date().toISOString()),
    }));
}

export async function reviewIntakeSubmission(input: {
  submissionId: string;
  newStatus: "approved" | "needs_info" | "rejected";
  reviewerNotes?: string;
}): Promise<{
  ok: boolean;
  statusCode: number;
  error?: string;
  submission?: {
    submission_id: string;
    tracking_code: string;
    form_key: string;
    approval_status: string;
    reviewer_notes: string | null;
    ngo_verified_granted?: boolean;
  };
  notification?: EmailDispatchOutcome;
}> {
  const env = await getCloudflareEnv();
  const config = await getGovernanceConfig();
  const nowIso = new Date().toISOString();
  const notes = input.reviewerNotes?.trim().slice(0, 800) || null;

  if (env.DB) {
    const ready = await seedGovernanceD1IfEmpty(env.DB);
    if (ready) {
      try {
        const row = await env.DB.prepare(
          `SELECT s.submission_id, s.tracking_code, s.form_key, s.member_id, s.payload_json,
                  m.email AS member_email, m.display_name AS member_name, m.is_verified_ngo
           FROM intake_submissions s
           LEFT JOIN members m ON m.member_id = s.member_id
           WHERE s.submission_id = ? OR s.tracking_code = ?`
        )
          .bind(input.submissionId, input.submissionId)
          .first<Record<string, unknown>>();

        if (!row) {
          return { ok: false, statusCode: 404, error: "Submission not found" };
        }

        const subId = String(row.submission_id);
        const trackingCode = String(row.tracking_code);
        const formKey = String(row.form_key);
        const memberId = row.member_id ? String(row.member_id) : null;
        const alreadyVerified = Number(row.is_verified_ngo ?? 0) === 1;

        await env.DB.prepare(
          `UPDATE intake_submissions
           SET approval_status = ?, reviewer_notes = ?, updated_at = ?
           WHERE submission_id = ?`
        )
          .bind(input.newStatus, notes, nowIso, subId)
          .run();

        let ngoVerifiedGranted = false;
        if (formKey === "ngo_onboarding" && input.newStatus === "approved" && memberId && !alreadyVerified) {
          const initialCredit = Number(config.ngo_initial_credit ?? 300);
          await env.DB.prepare(
            `UPDATE members
             SET actor_type = 'ngo_organization',
                 is_verified_ngo = 1,
                 effective_credit = effective_credit + ?,
                 updated_at = ?
             WHERE member_id = ?`
          )
            .bind(initialCredit, nowIso, memberId)
            .run();
          ngoVerifiedGranted = true;
        }

        let notification: EmailDispatchOutcome | undefined;
        const recipientEmail = row.member_email ? String(row.member_email) : "";
        if (recipientEmail) {
          notification = await sendIntakeReviewEmail({
            recipientEmail,
            recipientName: row.member_name ? String(row.member_name) : undefined,
            trackingCode,
            formKey,
            newStatus: input.newStatus,
            reviewerNotes: notes ?? undefined,
          });
        }

        return {
          ok: true,
          statusCode: 200,
          submission: {
            submission_id: subId,
            tracking_code: trackingCode,
            form_key: formKey,
            approval_status: input.newStatus,
            reviewer_notes: notes,
            ngo_verified_granted: ngoVerifiedGranted,
          },
          notification,
        };
      } catch (err) {
        return {
          ok: false,
          statusCode: 500,
          error: err instanceof Error ? err.message : "Database update failed",
        };
      }
    }
  }

  return { ok: false, statusCode: 503, error: "D1 database unavailable" };
}

export async function reviewIssueProposal(input: {
  proposalId: string;
  action: "promote" | "archive";
  reviewerNotes?: string;
}): Promise<{
  ok: boolean;
  statusCode: number;
  error?: string;
  proposal?: IssueProposalRecord;
  promotedIssueSlug?: string | null;
  notification?: EmailDispatchOutcome;
}> {
  const env = await getCloudflareEnv();
  const nowIso = new Date().toISOString();

  if (env.DB) {
    const ready = await seedGovernanceD1IfEmpty(env.DB);
    if (ready) {
      try {
        const row = await env.DB.prepare(
          `SELECT p.*, m.email AS proposer_email, m.display_name AS proposer_name
           FROM issue_proposals p
           LEFT JOIN members m ON m.member_id = p.proposer_member_id
           WHERE p.proposal_id = ?`
        )
          .bind(input.proposalId)
          .first<Record<string, unknown>>();

        if (!row) {
          return { ok: false, statusCode: 404, error: "Proposal not found" };
        }

        const titleZh = String(row.title_zh);
        const titleEn = row.title_en ? String(row.title_en) : titleZh;
        const rawSlug = String(row.proposed_slug || input.proposalId)
          .toLowerCase()
          .replace(/[^a-z0-9-]+/g, "-")
          .replace(/^-+|-+$/g, "")
          .slice(0, 48) || `issue-${Date.now().toString(36)}`;
        const summary = String(row.pain_point_summary ?? "").slice(0, 400);
        const actionPlan = String(row.initial_action_plan ?? "").slice(0, 200);

        let nextStatus: IssueProposalRecord["status"] = "archived";
        let promotedSlug: string | null = null;

        if (input.action === "promote") {
          nextStatus = "promoted";
          promotedSlug = row.promoted_issue_slug ? String(row.promoted_issue_slug) : rawSlug;

          // Ensure new issue track exists before updating FK `promoted_issue_slug`
          const countRow = await env.DB.prepare("SELECT COUNT(*) AS cnt FROM issue_tracks").first<{
            cnt: number;
          }>();
          const sortOrder = Number(countRow?.cnt ?? 5) + 1;

          await env.DB.prepare(
            `INSERT OR IGNORE INTO issue_tracks (
              slug, sort_order, short_label, title, subtitle, description,
              tag_label, tag_tone, cover_image_url, metrics_json, i18n_json, is_active
            ) VALUES (?, ?, ?, ?, ?, ?, ?, 'emerald', '/images/watermoon/ai_fraud.jpg', '[]', ?, 1)`
          )
            .bind(
              promotedSlug,
              sortOrder,
              titleZh.slice(0, 12),
              titleZh,
              actionPlan || "社群連署升格之重點協作議題",
              summary || titleZh,
              "社群升格",
              JSON.stringify({
                en: {
                  short_label: titleEn.slice(0, 18),
                  title: titleEn,
                  subtitle: actionPlan || "Community-promoted civic collaboration track",
                  description: summary || titleEn,
                  tag_label: "Promoted",
                },
              })
            )
            .run();
        }

        await env.DB.prepare(
          `UPDATE issue_proposals
           SET status = ?, promoted_issue_slug = ?, updated_at = ?
           WHERE proposal_id = ?`
        )
          .bind(nextStatus, promotedSlug, nowIso, input.proposalId)
          .run();

        // Notify proposer (non-blocking)
        let notification: EmailDispatchOutcome | undefined;
        const proposerEmail = row.proposer_email ? String(row.proposer_email) : "";
        if (proposerEmail) {
          notification = await sendIntakeReviewEmail({
            recipientEmail: proposerEmail,
            recipientName: row.proposer_name ? String(row.proposer_name) : undefined,
            trackingCode: String(row.proposal_id),
            formKey: "issue_proposal",
            newStatus: input.action === "promote" ? "approved" : "rejected",
            reviewerNotes:
              input.reviewerNotes?.trim() ||
              (input.action === "promote"
                ? `提案已升格為正式議題軌道（slug: ${promotedSlug}）。`
                : "提案已封存。"),
          });
        }

        return {
          ok: true,
          statusCode: 200,
          promotedIssueSlug: promotedSlug,
          notification,
          proposal: {
            proposal_id: String(row.proposal_id),
            submission_id: row.submission_id ? String(row.submission_id) : null,
            proposer_member_id: String(row.proposer_member_id),
            proposer_name: row.proposer_name ? String(row.proposer_name) : "Member",
            proposed_slug: String(row.proposed_slug),
            title_zh: titleZh,
            title_en: row.title_en ? String(row.title_en) : null,
            pain_point_summary: String(row.pain_point_summary ?? ""),
            initial_action_plan: String(row.initial_action_plan ?? ""),
            forum_thread_id: row.forum_thread_id ? String(row.forum_thread_id) : null,
            status: nextStatus,
            weighted_credit_sum: Number(row.weighted_credit_sum ?? 0),
            target_weight_threshold: Number(row.target_weight_threshold ?? 1500),
            promoted_issue_slug: promotedSlug,
            created_at: String(row.created_at),
          },
        };
      } catch (err) {
        return {
          ok: false,
          statusCode: 500,
          error: err instanceof Error ? err.message : "Failed to update proposal",
        };
      }
    }
  }

  return { ok: false, statusCode: 503, error: "D1 database unavailable" };
}
