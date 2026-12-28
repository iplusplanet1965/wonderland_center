#!/usr/bin/env node
/**
 * Idempotent M365 SharePoint Lists provisioner for wonderland.ngo Anti-Fraud Swarm.
 * Runs locally on your machine with Node >= 22 (zero external dependencies).
 *
 * Required environment variables (never hardcode or commit credentials):
 *   M365_TENANT_ID           - Entra ID tenant ID (wonderlandexpert.onmicrosoft.com)
 *   M365_GRAPH_CLIENT_ID     - App Registration Client ID (Sites.Selected)
 *   M365_GRAPH_CLIENT_SECRET - App Registration Client Secret
 *   M365_SHAREPOINT_SITE_ID  - Graph Site ID for /sites/wonderland-ngo-swarm
 *
 * Usage:
 *   M365_TENANT_ID=... M365_GRAPH_CLIENT_ID=... M365_GRAPH_CLIENT_SECRET=... \
 *   M365_SHAREPOINT_SITE_ID=... node scripts/provision-sharepoint-lists.mjs
 */

const JSON_OUTPUT = process.argv.includes("--json");
const GRANT_SELF = process.argv.includes("--grant-self");
const log = (...args) => {
  console.log(...args);
};

const REQUIRED_VARS = [
  "M365_TENANT_ID",
  "M365_GRAPH_CLIENT_ID",
  "M365_GRAPH_CLIENT_SECRET",
];

for (const name of REQUIRED_VARS) {
  if (!process.env[name]?.trim()) {
    console.error(`Missing required environment variable: ${name}`);
    process.exit(1);
  }
}

const TENANT_ID = process.env.M365_TENANT_ID.trim();
const CLIENT_ID = process.env.M365_GRAPH_CLIENT_ID.trim();
const CLIENT_SECRET = process.env.M365_GRAPH_CLIENT_SECRET.trim();
let SITE_ID = process.env.M365_SHAREPOINT_SITE_ID?.trim() || "";
const SITE_HOSTNAME = process.env.M365_SITE_HOSTNAME?.trim() || "wonderlandexpert.sharepoint.com";
const SITE_PATH = process.env.M365_SITE_PATH?.trim() || "/sites/wonderland-ngo-swarm";

const textCol = (name, enforceUniqueValues = false, indexed = false) => ({
  name,
  enforceUniqueValues,
  indexed,
  text: { allowMultipleLines: false, maxLength: 255 },
});

const multiTextCol = (name) => ({
  name,
  text: { allowMultipleLines: true, textType: "plain" },
});

const numCol = (name) => ({
  name,
  number: { decimalPlaces: "none" },
});

const boolCol = (name) => ({
  name,
  boolean: {},
});

const choiceCol = (name, choices) => ({
  name,
  choice: { allowTextEntry: false, choices, displayAs: "dropDownMenu" },
});

const dateCol = (name) => ({
  name,
  dateTime: { displayAs: "standard", format: "dateTime" },
});

