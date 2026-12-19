import { NextResponse } from "next/server";
import {
  getCurrentSessionMember,
  updateMemberInterests,
} from "@/lib/governance/governanceService";

export async function PUT(request: Request) {
  const member = await getCurrentSessionMember();
  if (!member) {
    return NextResponse.json({ ok: false, error: "Authentication required" }, { status: 401 });
  }
  let body: { interests?: unknown };
  try {
    body = (await request.json()) as { interests?: unknown };
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const list = Array.isArray(body.interests) ? body.interests.map(String) : [];
  const updated = await updateMemberInterests(member.member_id, list);
  return NextResponse.json({ ok: true, member: updated });
}
