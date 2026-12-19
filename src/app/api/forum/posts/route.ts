import { NextResponse } from "next/server";
import { getCurrentSessionMember } from "@/lib/governance/governanceService";
import {
  createForumPost,
  getMemoryForumStore,
  listForumPosts,
  VALID_FORUM_BOARDS,
  VALID_FORUM_POST_TYPES,
  type ForumBoard,
  type ForumPostItem,
  type ForumReplyItem,
} from "@/lib/forum/forumService";
import { sanitizePiiText } from "@/lib/security/piiSanitizer";
import type { ForumPostType } from "@/types/forum";

export type { ForumPostItem, ForumReplyItem };
export const getForumStore = getMemoryForumStore;

export async function GET(request: Request) {
  const url = new URL(request.url);
  const board = url.searchParams.get("board")?.trim() || undefined;
  const postType = url.searchParams.get("type")?.trim() || undefined;
  const issueSlug = url.searchParams.get("issue")?.trim() || undefined;

  const posts = await listForumPosts({ board, postType, issueSlug });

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
    return NextResponse.json({ ok: false, error: "Invalid request payload" }, { status: 400 });
  }

  if (String(body.website ?? "").trim()) {
    return NextResponse.json({ ok: true, post: null }, { status: 201 });
  }

  const locale = body.locale === "en" ? "en" : "zh-TW";
  const member = await getCurrentSessionMember();
  if (!member) {
    return NextResponse.json(
      {
        ok: false,
        error:
          locale === "en"
            ? "Please sign in with Google or Microsoft OAuth before posting."
            : "請先透過 Google 或 Microsoft OAuth 登入會員帳號後再發布貼文。",
      },
      { status: 401, headers: { "cache-control": "no-store" } }
    );
  }

  const boardRaw = String(body.board ?? "ai_security").trim();
  const postTypeRaw = String(body.postType ?? "discussion").trim() as ForumPostType;
  const rawTitle = String(body.title ?? "").trim().slice(0, 120);
  const rawBody = String(body.body ?? "").trim().slice(0, 2000);
  const authorName = member.display_name.slice(0, 60);
  const authorOrg = member.org_name ? member.org_name.slice(0, 80) : undefined;
  const issueSlug = String(body.issueSlug ?? "ai-security-anti-fraud").trim().slice(0, 80);
  const consent = body.consent === true;

  const board: ForumBoard = (VALID_FORUM_BOARDS as readonly string[]).includes(boardRaw)
    ? (boardRaw as ForumBoard)
    : "ai_security";
  const postType: ForumPostType = (VALID_FORUM_POST_TYPES as readonly string[]).includes(
    postTypeRaw
  )
    ? postTypeRaw
    : "discussion";

  if (rawTitle.length < 2) {
    return NextResponse.json(
      {
        ok: false,
        error: locale === "en" ? "Title must be at least 2 characters." : "標題請至少輸入 2 個字",
      },
      { status: 400 }
    );
  }
  if (rawBody.length < 5) {
    return NextResponse.json(
      {
        ok: false,
        error: locale === "en" ? "Body must be at least 5 characters." : "內容請至少輸入 5 個字",
      },
      { status: 400 }
    );
  }
  if (!consent) {
    return NextResponse.json(
      {
        ok: false,
        error:
          locale === "en"
            ? "Please confirm this post omits all personal data."
            : "請確認貼文未包含任何他人個資、病歷或案情細節",
      },
      { status: 400 }
    );
  }

  const sanitizedTitle = sanitizePiiText(rawTitle, locale);
  const sanitizedBody = sanitizePiiText(rawBody, locale);
  const sanitizedAuthor = sanitizePiiText(authorName, locale).sanitizedText;

  const post: ForumPostItem = {
    id: `post-${crypto.randomUUID().slice(0, 8)}`,
    board,
    postType,
    title: sanitizedTitle.sanitizedText,
    titleEn: sanitizedTitle.sanitizedText,
    body: sanitizedBody.sanitizedText,
    bodyEn: sanitizedBody.sanitizedText,
    authorMemberId: member.member_id,
    authorName: sanitizedAuthor,
    authorNameEn: sanitizedAuthor,
    authorOrg,
    authorOrgEn: authorOrg,
    tags: [postType === "scam_report" ? "AI 詐騙通報" : "社群討論"],
    tagsEn: [postType === "scam_report" ? "AI Scam Report" : "Community"],
    issueSlug,
    verified: member.is_verified_ngo,
    pinned: false,
    createdAt: new Date().toISOString(),
    replies: [],
  };

  const writeResult = await createForumPost(post);

  return NextResponse.json(
    {
      ok: true,
      post,
      persisted: writeResult.persisted,
      piiAutoRedacted: sanitizedTitle.hasPii || sanitizedBody.hasPii,
    },
    { status: 201, headers: { "cache-control": "no-store" } }
  );
}
