import { getCloudflareEnv, type CloudflareWorkerEnv } from "@/lib/db/cfEnv";
import type { OAuthProvider } from "@/types/governance";

export const MEMBER_COOKIE_NAME = "wonderland_member";
export const OAUTH_STATE_COOKIE_NAME = "wonderland_oauth_state";

export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days
export const OAUTH_STATE_TTL_SECONDS = 60 * 10; // 10 minutes

const encoder = new TextEncoder();
const decoder = new TextDecoder();

export interface SessionJwtPayload {
  sub: string; // member_id
  prv: OAuthProvider;
  act: "individual_volunteer" | "ngo_organization";
  iat: number;
  exp: number;
  jti: string;
}

export interface OAuthStatePayload {
  provider: "google" | "microsoft";
  state: string;
  codeVerifier: string;
  nonce: string;
  actorType: "individual_volunteer" | "ngo_organization";
  orgName?: string;
  returnTo: string;
  exp: number;
}

export function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function base64UrlToBytes(input: string): Uint8Array {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (padded.length % 4)) % 4;
  const binary = atob(padded + "=".repeat(padLen));
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

export function utf8ToBase64Url(value: string): string {
  return bytesToBase64Url(encoder.encode(value));
}

export function base64UrlToUtf8(input: string): string {
  return decoder.decode(base64UrlToBytes(input));
}

export async function sha256Base64Url(input: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(input));
  return bytesToBase64Url(new Uint8Array(digest));
}

export function randomBase64Url(byteLength = 32): string {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return bytesToBase64Url(bytes);
}

/**
 * Safely read an environment variable from Cloudflare Workers bindings first,
 * falling back to Node process.env for local dev/testing.
 */
export function readEnvValue(env: CloudflareWorkerEnv, key: keyof CloudflareWorkerEnv): string {
  const fromWorker = env[key];
  if (typeof fromWorker === "string" && fromWorker.trim() !== "") {
    return fromWorker.trim();
  }
  try {
    const procEnv = (globalThis as { process?: { env?: Record<string, string | undefined> } })
      .process?.env;
    const fromProc = procEnv?.[key as string];
    if (typeof fromProc === "string" && fromProc.trim() !== "") {
      return fromProc.trim();
    }
  } catch {
    // ignore in restricted runtime
  }
  return "";
}

export async function getSessionSecret(options?: {
  allowEphemeralDev?: boolean;
}): Promise<string | null> {
  const env = await getCloudflareEnv();
  const configured = readEnvValue(env, "AUTH_SESSION_SECRET");
  if (configured.length >= 16) {
    return configured;
  }
  if (options?.allowEphemeralDev) {
    const g = globalThis as unknown as { __wonderlandDevSessionSecret?: string };
    if (!g.__wonderlandDevSessionSecret) {
      g.__wonderlandDevSessionSecret = randomBase64Url(32);
    }
    return g.__wonderlandDevSessionSecret;
  }
  return null;
}

export async function isSessionSecretConfigured(): Promise<boolean> {
  const secret = await getSessionSecret({ allowEphemeralDev: false });
  return Boolean(secret);
}

async function importHmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

export async function signHs256Jwt<T extends { exp: number }>(
  payload: T,
  secret: string
): Promise<string> {
  const headerB64 = utf8ToBase64Url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payloadB64 = utf8ToBase64Url(JSON.stringify(payload));
  const signingInput = `${headerB64}.${payloadB64}`;
  const key = await importHmacKey(secret);
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(signingInput));
  return `${signingInput}.${bytesToBase64Url(new Uint8Array(sig))}`;
}

export async function verifyHs256Jwt<T extends { exp: number }>(
  token: string,
  secret: string
): Promise<T | null> {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  const [headerB64, payloadB64, sigB64] = parts;
  if (!headerB64 || !payloadB64 || !sigB64) return null;

  try {
    const header = JSON.parse(base64UrlToUtf8(headerB64)) as { alg?: string; typ?: string };
    if (header.alg !== "HS256") return null;

    const key = await importHmacKey(secret);
    const sigBytes = base64UrlToBytes(sigB64);
    const sigBuffer = new ArrayBuffer(sigBytes.byteLength);
    new Uint8Array(sigBuffer).set(sigBytes);
    const valid = await crypto.subtle.verify(
      "HMAC",
      key,
      sigBuffer,
      encoder.encode(`${headerB64}.${payloadB64}`)
    );
    if (!valid) return null;

    const payload = JSON.parse(base64UrlToUtf8(payloadB64)) as T;
    const now = Math.floor(Date.now() / 1000);
    if (typeof payload.exp !== "number" || payload.exp <= now) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export async function signMemberSessionToken(input: {
  memberId: string;
  provider: OAuthProvider;
  actorType: "individual_volunteer" | "ngo_organization";
  secret: string;
}): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const payload: SessionJwtPayload = {
    sub: input.memberId,
    prv: input.provider,
    act: input.actorType,
    iat: now,
    exp: now + SESSION_TTL_SECONDS,
    jti: crypto.randomUUID(),
  };
  return signHs256Jwt(payload, input.secret);
}

export async function verifyMemberSessionToken(
  token: string,
  secret: string
): Promise<SessionJwtPayload | null> {
  const payload = await verifyHs256Jwt<SessionJwtPayload>(token, secret);
  if (!payload || typeof payload.sub !== "string" || !payload.sub.startsWith("mem-")) {
    return null;
  }
  return payload;
}

export function isLocalhostUrl(urlStr: string): boolean {
  try {
    const parsed = new URL(urlStr);
    return parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1";
  } catch {
    return false;
  }
}

export function isSecureRequest(request: Request): boolean {
  const forwardedProto = request.headers.get("x-forwarded-proto");
  if (forwardedProto) {
    return forwardedProto.split(",")[0].trim().toLowerCase() === "https";
  }
  try {
    return new URL(request.url).protocol === "https:";
  } catch {
    return true;
  }
}

export function getRequestOrigin(request: Request, env: CloudflareWorkerEnv): string {
  const configuredBase = readEnvValue(env, "AUTH_BASE_URL");
  if (configuredBase) {
    return configuredBase.replace(/\/+$/, "");
  }
  const url = new URL(request.url);
  const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  if (forwardedProto && forwardedHost) {
    return `${forwardedProto}://${forwardedHost}`;
  }
  return url.origin;
}

/**
 * Only allow relative same-origin return paths to prevent open redirects.
 */
export function sanitizeReturnTo(raw: string | null | undefined): string {
  if (!raw || typeof raw !== "string") return "/";
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.includes("\\")) {
    return "/";
  }
  return trimmed.slice(0, 240);
}

export function getSessionCookieOptions(secure: boolean) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}

export function getOAuthStateCookieOptions(secure: boolean) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure,
    path: "/api/v1/auth",
    maxAge: OAUTH_STATE_TTL_SECONDS,
  };
}

export function timingSafeEqualStrings(a: string, b: string): boolean {
  const ab = encoder.encode(a);
  const bb = encoder.encode(b);
  if (ab.length !== bb.length) return false;
  let diff = 0;
  for (let i = 0; i < ab.length; i++) {
    diff |= ab[i] ^ bb[i];
  }
  return diff === 0;
}
