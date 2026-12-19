import { NextResponse } from "next/server";
import { getCloudflareEnv } from "@/lib/db/cfEnv";
import {
  buildAuthorizeUrl,
  getOAuthProviderConfig,
  isSupportedOAuthProvider,
} from "@/lib/auth/oauthProviders";
import {
  getOAuthStateCookieOptions,
  getRequestOrigin,
  getSessionSecret,
  isLocalhostUrl,
  isSecureRequest,
  OAUTH_STATE_COOKIE_NAME,
  OAUTH_STATE_TTL_SECONDS,
  randomBase64Url,
  sanitizeReturnTo,
  sha256Base64Url,
  signHs256Jwt,
  type OAuthStatePayload,
} from "@/lib/auth/sessionToken";

function redirectWithError(
  origin: string,
  returnTo: string,
  reason: string
): NextResponse {
  const dest = new URL(returnTo, origin);
  dest.searchParams.set("auth", "error");
  dest.searchParams.set("reason", reason);
  return NextResponse.redirect(dest.toString(), { status: 302 });
}

export async function GET(
  request: Request,
  context: { params: Promise<{ provider: string }> }
) {
  const { provider } = await context.params;
  const env = await getCloudflareEnv();
  const origin = getRequestOrigin(request, env);
  const reqUrl = new URL(request.url);
  const returnTo = sanitizeReturnTo(reqUrl.searchParams.get("returnTo"));

  if (!isSupportedOAuthProvider(provider)) {
    return redirectWithError(origin, returnTo, "unsupported_provider");
  }

  const secret = await getSessionSecret({ allowEphemeralDev: isLocalhostUrl(origin) });
  if (!secret) {
    return redirectWithError(origin, returnTo, "missing_session_secret");
  }

  const config = await getOAuthProviderConfig(provider, request);
  if (!config) {
    return redirectWithError(origin, returnTo, `${provider}_not_configured`);
  }

  const actorRaw = reqUrl.searchParams.get("actor_type");
  const actorType =
    actorRaw === "ngo_organization" ? "ngo_organization" : "individual_volunteer";
  const orgName = (reqUrl.searchParams.get("org_name") ?? "").trim().slice(0, 80) || undefined;

  const state = randomBase64Url(24);
  const nonce = randomBase64Url(24);
  const codeVerifier = randomBase64Url(48);
  const codeChallenge = await sha256Base64Url(codeVerifier);

  const statePayload: OAuthStatePayload = {
    provider,
    state,
    codeVerifier,
    nonce,
    actorType,
    orgName,
    returnTo,
    exp: Math.floor(Date.now() / 1000) + OAUTH_STATE_TTL_SECONDS,
  };

  const signedState = await signHs256Jwt(statePayload, secret);
  const authorizeUrl = buildAuthorizeUrl(config, { state, codeChallenge, nonce });

  const resp = NextResponse.redirect(authorizeUrl, { status: 302 });
  resp.headers.set("Cache-Control", "no-store");
  resp.cookies.set(
    OAUTH_STATE_COOKIE_NAME,
    signedState,
    getOAuthStateCookieOptions(isSecureRequest(request))
  );
  return resp;
}
