import assert from "node:assert/strict";

const baseUrl = (process.env.SMOKE_BASE_URL || "https://wonderland.ngo").replace(/\/+$/, "");

async function fetchWithRetry(url, init = {}, attempts = 3, delayMs = 3000) {
  let lastError;
  for (let i = 1; i <= attempts; i++) {
    try {
      const resp = await fetch(url, { redirect: "manual", ...init });
      if (resp.status >= 500 && i < attempts) {
        await new Promise((r) => setTimeout(r, delayMs));
        continue;
      }
      return resp;
    } catch (err) {
      lastError = err;
      if (i < attempts) {
        await new Promise((r) => setTimeout(r, delayMs));
      }
    }
  }
  throw lastError;
}

const checks = [
  {
    name: "GET /api/health",
    run: async () => {
      const res = await fetchWithRetry(`${baseUrl}/api/health`);
      assert.equal(res.status, 200, `expected 200, got ${res.status}`);
      const json = await res.json();
      assert.equal(json.ok, true, "ok must be true");
      assert.equal(json.taiusBridgeEnabled, false, "taiusBridgeEnabled must be false");
    },
  },
  {
    name: "GET /api/v1/auth/session (OAuth ready)",
    run: async () => {
      const res = await fetchWithRetry(`${baseUrl}/api/v1/auth/session`);
      assert.equal(res.status, 200, `expected 200, got ${res.status}`);
      const json = await res.json();
      assert.equal(json.ok, true, "ok must be true");
      assert.equal(json.providers?.sessionReady, true, "sessionReady must be true");
      assert.equal(json.providers?.google, true, "google OAuth must be enabled");
      assert.equal(json.providers?.microsoft, true, "microsoft OAuth must be enabled");
      assert.equal(json.providers?.devMockAllowed, false, "devMockAllowed must be false");
    },
  },
  {
    name: "GET /api/v1/auth/session rejects forged raw cookie",
    run: async () => {
      const res = await fetchWithRetry(`${baseUrl}/api/v1/auth/session`, {
        headers: { Cookie: "wonderland_member=mem-haven-seed" },
      });
      assert.equal(res.status, 200, `expected 200, got ${res.status}`);
      const json = await res.json();
      assert.equal(json.member, null, "forged raw cookie must return member=null");
    },
  },
  {
    name: "POST /api/v1/auth/session disabled (405)",
    run: async () => {
      const res = await fetchWithRetry(`${baseUrl}/api/v1/auth/session`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: "google", email: "spoof@example.org" }),
      });
      assert.equal(res.status, 405, `expected 405, got ${res.status}`);
    },
  },
  {
    name: "GET /api/v1/homepage (12 templates, 5+ tracks)",
    run: async () => {
      const res = await fetchWithRetry(`${baseUrl}/api/v1/homepage`);
      assert.equal(res.status, 200, `expected 200, got ${res.status}`);
      const json = await res.json();
      assert.ok(
        Array.isArray(json.task_templates) && json.task_templates.length >= 12,
        `expected >= 12 task_templates, got ${json.task_templates?.length}`
      );
      assert.ok(
        Array.isArray(json.issue_tracks) && json.issue_tracks.length >= 5,
        `expected >= 5 issue_tracks, got ${json.issue_tracks?.length}`
      );
    },
  },
  {
    name: "GET /api/forum/posts (D1 persisted)",
    run: async () => {
      const res = await fetchWithRetry(`${baseUrl}/api/forum/posts`);
      assert.equal(res.status, 200, `expected 200, got ${res.status}`);
      const json = await res.json();
      assert.equal(json.ok, true, "ok must be true");
      assert.ok(
        Array.isArray(json.posts) && json.posts.length >= 1,
        `expected >= 1 forum post, got ${json.posts?.length}`
      );
    },
  },
  {
    name: "POST /api/forum/posts participation paused (403)",
    run: async () => {
      const res = await fetchWithRetry(`${baseUrl}/api/forum/posts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "",
      });
      assert.equal(res.status, 403, `expected 403, got ${res.status}`);
      const json = await res.json();
      assert.equal(json.code, "PARTICIPATION_PAUSED");
    },
  },
  {
    name: "GET /api/v1/admin/intake unauthenticated (401)",
    run: async () => {
      const res = await fetchWithRetry(`${baseUrl}/api/v1/admin/intake`);
      assert.equal(res.status, 401, `expected 401, got ${res.status}`);
    },
  },
  {
    name: "HTML routes 200 & /admin noindex",
    run: async () => {
      for (const route of ["/", "/forum", "/privacy", "/terms", "/admin"]) {
        const res = await fetchWithRetry(`${baseUrl}${route}`);
        assert.equal(res.status, 200, `${route}: expected 200, got ${res.status}`);
        if (route === "/admin") {
          const html = await res.text();
          assert.match(html, /noindex/i, "/admin HTML must include noindex");
        }
      }
    },
  },
];

let failed = 0;
console.log(`Running live smoke checks against ${baseUrl}\n`);
for (const check of checks) {
  try {
    await check.run();
    console.log(`  PASS  ${check.name}`);
  } catch (err) {
    failed += 1;
    console.error(`  FAIL  ${check.name} -> ${err instanceof Error ? err.message : String(err)}`);
  }
}

console.log(`\nSummary: ${checks.length - failed}/${checks.length} passed`);
if (failed > 0) {
  process.exit(1);
}
