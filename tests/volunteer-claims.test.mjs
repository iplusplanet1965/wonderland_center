import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "@/lib/db/cfEnv") {
      return {
        url: `data:text/javascript,export async function getCloudflareEnv(){return {};}`,
        shortCircuit: true,
      };
    }
    if (specifier === "next/headers") {
      return {
        url: `data:text/javascript,export async function cookies(){return {get:()=>undefined};}export async function headers(){return new Headers();}`,
        shortCircuit: true,
      };
    }
    if (specifier.startsWith("@/")) {
      const target = path.join(root, "src", `${specifier.slice(2)}.ts`);
      return { url: pathToFileURL(target).href, shortCircuit: true };
    }
    return nextResolve(specifier, context);
  },
});

const {
  createTemplateClaim,
  getHomepagePayload,
  listMemberClaims,
  submitClaimDeliverable,
  upsertSwarmMetadata,
} = await import("@/lib/templates/templateService");
const { upsertOAuthMember } = await import("@/lib/governance/governanceService");

// 1. New OAuth member starts at 0 credit (from governance_config.new_member_initial_credit)
{
  const member = await upsertOAuthMember({
    provider: "google",
    subject: "test-sub-zero-credit",
    email: "newbee@example.org",
    displayName: "NewBee",
  });
  assert.equal(member.effective_credit, 0, "new member must start at 0 credit, not hardcoded 250");
}

// 2. Homepage payload includes 6 extensible swarm roles and filters by role
{
  const payload = await getHomepagePayload();
  assert.ok(Array.isArray(payload.swarm_roles) && payload.swarm_roles.length >= 6);
  const scoutOnly = await getHomepagePayload({ role: "scout" });
  assert.ok(scoutOnly.task_templates.length >= 1);
  assert.ok(scoutOnly.task_templates.every((t) => t.extra_metadata.swarm_role === "scout"));
}

// 3. Adding a 7th dynamic role requires zero migrations or code changes
{
  const res = await upsertSwarmMetadata({
    category: "swarm_role",
    code: "elder-buddy",
    label_zh: "長輩陪伴蜂",
    label_en: "Elder Buddy",
    badge_tone: "emerald",
    icon_key: "compass",
    sort_order: 80,
    is_active: true,
  });
  assert.equal(res.ok, true);
  const refreshed = await getHomepagePayload();
  assert.ok(refreshed.swarm_roles.some((r) => r.code === "elder-buddy"));
}

// 4. Create claim, block duplicate claim (409), enforce ownership on deliverable submit (403 -> 200)
{
  const first = await createTemplateClaim({
    templateId: "task-ai-script-audit",
    memberId: "mem-google-owner1",
    actorType: "individual_volunteer",
    actorDisplayName: "SwarmOwner",
    locale: "zh-TW",
    claimPayload: {
      actor_alias: "SwarmOwner",
      contact_channel: "owner1@example.org",
      pii_pledge: true,
    },
  });
  assert.equal(first.ok, true);
  assert.equal(first.statusCode, 201);
  assert.equal(first.claim.claim_payload.contact_channel, "[PRIVATE-STORED]");

  const duplicate = await createTemplateClaim({
    templateId: "task-ai-script-audit",
    memberId: "mem-google-owner1",
    actorType: "individual_volunteer",
    actorDisplayName: "SwarmOwner",
    locale: "en",
    claimPayload: {
      actor_alias: "SwarmOwner",
      contact_channel: "owner1@example.org",
      pii_pledge: true,
    },
  });
  assert.equal(duplicate.ok, false);
  assert.equal(duplicate.statusCode, 409, "duplicate active claim must be rejected with 409");

  const wrongOwnerSubmit = await submitClaimDeliverable(
    first.claim.claim_id,
    { notes: "hijack attempt" },
    "mem-google-intruder"
  );
  assert.equal(wrongOwnerSubmit.ok, false);
  assert.equal(wrongOwnerSubmit.statusCode, 403, "wrong member must get 403");

  const memberClaims = await listMemberClaims("mem-google-owner1");
  assert.equal(memberClaims.length, 1);
  assert.equal(memberClaims[0].claim_id, first.claim.claim_id);
  assert.equal(memberClaims[0].swarm_role, "scout");
}

console.log("ALL_VOLUNTEER_CLAIMS_TESTS=PASS (4/4)");