const LIST_DEFS = [
  {
    displayName: "Swarm_Metadata",
    description: "Extensible Anti-Fraud Swarm roles, badges, and taxonomy metadata (wonderland.ngo)",
    columns: [
      choiceCol("Category", ["swarm_role", "field_preset", "taxonomy"]),
      textCol("Code", true, true),
      textCol("LabelZh"),
      textCol("LabelEn"),
      multiTextCol("DescriptionZh"),
      multiTextCol("DescriptionEn"),
      choiceCol("BadgeTone", ["alert", "gold", "orange", "sky", "emerald"]),
      textCol("IconKey"),
      numCol("SortOrder"),
      boolCol("IsActive"),
      multiTextCol("ExtraJson"),
    ],
  },
  {
    displayName: "Swarm_Task_Templates",
    description: "Data-driven mission templates synced to wonderland.ngo D1 task_templates",
    columns: [
      textCol("TemplateSlug", true, true),
      choiceCol("Status", ["draft", "published", "paused", "archived"]),
      textCol("SwarmRole"),
      textCol("IssueSlug"),
      choiceCol("ParticipationMode", ["microtask", "ngo", "forum", "group"]),
      textCol("TitleEn"),
      multiTextCol("Summary"),
      multiTextCol("SummaryEn"),
      textCol("TimeLabel"),
      textCol("TimeLabelEn"),
      numCol("EstimatedMinutes"),
      textCol("RewardLabel"),
      textCol("RewardLabelEn"),
      numCol("WpValue"),
      numCol("ReputationPoints"),
      numCol("SlotsTotal"),
      boolCol("IsFreeNgoSupport"),
      boolCol("AllowMultipleClaims"),
      multiTextCol("StepsZh"),
      multiTextCol("StepsEn"),
      textCol("SkillsZh"),
      textCol("SkillsEn"),
      choiceCol("FieldPreset", ["swarm_volunteer", "ngo_clinic", "custom"]),
      multiTextCol("CustomClaimFieldsJson"),
      multiTextCol("CustomSubmissionFieldsJson"),
      textCol("CoverImageUrl"),
      numCol("SortOrder"),
    ],
  },
  {
    displayName: "Swarm_Volunteer_Claims",
    description: "Volunteer claims, deliverable submissions, and Secretariat review board (wonderland.ngo)",
    columns: [
      textCol("ClaimId", true, true),
      textCol("TemplateSlug"),
      textCol("TemplateTitle"),
      textCol("SwarmRole"),
      textCol("MemberId"),
      choiceCol("OAuthProvider", ["google", "microsoft"]),
      choiceCol("ActorType", ["individual_volunteer", "ngo_organization"]),
      textCol("DisplayName"),
      textCol("OrgName"),
      textCol("VerifiedEmail"),
      multiTextCol("ClaimSummary"),
      multiTextCol("SubmissionSummary"),
      choiceCol("ReviewStatus", [
        "claimed",
        "submitted",
        "under_review",
        "approved",
        "revision_requested",
        "cancelled",
      ]),
      multiTextCol("ReviewerNotes"),
      textCol("LedgerEntryId"),
      dateCol("ClaimedAt"),
      dateCol("SubmittedAt"),
    ],
  },
];

