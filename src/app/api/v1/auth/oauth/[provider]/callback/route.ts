import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getCloudflareEnv } from "@/lib/db/cfEnv";
import {
  exchangeOAuthCodeForIdentity,
  getOAuthProviderConfig,
  isSupportedOAuthProvider,
} from "@/lib/auth/oauthProviders";
import {
  getOAuthStateCookieOptions,
  getRequestOrigin,
  getSessionCookieOptions,
  getSessionSecret,
  isLocalhostUrl,
  isSecureRequest,
  MEMBER_COOKIE_NAME,
  OAUTH_STATE_COOKIE_NAME,
  sanitizeReturnTo,
  signMemberSessionToken,
  timingSafeEqualStrings,
  verifyHs256Jwt,
  type OAuthStatePayload,
} from "@/lib/auth/sessionToken";
import { upsertOAuthMember } from "@/lib/governance/governanceService";

function clearStateAndRedirect(
  origin: string,
  returnTo: string,
  secure: boolean,
  params: Record<string, string>
): NextResponse {
  const dest = new URL(returnTo, origin);
  for (const [k, v] of Object.entries(params)) {
    dest.searchParams.set(k, v);
  }
  const resp = NextResponse.redirect(dest.toString(), { status: 302 });
  resp.headers.set("Cache-Control", "no-store");
  resp.cookies.set(OAUTH_STATE_COOKIE_NAME, "", {
    ...getOAuthStateCookieOptions(secure),
    maxAge: 0,
  });
  return resp;
}

export async function GET(
  request: Request,
  context: { params: Promise<{ provider: string }> }
) {
  const { provider } = await context.params;
  const env = await getCloudflareEnv();
  const origin = getRequestOrigin(request, env);
  const secure = isSecureRequest(request);
  const reqUrl = new URL(request.url);

  if (!isSupportedOAuthProvider(provider)) {
    return clearStateAndRedirect(origin, "/", secure, {
      auth: "error",
      reason: "unsupported_provider",
    });
  }

  const secret = await getSessionSecret({ allowEphemeralDev: isLocalhostUrl(origin) });
  if (!secret) {
    return clearStateAndRedirect(origin, "/", secure, {
      auth: "error",
      reason: "missing_session_secret",
    });
  }

  const cookieStore = await cookies();
  const rawStateCookie = cookieStore.get(OAUTH_STATE_COOKIE_NAME)?.value;
  if (!rawStateCookie) {
    return clearStateAndRedirect(origin, "/", secure, {
      auth: "error",
      reason: "missing_oauth_state",
    });
  }

  const statePayload = await verifyHs256Jwt<OAuthStatePayload>(rawStateCookie, secret);
  if (!statePayload || statePayload.provider !== provider) {
    return clearStateAndRedirect(origin, "/", secure, {
      auth: "error",
      reason: "invalid_oauth_state",
    });
  }

  const returnTo = sanitizeReturnTo(statePayload.returnTo);

  const oauthError = reqUrl.searchParams.get("error");
  if (oauthError) {
    return clearStateAndRedirect(origin, returnTo, secure, {
      auth: "error",
      reason: oauthError === "access_denied" ? "cancelled" : "provider_error",
    });
  }

  const returnedState = reqUrl.searchParams.get("state") ?? "";
  const code = reqUrl.searchParams.get("code") ?? "";
  if (!returnedState || !timingSafeEqualStrings(returnedState, statePayload.state)) {
    return clearStateAndRedirect(origin, returnTo, secure, {
      auth: "error",
      reason: "csrf_state_mismatch",
    });
  }
  if (!code) {
    return clearStateAndRedirect(origin, returnTo, secure, {
      auth: "error",
      reason: "missing_auth_code",
    });
  }

  const config = await getOAuthProviderConfig(provider, request);
  if (!config) {
    return clearStateAndRedirect(origin, returnTo, secure, {
      auth: "error",
      reason: `${provider}_not_configured`,
    });
  }

  try {
    const identity = await exchangeOAuthCodeForIdentity(config, {
      code,
      codeVerifier: statePayload.codeVerifier,
      expectedNonce: statePayload.nonce,
    });

    const member = await upsertOAuthMember({
      provider: identity.provider,
      subject: identity.subject,
      email: identity.email,
      displayName: identity.displayName,
      actorType: statePayload.actorType,
      orgName: statePayload.orgName,
    });

    const sessionJwt = await signMemberSessionToken({
      memberId: member.member_id,
      provider: member.oauth_provider,
      actorType: member.actor_type,
      secret,
    });

    const resp = clearStateAndRedirect(origin, returnTo, secure, {
      auth: "ok",
      provider: member.oauth_provider,
    });
    resp.cookies.set(MEMBER_COOKIE_NAME, sessionJwt, getSessionCookieOptions(secure));
    return resp;
  } catch (err) {
    const msg = err instanceof Error ? err.message : "oauth_callback_failed";
    console.error("[oauth-callback-error]", { provider, msg });
    const safeReason = [
      "email_not_verified",
      "missing_email",
      "invalid_oidc_nonce",
      "missing_subject",
    ].includes(msg)
      ? msg
      : "token_exchange_failed";
    return clearStateAndRedirect(origin, returnTo, secure, {
      auth: "error",
      reason: safeReason,
    });
  }
}
