import { NextResponse } from "next/server";
import { getOAuthAvailability } from "@/lib/auth/oauthProviders";
import {
  getRequestOrigin,
  getSessionCookieOptions,
  getSessionSecret,
  isLocalhostUrl,
  isSecureRequest,
  MEMBER_COOKIE_NAME,
  signMemberSessionToken,
} from "@/lib/auth/sessionToken";
import { getCloudflareEnv } from "@/lib/db/cfEnv";
import {
  getCurrentSessionMember,
  upsertOAuthMember,
} from "@/lib/governance/governanceService";
import type { OAuthProvider } from "@/types/governance";

export async function GET(request: Request) {
  const env = await getCloudflareEnv();
  const origin = getRequestOrigin(request, env);
  const [member, providers] = await Promise.all([
    getCurrentSessionMember(),
    getOAuthAvailability(isLocalhostUrl(origin)),
  ]);

  return NextResponse.json(
    { ok: true, member, providers },
    { headers: { "Cache-Control": "no-store" } }
  );
}

/**
 * Direct email login is disabled in production to prevent identity spoofing.
 * Real sign-ins go through GET /api/v1/auth/oauth/[provider]/start -> callback.
 * Only localhost with ALLOW_DEV_MOCK_OAUTH=true may use POST for local UI testing.
 */
export async function POST(request: Request) {
  const env = await getCloudflareEnv();
  const origin = getRequestOrigin(request, env);
  const isLocal = isLocalhostUrl(origin);
  const availability = await getOAuthAvailability(isLocal);

  if (!availability.devMockAllowed) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Direct POST login is disabled. Use Google or Microsoft OAuth (/api/v1/auth/oauth/[provider]/start).",
      },
      { status: 405, headers: { Allow: "GET, DELETE", "Cache-Control": "no-store" } }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const provider = body.provider as OAuthProvider;
  const email = typeof body.email === "string" ? body.email.trim() : "";
  if (!["google", "microsoft"].includes(provider) || !email.includes("@")) {
    return NextResponse.json(
      { ok: false, error: "Valid OAuth provider and email are required" },
      { status: 400 }
    );
  }

  const secret = await getSessionSecret({ allowEphemeralDev: true });
  if (!secret) {
    return NextResponse.json({ ok: false, error: "Session secret unavailable" }, { status: 500 });
  }

  const member = await upsertOAuthMember({
    provider,
    subject: `dev:${provider}:${email.toLowerCase()}`,
    email,
    displayName: typeof body.display_name === "string" ? body.display_name : undefined,
    actorType:
      body.actor_type === "ngo_organization" ? "ngo_organization" : "individual_volunteer",
    orgName: typeof body.org_name === "string" ? body.org_name : undefined,
  });

  const token = await signMemberSessionToken({
    memberId: member.member_id,
    provider: member.oauth_provider,
    actorType: member.actor_type,
    secret,
  });

  const resp = NextResponse.json(
    { ok: true, member },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
  resp.cookies.set(MEMBER_COOKIE_NAME, token, getSessionCookieOptions(isSecureRequest(request)));
  return resp;
}

export async function DELETE(request: Request) {
  const resp = NextResponse.json(
    { ok: true },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
  resp.cookies.set(MEMBER_COOKIE_NAME, "", {
    ...getSessionCookieOptions(isSecureRequest(request)),
    maxAge: 0,
  });
  return resp;
}