const INITIAL_ROLES = [
  {
    Title: "scout",
    Category: "swarm_role",
    Code: "scout",
    LabelZh: "偵查蜂",
    LabelEn: "Threat Scout",
    DescriptionZh: "標註可疑 AI 詐騙話術、釣魚網站與最新誘導樣本（去識別化情資）。",
    DescriptionEn: "Tag suspicious AI scam scripts, phishing links, and de-identified threat samples.",
    BadgeTone: "alert",
    IconKey: "radar",
    SortOrder: 10,
    IsActive: true,
    ExtraJson: '{"squad_group":"intelligence"}',
  },
  {
    Title: "analyst",
    Category: "swarm_role",
    Code: "analyst",
    LabelZh: "拆解蜂",
    LabelEn: "Playbook Analyst",
    DescriptionZh: "拆解 Deepfake 視訊／語音克隆與假投資群組劇本，產出防禦破綻清單。",
    DescriptionEn: "Break down deepfake voice/video and investment scam playbooks into defense guides.",
    BadgeTone: "gold",
    IconKey: "microscope",
    SortOrder: 20,
    IsActive: true,
    ExtraJson: '{"squad_group":"intelligence"}',
  },
  {
    Title: "creator",
    Category: "swarm_role",
    Code: "creator",
    LabelZh: "轉譯蜂",
    LabelEn: "Multilingual Creator",
    DescriptionZh: "製作高齡友善大字體圖卡與台／客／越／印多語有聲防詐教材。",
    DescriptionEn: "Design WCAG AA large-print flyers and multilingual anti-fraud audio kits.",
    BadgeTone: "orange",
    IconKey: "sparkles",
    SortOrder: 30,
    IsActive: true,
    ExtraJson: '{"squad_group":"outreach"}',
  },
  {
    Title: "verifier",
    Category: "swarm_role",
    Code: "verifier",
    LabelZh: "查核蜂",
    LabelEn: "Evidence Verifier",
    DescriptionZh: "協助假訊息溯源查核、證據保全檢核表與 15 分鐘應變 SOP 共筆。",
    DescriptionEn: "Co-author provenance fact-checks, evidence checklists, and incident response SOPs.",
    BadgeTone: "sky",
    IconKey: "shield-check",
    SortOrder: 40,
    IsActive: true,
    ExtraJson: '{"squad_group":"governance"}',
  },
  {
    Title: "medic",
    Category: "swarm_role",
    Code: "medic",
    LabelZh: "義診工程蜂",
    LabelEn: "NGO Security Medic",
    DescriptionZh: "協助中小型公益團體健檢 SPF/DKIM/DMARC 防釣魚設定與個資去識別化。",
    DescriptionEn: "Run SPF/DKIM/DMARC anti-spoofing and privacy redaction clinics for grassroots NGOs.",
    BadgeTone: "emerald",
    IconKey: "wrench",
    SortOrder: 50,
    IsActive: true,
    ExtraJson: '{"squad_group":"defense"}',
  },
  {
    Title: "beacon",
    Category: "swarm_role",
    Code: "beacon",
    LabelZh: "社區引導蜂",
    LabelEn: "Community Beacon",
    DescriptionZh: "串聯社區關懷據點防詐演練、跨國 NGO 協作聯盟與每週工作小組引導。",
    DescriptionEn: "Facilitate community drills, cross-border NGO alliances, and weekly working groups.",
    BadgeTone: "gold",
    IconKey: "compass",
    SortOrder: 60,
    IsActive: true,
    ExtraJson: '{"squad_group":"outreach"}',
  },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getToken(attempts = 4, delayMs = 4000) {
  let lastErr;
  for (let i = 1; i <= attempts; i++) {
    const res = await fetch(
      `https://login.microsoftonline.com/${encodeURIComponent(TENANT_ID)}/oauth2/v2.0/token`,
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          client_id: CLIENT_ID,
          client_secret: CLIENT_SECRET,
          grant_type: "client_credentials",
          scope: "https://graph.microsoft.com/.default",
        }).toString(),
      }
    );
    if (res.ok) {
      const data = await res.json();
      return data.access_token;
    }
    const text = await res.text();
    lastErr = new Error(`Token request failed (${res.status}): ${text}`);
    if ((res.status === 401 || res.status === 403 || res.status >= 500) && i < attempts) {
      log(`  Token not ready yet (attempt ${i}/${attempts}, status ${res.status}); retrying in ${delayMs / 1000}s...`);
      await sleep(delayMs);
      continue;
    }
    throw lastErr;
  }
  throw lastErr;
}

