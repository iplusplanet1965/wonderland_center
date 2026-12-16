import { NextResponse } from "next/server";
import { getCloudflareEnv } from "@/lib/db/cfEnv";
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

  const postId = String(body.post_id ?? body.postId ?? "").trim();
  const rawBody = String(body.body ?? "").trim().slice(0, 1000);
  const authorName =
    String(body.author_name ?? body.authorName ?? "").trim().slice(0, 40) || "匿名夥伴";
  const consent = body.consent === true;

  if (!postId) {
    return NextResponse.json({ ok: false, error: "缺少目標文章編號" }, { status: 400 });
  }
  if (rawBody.length < 2) {
    return NextResponse.json({ ok: false, error: "回覆請至少輸入 2 個字" }, { status: 400 });
  }
  if (!consent) {
    return NextResponse.json(
      { ok: false, error: "請確認回覆未包含任何他人個資或案情細節" },
      { status: 400 }
    );
  }

  const posts = getForumStore();
  const target = posts.find((p) => p.id === postId);
  if (!target) {
    return NextResponse.json({ ok: false, error: "找不到該討論主題" }, { status: 404 });
  }

  const sanitized = sanitizePiiText(rawBody);
  const reply = {
    id: `rep-${crypto.randomUUID().slice(0, 8)}`,
    postId,
    authorName: sanitizePiiText(authorName).sanitizedText,
    body: sanitized.sanitizedText,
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
