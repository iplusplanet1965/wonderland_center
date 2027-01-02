import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "@/lib/db/cfEnv") {
      return { url: 'data:text/javascript,export async function getCloudflareEnv(){throw new Error("Unexpected database access");}', shortCircuit: true };
    }
    if (specifier === "next/headers") {
      return { url: 'data:text/javascript,export async function cookies(){throw new Error("Unexpected session access");}export async function headers(){throw new Error("Unexpected session access");}', shortCircuit: true };
    }
    if (specifier === "next/server") {
      return {
        url: "data:text/javascript,export const NextResponse={json:(body,init)=>Response.json(body,init)};",
        shortCircuit: true,
      };
    }
    if (specifier.startsWith("@/")) {
      const base = path.join(root, "src", specifier.slice(2));
      for (const suffix of [".ts", ".tsx", "/index.ts", ""]) {
        if (fs.existsSync(base + suffix) && fs.statSync(base + suffix).isFile()) {
          return { url: pathToFileURL(base + suffix).href, shortCircuit: true };
        }
      }
    }
    return nextResolve(specifier, context);
  },
});

const routes = {
  "volunteer": "writable",
  "v1/members/me/claims": "get",
  "v1/members/me/interests": "writable",
  "v1/templates/[id]/claims": "writable",
  "v1/claims/[claim_id]/submit": "writable",
  "v1/forms/[form_key]": "get",
  "forum/posts": "get",
  "forum/replies": "writable",
  "v1/governance/proposals": "get",
  "v1/governance/proposals/[id]/endorse": "writable",
  "points/ledger": "get",
  "v1/auth/oauth/[provider]/start": "oauth",
  "v1/auth/oauth/[provider]/callback": "oauth",
};

let count = 0;
for (const [route, kind] of Object.entries(routes)) {
  const file = path.join(root, "src/app/api", route, "route.ts");
  const mod = await import(pathToFileURL(file).href);
  const methods = ["POST", "PUT", "PATCH", "DELETE"];
  if (kind === "oauth") methods.push("GET");
  if (kind === "get") assert.equal(typeof mod.GET, "function", route + " GET retained");
  for (const method of methods) {
    for (const body of ["", "{}"]) {
      const request = new Request("http://localhost/api/test", method === "GET" ? {} : { method, body });
      const response = await mod[method](request);
      assert.equal(response.status, 403, method + " " + route);
      const data = await response.json();
      assert.equal(data.ok, false);
      assert.equal(data.code, "PARTICIPATION_PAUSED");
    }
    count++;
  }
}
const session = await import(pathToFileURL(path.join(root, "src/app/api/v1/auth/session/route.ts")).href);
const response = await session.POST(new Request("http://localhost/api/v1/auth/session", { method: "POST" }));
assert.equal(response.status, 405);
assert.equal((await response.json()).code, "PARTICIPATION_PAUSED");
console.log("ALL_PAUSED_PARTICIPATION_TESTS=PASS (" + (count + 1) + " methods)");