async function graphFetch(token, path, init = {}, attempts = 4, delayMs = 4000) {
  let lastErr;
  for (let i = 1; i <= attempts; i++) {
    const res = await fetch(`https://graph.microsoft.com/v1.0${path}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Accept: "application/json",
        ...(init.headers || {}),
      },
    });
    if (res.ok) {
      return res.status === 204 ? null : res.json();
    }
    const text = await res.text();
    lastErr = new Error(`Graph ${init.method || "GET"} ${path} failed (${res.status}): ${text}`);
    if ((res.status === 401 || res.status === 403 || res.status === 429 || res.status >= 500) && i < attempts) {
      log(`  Graph ${res.status} (attempt ${i}/${attempts}); retrying in ${delayMs / 1000}s...`);
      await sleep(delayMs);
      continue;
    }
    throw lastErr;
  }
  throw lastErr;
}

async function main() {
  const token = await getToken();
  if (!SITE_ID) {
    const normalizedPath = SITE_PATH.startsWith("/") ? SITE_PATH : `/${SITE_PATH}`;
    const resolvedSite = await graphFetch(
      token,
      `/sites/${encodeURIComponent(`${SITE_HOSTNAME}:${normalizedPath}`)}`
    );
    SITE_ID = resolvedSite.id;
    log(`Resolved Site ID: ${SITE_ID}`);
  }

  if (GRANT_SELF) {
    const perms = await graphFetch(token, `/sites/${encodeURIComponent(SITE_ID)}/permissions`);
    const alreadyGranted = (perms.value || []).some((p) =>
      (p.grantedToIdentities || []).some((id) => id.application?.id === CLIENT_ID)
    );
    if (!alreadyGranted) {
      await graphFetch(token, `/sites/${encodeURIComponent(SITE_ID)}/permissions`, {
        method: "POST",
        body: JSON.stringify({
          roles: ["write"],
          grantedToIdentities: [
            {
              application: {
                id: CLIENT_ID,
                displayName: "wonderland-ngo-swarm-sync",
              },
            },
          ],
        }),
      });
      log(
        `Site-scoped Sites.Selected 'write' permission granted to ${CLIENT_ID} on ${SITE_ID}. You can now remove temporary Sites.FullControl.All from Entra ID!`
      );
    } else {
      log(`Site-scoped permission already exists for ${CLIENT_ID}.`);
    }
  }

  const base = `/sites/${encodeURIComponent(SITE_ID)}/lists`;
  const existing = await graphFetch(token, base);
  const byName = new Map((existing.value || []).map((l) => [l.displayName, l]));
  const ids = {};

  for (const def of LIST_DEFS) {
    let list = byName.get(def.displayName);
    if (!list) {
      log(`Creating list: ${def.displayName} ...`);
      list = await graphFetch(token, base, {
        method: "POST",
        body: JSON.stringify({
          displayName: def.displayName,
          description: def.description,
          list: { template: "genericList" },
          columns: def.columns,
        }),
      });
    } else {
      log(`List already exists: ${def.displayName} (${list.id})`);
      const cols = await graphFetch(token, `${base}/${encodeURIComponent(list.id)}/columns`);
      const existingCols = new Set((cols.value || []).map((c) => c.name));
      for (const col of def.columns) {
        if (!existingCols.has(col.name)) {
          log(`  Adding missing column: ${col.name}`);
          await graphFetch(token, `${base}/${encodeURIComponent(list.id)}/columns`, {
            method: "POST",
            body: JSON.stringify(col),
          });
        }
      }
    }
    ids[def.displayName] = list.id;
  }

  // Seed initial 6 Swarm_Metadata roles idempotently
  const metaItems = await graphFetch(
    token,
    `${base}/${encodeURIComponent(ids.Swarm_Metadata)}/items?$expand=fields&$top=200`
  );
  const existingCodes = new Set(
    (metaItems.value || []).map((i) => String(i.fields?.Code || "").toLowerCase())
  );
  for (const role of INITIAL_ROLES) {
    if (!existingCodes.has(role.Code)) {
      log(`  Seeding Swarm_Metadata role: ${role.Code}`);
      await graphFetch(token, `${base}/${encodeURIComponent(ids.Swarm_Metadata)}/items`, {
        method: "POST",
        body: JSON.stringify({ fields: role }),
      });
    }
  }

  if (JSON_OUTPUT) {
    console.log(
      "PROVISION_RESULT_JSON=" +
        JSON.stringify({
          siteId: SITE_ID,
          metadataListId: ids.Swarm_Metadata,
          templatesListId: ids.Swarm_Task_Templates,
          claimsListId: ids.Swarm_Volunteer_Claims,
        })
    );
  } else {
    console.log("\n=== Provisioning Complete! Store these in Cloudflare Worker Secrets ===");
    console.log(`M365_SP_LIST_METADATA_ID=${ids.Swarm_Metadata}`);
    console.log(`M365_SP_LIST_TEMPLATES_ID=${ids.Swarm_Task_Templates}`);
    console.log(`M365_SP_LIST_CLAIMS_ID=${ids.Swarm_Volunteer_Claims}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
