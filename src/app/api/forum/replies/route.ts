import { NextResponse } from "next/server";
import { getCloudflareEnv } from "@/lib/db/cfEnv";
import { getCurrentSessionMember } from "@/lib/governance/governanceService";
import { sanitizePiiText } from "@/lib/security/piiSanitizer";
import { getForumStore } from "@/app/api/forum/posts/route";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "無效的請求格式" }, { status: 400 });
  }

  if (String(body.website ?? "").trim()) {
    return NextResponse.json({ ok: true, reply: null }, { status: 201 });
  }

  const locale = body.locale === "en" ? "en" : "zh-TW";
  const member = await getCurrentSessionMember();
  if (!member) {
    return NextResponse.json(
      {
        ok: false,
        error:
          locale === "en"
            ? "Please sign in with Google or Microsoft OAuth before replying."
            : "請先透過 Google 或 Microsoft OAuth 登入會員帳號後再回覆。",
      },
      { status: 401, headers: { "cache-control": "no-store" } }
    );
  }

  const postId = String(body.post_id ?? body.postId ?? "").trim();
  const rawBody = String(body.body ?? "").trim().slice(0, 1000);
  const authorName = member.display_name.slice(0, 60);
  const authorOrg = member.org_name ? member.org_name.slice(0, 80) : undefined;
  const consent = body.consent === true;

  if (!postId) {
    return NextResponse.json(
      { ok: false, error: locale === "en" ? "Missing target thread ID." : "缺少目標文章編號" },
      { status: 400 }
    );
  }
  if (rawBody.length < 2) {
    return NextResponse.json(
      { ok: false, error: locale === "en" ? "Reply must be at least 2 characters." : "回覆請至少輸入 2 個字" },
      { status: 400 }
    );
  }
  if (!consent) {
    return NextResponse.json(
      {
        ok: false,
        error:
          locale === "en"
            ? "Please confirm this reply omits all personal data."
            : "請確認回覆未包含任何他人個資或案情細節",
      },
      { status: 400 }
    );
  }

  const posts = getForumStore();
  const target = posts.find((p) => p.id === postId);
  if (!target) {
    return NextResponse.json(
      { ok: false, error: locale === "en" ? "Thread not found." : "找不到該討論主題" },
      { status: 404 }
    );
  }

  const sanitized = sanitizePiiText(rawBody, locale);
  const cleanAuthor = sanitizePiiText(authorName, locale).sanitizedText;
  const reply = {
    id: `rep-${crypto.randomUUID().slice(0, 8)}`,
    postId,
    authorMemberId: member.member_id,
    authorName: cleanAuthor,
    authorNameEn: cleanAuthor,
    authorOrg,
    body: sanitized.sanitizedText,
    bodyEn: sanitized.sanitizedText,
    createdAt: new Date().toISOString(),
  };

  target.replies.push(reply);

  const env = await getCloudflareEnv();
  if (env.DB) {
    try {
      await env.DB.prepare(
        "INSERT INTO forum_replies (id, post_id, author_name, body, created_at) VALUES (?, ?, ?, ?, ?)"
      )
        .bind(reply.id, reply.postId, reply.authorName, reply.body, reply.createdAt)
        .run();
    } catch {
      // Fallback cleanly on local unmigrated D1
    }
  }

  return NextResponse.json(
    { ok: true, reply, piiAutoRedacted: sanitized.hasPii },
    { status: 201, headers: { "cache-control": "no-store" } }
  );
}
