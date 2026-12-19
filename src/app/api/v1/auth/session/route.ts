import { NextResponse } from "next/server";
import {
  getCurrentSessionMember,
  MEMBER_COOKIE_NAME,
  upsertOAuthMember,
} from "@/lib/governance/governanceService";
import type { OAuthProvider } from "@/types/governance";

export async function GET() {
  const member = await getCurrentSessionMember();
  return NextResponse.json({ ok: true, member }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const provider = body.provider as OAuthProvider;
  const email = typeof body.email === "string" ? body.email.trim() : "";
  if (!["google", "microsoft", "email_magic"].includes(provider) || !email.includes("@")) {
    return NextResponse.json(
      { ok: false, error: "Valid OAuth provider and email are required" },
      { status: 400 }
    );
  }

  const member = await upsertOAuthMember({
    provider,
    email,
    displayName: typeof body.display_name === "string" ? body.display_name : undefined,
    actorType:
      body.actor_type === "ngo_organization" ? "ngo_organization" : "individual_volunteer",
    orgName: typeof body.org_name === "string" ? body.org_name : undefined,
  });

  const resp = NextResponse.json({ ok: true, member }, { status: 200 });
  resp.cookies.set(MEMBER_COOKIE_NAME, member.member_id, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return resp;
}

export async function DELETE() {
  const resp = NextResponse.json({ ok: true }, { status: 200 });
  resp.cookies.delete(MEMBER_COOKIE_NAME);
  return resp;
}
