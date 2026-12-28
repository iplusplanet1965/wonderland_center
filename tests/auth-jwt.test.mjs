import assert from "node:assert/strict";
import { webcrypto } from "node:crypto";
import { registerHooks } from "node:module";

if (!globalThis.crypto) {
  globalThis.crypto = webcrypto;
}

// Resolve `@/lib/db/cfEnv` to a stub so pure crypto helpers run identically outside workerd
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "@/lib/db/cfEnv") {
      return {
        url: "data:text/javascript,export async function getCloudflareEnv(){return {};}",
        shortCircuit: true,
      };
    }
    return nextResolve(specifier, context);
  },
});

const mod = await import(new URL("../src/lib/auth/sessionToken.ts", import.meta.url).href);
const secret = "test-secret-with-more-than-32-chars-abcdef";

// 1. Sign & verify valid member JWT
const tok = await mod.signMemberSessionToken({
  memberId: "mem-google-abc123",
  provider: "google",
  actorType: "ngo_organization",
  secret,
});
assert.equal(tok.split(".").length, 3, "must be 3-part JWT");
const claims = await mod.verifyMemberSessionToken(tok, secret);
assert.equal(claims?.sub, "mem-google-abc123");
assert.equal(claims?.prv, "google");
assert.equal(claims?.act, "ngo_organization");

// 2. Wrong secret rejected
assert.equal(await mod.verifyMemberSessionToken(tok, "wrong-secret-0123456789abcdef"), null);

// 3. Tampered payload rejected
const [h, p, s] = tok.split(".");
const forgedP = mod.utf8ToBase64Url(JSON.stringify({ ...claims, sub: "mem-admin-evil" }));
assert.equal(await mod.verifyMemberSessionToken(`${h}.${forgedP}.${s}`, secret), null);

// 4. Raw unsigned member ID rejected
assert.equal(await mod.verifyMemberSessionToken("mem-haven-seed", secret), null);

// 5. Expired token rejected
const expTok = await mod.signHs256Jwt(
  { sub: "mem-google-1", exp: Math.floor(Date.now() / 1000) - 10 },
  secret
);
assert.equal(await mod.verifyHs256Jwt(expTok, secret), null);

// 6. alg=none rejected
const noneH = mod.utf8ToBase64Url(JSON.stringify({ alg: "none", typ: "JWT" }));
assert.equal(await mod.verifyHs256Jwt(`${noneH}.${p}.${s}`, secret), null);

// 7. PKCE S256 challenge length
const challenge = await mod.sha256Base64Url(mod.randomBase64Url(48));
assert.equal(challenge.length, 43, "SHA-256 base64url must be 43 chars");

// 8. Open redirect defense
assert.equal(mod.sanitizeReturnTo("/forum?board=ai_security"), "/forum?board=ai_security");
assert.equal(mod.sanitizeReturnTo("https://evil.example/steal"), "/");
assert.equal(mod.sanitizeReturnTo("//evil.example/steal"), "/");
assert.equal(mod.sanitizeReturnTo("/\\evil.example"), "/");

// 9. Timing-safe compare
assert.equal(mod.timingSafeEqualStrings("state-abc", "state-abc"), true);
assert.equal(mod.timingSafeEqualStrings("state-abc", "state-abd"), false);
assert.equal(mod.timingSafeEqualStrings("short", "longer"), false);

console.log("ALL_AUTH_CRYPTO_TESTS=PASS (9/9)");
