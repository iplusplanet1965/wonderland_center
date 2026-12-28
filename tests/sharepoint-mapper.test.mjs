import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) {
      const target = path.join(root, "src", `${specifier.slice(2)}.ts`);
      return { url: pathToFileURL(target).href, shortCircuit: true };
    }
    return nextResolve(specifier, context);
  },
});

const {
  buildSharePointClaimFields,
  mapSharePointMetadataItem,
  mapSharePointTemplateItem,
  parseSharePointReviewDecision,
} = await import("@/lib/integrations/sharepointMapper");
const {
  validateSwarmMetadataSchema,
  validateTaskTemplateSchema,
} = await import("@/lib/templates/schemaValidator");

// 1. Extensible 7th swarm role via SharePoint Swarm_Metadata
{
  const mapped = mapSharePointMetadataItem({
    id: "sp-meta-7",
    eTag: "etag-7",
    fields: {
      Category: "swarm_role",
      Code: "legal-shield",
      LabelZh: "法務盾蜂",
      LabelEn: "Legal Shield",
      DescriptionZh: "協助受害者整理報案證據與法規諮詢。",
      DescriptionEn: "Help victims organize law-enforcement evidence checklists.",
      BadgeTone: "sky",
      IconKey: "shield-check",
      SortOrder: 70,
      IsActive: true,
    },
  });
  assert.equal(mapped.ok, true, "metadata mapping must succeed");
  const validated = validateSwarmMetadataSchema(mapped.raw);
  assert.equal(validated.ok, true, "custom 7th swarm role must pass validation");
  assert.equal(validated.value.code, "legal-shield");
  assert.equal(validated.value.extra.source_system, "m365_sharepoint");
}

// 2. Template mapping with FieldPreset expansion + multiline steps + custom swarm_role
{
  const mapped = mapSharePointTemplateItem({
    id: "sp-tpl-42",
    fields: {
      TemplateSlug: "swarm-legal-evidence-01",
      Status: "published",
      SwarmRole: "legal-shield",
      IssueSlug: "ai-fraud",
      ParticipationMode: "microtask",
      Title: "協助審閱 AI 詐騙報案證據保全檢核表",
      TitleEn: "Review AI Scam Evidence Preservation Checklist",
      Summary: "檢視去識別化之報案流程指引，確認符合最新防詐實務與個資法最小化原則。",
      SummaryEn: "Review the de-identified checklist to ensure privacy minimization and clarity.",
      TimeLabel: "30 分鐘",
      TimeLabelEn: "30 min",
      WpValue: 180,
      ReputationPoints: 25,
      SlotsTotal: 15,
      StepsZh: "閱讀現有檢核表初稿\n標註需補充的證據截圖項目\n提交修訂摘要供小組複核",
      StepsEn: "Read draft checklist\nFlag missing evidence items\nSubmit summary for peer review",
      SkillsZh: "法律法遵, 邏輯檢核",
      SkillsEn: "Legal, Review",
      FieldPreset: "swarm_volunteer",
      SortOrder: 50,
    },
  });
  assert.equal(mapped.ok, true);
  const validated = validateTaskTemplateSchema(mapped.raw);
  assert.equal(validated.ok, true, `unexpected errors: ${validated.errors.join("; ")}`);
  assert.equal(validated.value.extra_metadata.swarm_role, "legal-shield");
  assert.equal(validated.value.steps.length, 3);
  assert.equal(validated.value.skills_required.length, 2);
  assert.ok(validated.value.claim_form_fields.length >= 3, "preset must expand claim_form_fields");
  assert.ok(validated.value.submission_fields.length >= 2, "preset must expand submission_fields");
}

// 3. Invalid CustomClaimFieldsJson fails gracefully without throwing
{
  const mapped = mapSharePointTemplateItem({
    id: "sp-tpl-bad",
    fields: {
      TemplateSlug: "broken-json-tpl",
      Title: "Bad JSON template",
      Summary: "This row should be isolated during sync.",
      CustomClaimFieldsJson: "{not valid json",
    },
  });
  assert.equal(mapped.ok, false);
  assert.match(mapped.error, /invalid CustomClaimFieldsJson/);
}

// 4. buildSharePointClaimFields redacts pii_sensitive fields in ClaimSummary
{
  const spFields = buildSharePointClaimFields(
    {
      claim_id: "clm-1001",
      template_id: "task-ai-script-audit",
      template_schema_version: "1.0.0",
      actor_id: "mem-google-abc123",
      actor_type: "individual_volunteer",
      actor_display_name: "Alex_Civic",
      org_name: null,
      status: "submitted",
      claim_payload: {
        actor_alias: "Alex_Civic",
        contact_channel: "secret-signal-id-999",
        pii_pledge: true,
      },
      submission_payload: {
        deliverable_summary: "Found 3 cloned-voice patterns.",
      },
      reviewer_notes: null,
      ledger_entry_id: null,
      claimed_at: "2026-12-28T10:00:00Z",
      submitted_at: "2026-12-28T11:00:00Z",
    },
    {
      id: "task-ai-script-audit",
      schema_version: "1.0.0",
      status: "published",
      issue_slug: "ai-fraud",
      participation_mode: "microtask",
      title: "拆解 AI 詐騙腳本",
      summary: "summary placeholder",
      cover_image_url: "/images/watermoon/ai_fraud.jpg",
      effort: { time_label: "30 分鐘", estimated_minutes: 30, cadence: "one_time", difficulty: "starter" },
      incentive: { reward_label: "+180 WP", wp_value: 180, reputation_points: 20, is_free_ngo_support: false },
      capacity: { slots_total: 20, slots_claimed: 1, allow_multiple_claims_per_actor: false, actor_eligibility: ["individual_volunteer"] },
      skills_required: [],
      steps: ["step one test"],
      governance: { license: "CC BY-SA 4.0", pii_policy: "strict_masked", review_mode: "working_group_lead" },
      claim_form_fields: [
        { key: "actor_alias", label: "義工代號", type: "text", required: true, pii_sensitive: false },
        { key: "contact_channel", label: "聯絡管道", type: "text", required: true, pii_sensitive: true },
        { key: "pii_pledge", label: "去識別承諾", type: "checkbox", required: true },
      ],
      submission_fields: [
        { key: "deliverable_summary", label: "成果摘要", type: "textarea", required: true },
      ],
      extra_metadata: { swarm_role: "scout" },
      sort_order: 10,
    },
    { oauth_provider: "google", email: "alex@example.org" }
  );
  assert.equal(spFields.VerifiedEmail, "alex@example.org");
  assert.equal(spFields.SwarmRole, "scout");
  assert.ok(!String(spFields.ClaimSummary).includes("secret-signal-id-999"), "pii_sensitive value must not leak into ClaimSummary");
  assert.ok(String(spFields.ClaimSummary).includes("[PRIVATE-STORED]"));
}

// 5. parseSharePointReviewDecision only accepts approved / revision_requested
{
  assert.equal(
    parseSharePointReviewDecision({ id: "1", fields: { ClaimId: "clm-1", ReviewStatus: "claimed" } }),
    null
  );
  const approved = parseSharePointReviewDecision({
    id: "2",
    fields: { ClaimId: "clm-2", ReviewStatus: "approved", ReviewerNotes: "Great work" },
  });
  assert.deepEqual(approved, {
    claimId: "clm-2",
    reviewStatus: "approved",
    reviewerNotes: "Great work",
  });
}

console.log("ALL_SHAREPOINT_MAPPER_TESTS=PASS (5/5)");
