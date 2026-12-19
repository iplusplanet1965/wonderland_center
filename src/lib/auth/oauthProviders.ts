import { getCloudflareEnv } from "@/lib/db/cfEnv";
import {
  base64UrlToUtf8,
  getRequestOrigin,
  isSessionSecretConfigured,
  readEnvValue,
} from "@/lib/auth/sessionToken";

export type SupportedOAuthProvider = "google" | "microsoft";

export interface OAuthProviderConfig {
  provider: SupportedOAuthProvider;
  clientId: string;
  clientSecret: string;
  authorizeUrl: string;
  tokenUrl: string;
  userInfoUrl: string;
  redirectUri: string;
  tenantId?: string;
}

export interface VerifiedOAuthIdentity {
  provider: SupportedOAuthProvider;
  subject: string;
  email: string;
  emailVerified: boolean;
  displayName: string;
  picture?: string;
}

export interface OAuthAvailabilityStatus {
  google: boolean;
  microsoft: boolean;
  sessionReady: boolean;
  devMockAllowed: boolean;
}

export function isSupportedOAuthProvider(value: string): value is SupportedOAuthProvider {
  return value === "google" || value === "microsoft";
}

export async function getOAuthAvailability(isLocalhost: boolean): Promise<OAuthAvailabilityStatus> {
  const env = await getCloudflareEnv();
  const sessionReady = await isSessionSecretConfigured();
  const google = Boolean(
    readEnvValue(env, "GOOGLE_CLIENT_ID") && readEnvValue(env, "GOOGLE_CLIENT_SECRET")
  );
  const microsoft = Boolean(
    readEnvValue(env, "MICROSOFT_CLIENT_ID") && readEnvValue(env, "MICROSOFT_CLIENT_SECRET")
  );
  const devMockAllowed =
    isLocalhost && readEnvValue(env, "ALLOW_DEV_MOCK_OAUTH").toLowerCase() === "true";

  return {
    google,
    microsoft,
    sessionReady,
    devMockAllowed,
  };
}

export async function getOAuthProviderConfig(
  provider: SupportedOAuthProvider,
  request: Request
): Promise<OAuthProviderConfig | null> {
  const env = await getCloudflareEnv();
  const origin = getRequestOrigin(request, env);
  const redirectUri = `${origin}/api/v1/auth/oauth/${provider}/callback`;

  if (provider === "google") {
    const clientId = readEnvValue(env, "GOOGLE_CLIENT_ID");
    const clientSecret = readEnvValue(env, "GOOGLE_CLIENT_SECRET");
    if (!clientId || !clientSecret) return null;
    return {
      provider: "google",
      clientId,
      clientSecret,
      authorizeUrl: "https://accounts.google.com/o/oauth2/v2/auth",
      tokenUrl: "https://oauth2.googleapis.com/token",
      userInfoUrl: "https://openidconnect.googleapis.com/v1/userinfo",
      redirectUri,
    };
  }

  const clientId = readEnvValue(env, "MICROSOFT_CLIENT_ID");
  const clientSecret = readEnvValue(env, "MICROSOFT_CLIENT_SECRET");
  if (!clientId || !clientSecret) return null;
  const tenantId = readEnvValue(env, "MICROSOFT_TENANT_ID") || "common";
  return {
    provider: "microsoft",
    clientId,
    clientSecret,
    tenantId,
    authorizeUrl: `https://login.microsoftonline.com/${encodeURIComponent(tenantId)}/oauth2/v2.0/authorize`,
    tokenUrl: `https://login.microsoftonline.com/${encodeURIComponent(tenantId)}/oauth2/v2.0/token`,
    userInfoUrl: "https://graph.microsoft.com/oidc/userinfo",
    redirectUri,
  };
}

