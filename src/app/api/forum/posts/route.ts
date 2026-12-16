import { NextResponse } from "next/server";
import { getCloudflareEnv } from "@/lib/db/cfEnv";
import { sanitizePiiText } from "@/lib/security/piiSanitizer";
import { FEATURED_FORUM_THREADS } from "@/config/homeData";
import type { ForumPostType } from "@/types/forum";

export interface ForumReplyItem {
  id: string;
  postId: string;
  authorName: string;
  body: string;
  createdAt: string;
}

export interface ForumPostItem {
  id: string;
  board: "privacy_needs" | "co_action" | "ai_security" | "policy";
  postType: ForumPostType;
  title: string;
  body: string;
  authorName: string;
  authorOrg?: string;
  tags: string[];
  issueSlug: string;
  bountyPoints?: number;
  verified: boolean;
  pinned: boolean;
  createdAt: string;
  replies: ForumReplyItem[];
}

const VALID_BOARDS = ["privacy_needs", "co_action", "ai_security", "policy"] as const;
const VALID_POST_TYPES: ForumPostType[] = ["discussion", "scam_report", "poll", "co_edit"];

const globalForum = globalThis as unknown as { __wonderlandForumPosts?: ForumPostItem[] };

export function getForumStore(): ForumPostItem[] {
  if (!globalForum.__wonderlandForumPosts) {
    globalForum.__wonderlandForumPosts = FEATURED_FORUM_THREADS.map((t) => ({
      id: t.id,
      board: t.board,
      postType: t.postType,
      title: t.title,
      body: t.excerpt,
      authorName: t.authorName,
      authorOrg: t.authorOrg,
      tags: t.tags,
      issueSlug: t.issueSlug,
      bountyPoints: t.bountyPoints,
      verified: t.verified,
      pinned: Boolean(t.pinned),
      createdAt: t.createdAt,
      replies: [
        {
          id: `rep-init-${t.id}`,
          postId: t.id,
          authorName: "公民資安協防網・值班審核員",
          body: "感謝分享！本串已納入本週聯盟防詐與隱私摘要，提醒回覆請務必維持去識別化原則。",
          createdAt: "2026-12-15T12:00:00Z",
        },
      ],
    }));
  }
  return globalForum.__wonderlandForumPosts;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const board = url.searchParams.get("board")?.trim();
  const postType = url.searchParams.get("type")?.trim();
  const issue = url.searchParams.get("issue")?.trim();

  let posts = [...getForumStore()];
  if (board && board !== "all") {
    posts = posts.filter((p) => p.board === board);
  }
  if (postType && postType !== "all") {
    posts = posts.filter((p) => p.postType === postType);
  }
  if (issue && issue !== "all") {
    posts = posts.filter((p) => p.issueSlug === issue);
  }

  return NextResponse.json(
    { ok: true, posts },
    { status: 200, headers: { "cache-control": "no-store" } }
  );
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "無效的請求格式" }, { status: 400 });
  }

  if (String(body.website ?? "").trim()) {
    return NextResponse.json({ ok: true, post: null }, { status: 201 });
  }

  const boardRaw = String(body.board ?? "ai_security").trim();
  const postTypeRaw = String(body.postType ?? "discussion").trim() as ForumPostType;
  const rawTitle = String(body.title ?? "").trim().slice(0, 120);
  const rawBody = String(body.body ?? "").trim().slice(0, 2000);
  const authorName = String(body.author_name ?? body.authorName ?? "").trim().slice(0, 40) || "匿名夥伴";
  const issueSlug = String(body.issueSlug ?? "ai-security-anti-fraud").trim().slice(0, 80);
  const consent = body.consent === true;

  const board = (VALID_BOARDS as readonly string[]).includes(boardRaw)
    ? (boardRaw as ForumPostItem["board"])
    : "ai_security";
  const postType = VALID_POST_TYPES.includes(postTypeRaw) ? postTypeRaw : "discussion";

  if (rawTitle.length < 2) {
    return NextResponse.json({ ok: false, error: "標題請至少輸入 2 個字" }, { status: 400 });
  }
  if (rawBody.length < 5) {
    return NextResponse.json({ ok: false, error: "內容請至少輸入 5 個字" }, { status: 400 });
  }
  if (!consent) {
    return NextResponse.json(
      { ok: false, error: "請確認貼文未包含任何他人個資、病歷或案情細節" },
      { status: 400 }
    );
  }

  const sanitizedTitle = sanitizePiiText(rawTitle);
  const sanitizedBody = sanitizePiiText(rawBody);

  const post: ForumPostItem = {
    id: `post-${crypto.randomUUID().slice(0, 8)}`,
    board,
    postType,
    title: sanitizedTitle.sanitizedText,
    body: sanitizedBody.sanitizedText,
    authorName: sanitizePiiText(authorName).sanitizedText,
    tags: Array.isArray(body.tags)
      ? body.tags.map((t) => String(t).trim()).filter(Boolean).slice(0, 4)
      : [postType === "scam_report" ? "AI 詐騙通報" : "社群討論"],
    issueSlug,
    verified: false,
    pinned: false,
    createdAt: new Date().toISOString(),
    replies: [],
  };

  getForumStore().unshift(post);

  // Best-effort write to existing production D1 `forum_posts` table
  const env = await getCloudflareEnv();
  if (env.DB) {
    try {
      const legacyBoard = board === "privacy_needs" ? "privacy_needs" : "co_action";
      await env.DB.prepare(
        "INSERT INTO forum_posts (id, board, title, body, author_name, pinned, created_at) VALUES (?, ?, ?, ?, ?, 0, ?)"
      )
        .bind(post.id, legacyBoard, post.title, post.body, post.authorName, post.createdAt)
        .run();
    } catch {
      // Continue cleanly if local D1 table isn't initialized
    }
  }

  return NextResponse.json(
    {
      ok: true,
      post,
      piiAutoRedacted: sanitizedTitle.hasPii || sanitizedBody.hasPii,
    },
    { status: 201, headers: { "cache-control": "no-store" } }
  );
}
