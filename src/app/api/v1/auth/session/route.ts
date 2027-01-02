import { NextResponse } from "next/server";
import { getOAuthAvailability } from "@/lib/auth/oauthProviders";
import {
  getRequestOrigin,
  getSessionCookieOptions,
  isLocalhostUrl,
  isSecureRequest,
  MEMBER_COOKIE_NAME,
} from "@/lib/auth/sessionToken";
import { getCloudflareEnv } from "@/lib/db/cfEnv";
import { getCurrentSessionMember } from "@/lib/governance/governanceService";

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

/** 會員登入暫停期間，直接登入仍維持關閉。 */
export async function POST() {
  return NextResponse.json(
    {
      ok: false,
      code: "PARTICIPATION_PAUSED",
      error: "Direct POST login is disabled. Member participation is currently paused.",
    },
    { status: 405, headers: { Allow: "GET, DELETE", "Cache-Control": "no-store" } }
  );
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