export function buildAuthorizeUrl(
  config: OAuthProviderConfig,
  params: {
    state: string;
    codeChallenge: string;
    nonce: string;
  }
): string {
  const url = new URL(config.authorizeUrl);
  url.searchParams.set("client_id", config.clientId);
  url.searchParams.set("redirect_uri", config.redirectUri);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "openid email profile");
  url.searchParams.set("state", params.state);
  url.searchParams.set("nonce", params.nonce);
  url.searchParams.set("code_challenge", params.codeChallenge);
  url.searchParams.set("code_challenge_method", "S256");
  url.searchParams.set("prompt", "select_account");
  if (config.provider === "google") {
    url.searchParams.set("access_type", "online");
    url.searchParams.set("include_granted_scopes", "true");
  } else {
    url.searchParams.set("response_mode", "query");
  }
  return url.toString();
}

function decodeJwtClaimsUnsafe(jwt: string): Record<string, unknown> | null {
  try {
    const parts = jwt.split(".");
    if (parts.length !== 3) return null;
    return JSON.parse(base64UrlToUtf8(parts[1])) as Record<string, unknown>;
  } catch {
    return null;
  }
}

export async function exchangeOAuthCodeForIdentity(
  config: OAuthProviderConfig,
  input: {
    code: string;
    codeVerifier: string;
    expectedNonce: string;
  }
): Promise<VerifiedOAuthIdentity> {
  const form = new URLSearchParams({
    client_id: config.clientId,
    client_secret: config.clientSecret,
    code: input.code,
    code_verifier: input.codeVerifier,
    grant_type: "authorization_code",
    redirect_uri: config.redirectUri,
  });

  const tokenResp = await fetch(config.tokenUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json",
    },
    body: form.toString(),
  });

  if (!tokenResp.ok) {
    throw new Error(`token_exchange_failed_${tokenResp.status}`);
  }

  const tokenJson = (await tokenResp.json()) as {
    access_token?: string;
    id_token?: string;
    error?: string;
  };

  if (!tokenJson.access_token) {
    throw new Error(tokenJson.error || "missing_access_token");
  }

  // Decode id_token claims from the direct TLS token endpoint response (RFC 6749 §3.2)
  // to verify nonce and fallback claims when needed.
  const idClaims = tokenJson.id_token ? decodeJwtClaimsUnsafe(tokenJson.id_token) : null;
  if (idClaims?.nonce && String(idClaims.nonce) !== input.expectedNonce) {
    throw new Error("invalid_oidc_nonce");
  }

  // Fetch authoritative profile from the provider's OIDC UserInfo endpoint
  let userInfo: Record<string, unknown> = {};
  try {
    const uiResp = await fetch(config.userInfoUrl, {
      headers: {
        Authorization: `Bearer ${tokenJson.access_token}`,
        Accept: "application/json",
      },
    });
    if (uiResp.ok) {
      userInfo = (await uiResp.json()) as Record<string, unknown>;
    }
  } catch {
    // Fallback to TLS-retrieved id_token claims below if userinfo call fails
  }

  const rawSub =
    userInfo.sub ?? idClaims?.sub ?? (config.provider === "microsoft" ? idClaims?.oid : undefined);
  const subject = typeof rawSub === "string" && rawSub.trim() ? rawSub.trim() : "";

  const rawEmail =
    userInfo.email ??
    idClaims?.email ??
    (config.provider === "microsoft" ? userInfo.preferred_username ?? idClaims?.preferred_username : undefined);
  const email = typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : "";

  const emailVerified =
    config.provider === "google"
      ? userInfo.email_verified === true || idClaims?.email_verified === true
      : email.includes("@");

  if (!subject) {
    throw new Error("missing_subject");
  }
  if (!email || !email.includes("@")) {
    throw new Error("missing_email");
  }
  if (config.provider === "google" && !emailVerified) {
    throw new Error("email_not_verified");
  }

  const rawName = userInfo.name ?? idClaims?.name ?? userInfo.given_name ?? email.split("@")[0];
  const displayName = String(rawName || "Civic Member").trim().slice(0, 60);
  const picture = typeof userInfo.picture === "string" ? userInfo.picture : undefined;

  return {
    provider: config.provider,
    subject,
    email,
    emailVerified,
    displayName,
    picture,
  };
}
