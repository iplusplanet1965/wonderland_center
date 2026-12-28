import assert from "node:assert/strict";
import { registerHooks } from "node:module";

const sentMessages = [];
let shouldFail = false;

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "@/lib/db/cfEnv") {
      return {
        url: `data:text/javascript,export async function getCloudflareEnv(){return globalThis.__mockEnv;}`,
        shortCircuit: true,
      };
    }
    if (specifier === "@/lib/auth/sessionToken") {
      return {
        url: `data:text/javascript,export function readEnvValue(env, key){return env[key] || "";}`,
        shortCircuit: true,
      };
    }
    return nextResolve(specifier, context);
  },
});

globalThis.__mockEnv = {
  NOTIFY_FROM: "No_Reply@wonderland.ngo",
  NOTIFY_TO: "admin1@wonderland.ngo, admin2@wonderland.ngo",
  EMAIL: {
    async send(msg) {
      if (shouldFail) throw new Error("domain_not_verified");
      sentMessages.push(msg);
      return { messageId: `msg-${sentMessages.length}` };
    },
  },
};

const mod = await import(new URL("../src/lib/notifications/intakeEmail.ts", import.meta.url).href);

const form = {
  form_key: "ngo_onboarding",
  schema_version: "1.0.0",
  title_zh: "NGO 進駐申請",
  title_en: "NGO Onboarding",
  description_zh: "test",
  description_en: "test",
  requires_oauth: true,
  min_credit_config: null,
  fields: [
    { key: "org_name", label_zh: "組織名稱", label_en: "Org", type: "text", required: true },
    {
      key: "contact_secret",
      label_zh: "敏感聯絡資訊",
      label_en: "Sensitive",
      type: "text",
      pii_sensitive: true,
    },
  ],
};

const member = {
  member_id: "mem-google-123",
  oauth_provider: "google",
  email: "applicant@example.org",
  actor_type: "ngo_organization",
  display_name: "Alice <script>alert(1)</script>",
  is_verified_ngo: false,
  skills: [],
  effective_credit: 250,
  interests: [],
};

// 1. Both admin and applicant emails sent with escaped HTML & masked PII
const report = await mod.sendIntakeNotifications({
  form,
  trackingCode: "WL-2026-9999",
  submissionId: "sub-1",
  member,
  sanitizedPayload: {
    org_name: "Civic <img src=x onerror=alert(1)> Org",
    contact_secret: "0912-345-678-SECRET",
  },
  approvalStatus: "pending",
  locale: "zh-TW",
});

assert.equal(report.admin.status, "sent");
assert.equal(report.admin.messageId, "msg-1");
assert.equal(report.applicant.status, "sent");
assert.equal(report.applicant.messageId, "msg-2");
assert.equal(sentMessages.length, 2);

const adminMsg = sentMessages[0];
assert.deepEqual(adminMsg.to, ["admin1@wonderland.ngo", "admin2@wonderland.ngo"]);
assert.equal(adminMsg.from.email, "No_Reply@wonderland.ngo");
assert.equal(adminMsg.replyTo, "applicant@example.org");
assert.equal(adminMsg.html.includes("<script>"), false, "HTML must escape script tags");
assert.equal(adminMsg.html.includes("<img src=x"), false, "HTML must escape img tags");
assert.equal(
  adminMsg.html.includes("0912-345-678-SECRET"),
  false,
  "PII sensitive value must NOT be emailed"
);
assert.equal(
  adminMsg.text.includes("0912-345-678-SECRET"),
  false,
  "PII sensitive value must NOT be in text"
);

const appMsg = sentMessages[1];
assert.equal(appMsg.to.email, "applicant@example.org");
assert.equal(appMsg.html.includes("WL-2026-9999"), true);
assert.equal(appMsg.text.includes("WL-2026-9999"), true);

// 2. Non-blocking failure resilience
shouldFail = true;
const failReport = await mod.sendIntakeNotifications({
  form,
  trackingCode: "WL-2026-1000",
  submissionId: "sub-2",
  member,
  sanitizedPayload: { org_name: "Test" },
  approvalStatus: "pending",
  locale: "en",
});
assert.equal(failReport.admin.status, "failed");
assert.equal(failReport.admin.reason, "domain_not_verified");
assert.equal(failReport.applicant.status, "failed");

// 3. Review status email
shouldFail = false;
const revOutcome = await mod.sendIntakeReviewEmail({
  recipientEmail: "applicant@example.org",
  recipientName: "Alice",
  trackingCode: "WL-2026-9999",
  formKey: "ngo_onboarding",
  newStatus: "approved",
  reviewerNotes: "Welcome! <b>Approved</b>",
});
assert.equal(revOutcome.status, "sent");
assert.equal(sentMessages[2].html.includes("<b>Approved</b>"), false, "notes must be escaped");
assert.equal(sentMessages[2].subject.includes("WL-2026-9999"), true);

console.log("ALL_INTAKE_EMAIL_TESTS=PASS (3/3)");
