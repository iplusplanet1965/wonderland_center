import { NextResponse } from "next/server";
import { getMemoryForumStore, listForumPosts, type ForumPostItem, type ForumReplyItem } from "@/lib/forum/forumService";
import { rejectPausedWrite } from "@/lib/pausedParticipation";

export type { ForumPostItem, ForumReplyItem };

export const getForumStore = getMemoryForumStore;

export async function GET(request: Request) {
  const url = new URL(request.url);
  const board = url.searchParams.get("board")?.trim() || undefined;
  const postType = url.searchParams.get("type")?.trim() || undefined;
  const issueSlug = url.searchParams.get("issue")?.trim() || undefined;

  const storedPosts = await listForumPosts({ board, postType, issueSlug });
  // 僅調整公開回應，不修改或刪除資料庫內容。
  const zhContact = /(?:志工|義工)[^。！？\n]*(?:報名|表單)[^。！？\n]*(?:聯絡|聯繫)/;
  const enContact = /volunteer[^.!?\n]*(?:form|registration|sign.?up)[^.!?\n]*contact/i;
  const publicBody = (body: string | undefined) => {
    if (!body) return body;
    if (zhContact.test(body)) {
      const exact = "，或透過上方志工報名表單留下聯絡方式。";
      if (body.includes(exact)) {
        return body.replace(exact, "。目前線上報名尚未開放，志工介紹頁不收集個人資料。");
      }
      return "目前線上報名尚未開放，志工與論壇介紹頁不收集個人資料。";
    }
    if (enContact.test(body)) {
      return "Online registration is not yet open. The volunteer and forum introduction pages do not collect personal data.";
    }
    return body;
  };
  const posts = storedPosts.map((post) => ({
    ...post,
    body: publicBody(post.body) ?? "",
    bodyEn: publicBody(post.bodyEn),
    replies: post.replies.map((reply) => ({
      ...reply,
      body: publicBody(reply.body) ?? "",
      bodyEn: publicBody(reply.bodyEn),
    })),
  }));

  return NextResponse.json(
    { ok: true, posts },
    { status: 200, headers: { "cache-control": "no-store" } }
  );
}

export const POST = rejectPausedWrite;
export const PUT = rejectPausedWrite;
export const PATCH = rejectPausedWrite;
export const DELETE = rejectPausedWrite;
