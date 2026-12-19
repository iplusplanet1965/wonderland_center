import { FEATURED_FORUM_THREADS } from "@/config/homeData";
import { getCloudflareEnv, type D1DatabaseLike } from "@/lib/db/cfEnv";
import type { ForumPostType } from "@/types/forum";

export type ForumBoard = "privacy_needs" | "co_action" | "ai_security" | "policy";

export interface ForumReplyItem {
  id: string;
  postId: string;
  authorMemberId?: string;
  authorName: string;
  authorNameEn?: string;
  authorOrg?: string;
  body: string;
  bodyEn?: string;
  createdAt: string;
}

export interface ForumPostItem {
  id: string;
  board: ForumBoard;
  postType: ForumPostType;
  title: string;
  titleEn?: string;
  body: string;
  bodyEn?: string;
  authorMemberId?: string;
  authorName: string;
  authorNameEn?: string;
  authorOrg?: string;
  authorOrgEn?: string;
  tags: string[];
  tagsEn?: string[];
  issueSlug: string;
  bountyPoints?: number;
  verified: boolean;
  pinned: boolean;
  createdAt: string;
  replies: ForumReplyItem[];
}

export const VALID_FORUM_BOARDS: readonly ForumBoard[] = [
  "privacy_needs",
  "co_action",
  "ai_security",
  "policy",
];
export const VALID_FORUM_POST_TYPES: readonly ForumPostType[] = [
  "discussion",
  "scam_report",
  "poll",
  "co_edit",
];

const globalForum = globalThis as unknown as { __wonderlandForumPosts?: ForumPostItem[] };

function buildSeedPosts(): ForumPostItem[] {
  return FEATURED_FORUM_THREADS.map((t) => ({
    id: t.id,
    board: t.board,
    postType: t.postType,
    title: t.title,
    titleEn: t.titleEn,
    body: t.excerpt,
    bodyEn: t.excerptEn,
    authorName: t.authorName,
    authorNameEn: t.authorNameEn,
    authorOrg: t.authorOrg,
    authorOrgEn: t.authorOrgEn,
    tags: t.tags,
    tagsEn: t.tagsEn,
    issueSlug: t.issueSlug,
    bountyPoints: t.bountyPoints,
    verified: t.verified,
    pinned: Boolean(t.pinned),
    createdAt: t.createdAt,
    replies: [
      {
        id: `rep-init-${t.id}`,
        postId: t.id,
        authorName: "水月道場・聯盟秘書處（籌備試點）",
        authorNameEn: "Haven of Hope · Secretariat (Founding Pilot)",
        body: "感謝分享！本串已納入本週聯盟防詐與隱私摘要，提醒回覆請務必維持去識別化原則。",
        bodyEn:
          "Thanks for sharing! This thread has been indexed in this week's alliance threat brief. Please keep all replies strictly de-identified.",
        createdAt: "2026-12-15T12:00:00Z",
      },
    ],
  }));
}

export function getMemoryForumStore(): ForumPostItem[] {
  if (!globalForum.__wonderlandForumPosts) {
    globalForum.__wonderlandForumPosts = buildSeedPosts();
  }
  return globalForum.__wonderlandForumPosts;
}

function safeParseStringArray(raw: unknown): string[] {
  if (typeof raw !== "string") return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

function normalizeBoard(raw: unknown): ForumBoard {
  const s = String(raw ?? "");
  return (VALID_FORUM_BOARDS as readonly string[]).includes(s) ? (s as ForumBoard) : "ai_security";
}

function normalizePostType(raw: unknown): ForumPostType {
  const s = String(raw ?? "");
  return (VALID_FORUM_POST_TYPES as readonly string[]).includes(s)
    ? (s as ForumPostType)
    : "discussion";
}

async function seedForumD1Once(db: D1DatabaseLike): Promise<boolean> {
  try {
    // Use governance_config flag so curated threads are seeded exactly once and
    // any future deletions aren't resurrected on subsequent requests.
    const flag = await db
      .prepare("SELECT config_value FROM governance_config WHERE config_key = 'forum_seed_v2_done'")
      .first<{ config_value: string }>();
    if (flag?.config_value === "1") return true;

    const seeds = buildSeedPosts();
    for (const post of seeds) {
      const legacyBoard = post.board === "privacy_needs" ? "privacy_needs" : "co_action";
      await db
        .prepare(
          `INSERT OR IGNORE INTO forum_posts (id, board, title, body, author_name, pinned, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(
          post.id,
          legacyBoard,
          post.title,
          post.body,
          post.authorName,
          post.pinned ? 1 : 0,
          post.createdAt
        )
        .run();

      await db
        .prepare(
          `INSERT OR IGNORE INTO forum_post_meta
             (post_id, post_type, issue_slug, author_org, tags_json, bounty_points, verified)
           VALUES (?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(
          post.id,
          post.postType,
          post.issueSlug,
          post.authorOrg ?? null,
          JSON.stringify(post.tags),
          post.bountyPoints ?? 0,
          post.verified ? 1 : 0
        )
        .run();

      await db
        .prepare(
          `INSERT OR IGNORE INTO forum_post_ext
             (post_id, board_v2, title_en, body_en, author_member_id, author_name_en, author_org_en, tags_en_json)
           VALUES (?, ?, ?, ?, NULL, ?, ?, ?)`
        )
        .bind(
          post.id,
          post.board,
          post.titleEn ?? null,
          post.bodyEn ?? null,
          post.authorNameEn ?? null,
          post.authorOrgEn ?? null,
          JSON.stringify(post.tagsEn ?? [])
        )
        .run();

      for (const rep of post.replies) {
        await db
          .prepare(
            `INSERT OR IGNORE INTO forum_replies (id, post_id, author_name, body, created_at)
             VALUES (?, ?, ?, ?, ?)`
          )
          .bind(rep.id, rep.postId, rep.authorName, rep.body, rep.createdAt)
          .run();

        await db
          .prepare(
            `INSERT OR IGNORE INTO forum_reply_meta
               (reply_id, author_member_id, author_name_en, author_org, body_en)
             VALUES (?, NULL, ?, NULL, ?)`
          )
          .bind(rep.id, rep.authorNameEn ?? null, rep.bodyEn ?? null)
          .run();
      }
    }

    await db
      .prepare(
        `INSERT OR REPLACE INTO governance_config (config_key, config_value, value_type, description)
         VALUES ('forum_seed_v2_done', '1', 'string', 'Seed flag for curated v2 forum threads')`
      )
      .run();

    return true;
  } catch (err) {
    console.error(
      JSON.stringify({
        event: "forum_d1_seed_failed",
        reason: err instanceof Error ? err.message : "unknown",
      })
    );
    return false;
  }
}

export async function listForumPosts(filters?: {
  board?: string;
  postType?: string;
  issueSlug?: string;
}): Promise<ForumPostItem[]> {
  const env = await getCloudflareEnv();

  if (env.DB) {
    await seedForumD1Once(env.DB);
    try {
      const postRes = await env.DB.prepare(
        `SELECT p.id, p.board, p.title, p.body, p.author_name, p.pinned, p.created_at,
                m.post_type, m.issue_slug, m.author_org, m.tags_json, m.bounty_points, m.verified,
                e.board_v2, e.title_en, e.body_en, e.author_member_id, e.author_name_en, e.author_org_en, e.tags_en_json
         FROM forum_posts p
         LEFT JOIN forum_post_meta m ON m.post_id = p.id
         LEFT JOIN forum_post_ext e ON e.post_id = p.id
         ORDER BY p.pinned DESC, p.created_at DESC
         LIMIT 200`
      ).all<Record<string, unknown>>();

      const replyRes = await env.DB.prepare(
        `SELECT r.id, r.post_id, r.author_name, r.body, r.created_at,
                rm.author_member_id, rm.author_name_en, rm.author_org, rm.body_en
         FROM forum_replies r
         LEFT JOIN forum_reply_meta rm ON rm.reply_id = r.id
         ORDER BY r.created_at ASC
         LIMIT 1000`
      ).all<Record<string, unknown>>();

      const replyMap = new Map<string, ForumReplyItem[]>();
      for (const r of replyRes.results ?? []) {
        const postId = String(r.post_id);
        const item: ForumReplyItem = {
          id: String(r.id),
          postId,
          authorMemberId: r.author_member_id ? String(r.author_member_id) : undefined,
          authorName: String(r.author_name),
          authorNameEn: r.author_name_en ? String(r.author_name_en) : undefined,
          authorOrg: r.author_org ? String(r.author_org) : undefined,
          body: String(r.body),
          bodyEn: r.body_en ? String(r.body_en) : undefined,
          createdAt: String(r.created_at),
        };
        const list = replyMap.get(postId) ?? [];
        list.push(item);
        replyMap.set(postId, list);
      }

      let posts: ForumPostItem[] = (postRes.results ?? []).map((row) => {
        const id = String(row.id);
        const tags = safeParseStringArray(row.tags_json);
        const tagsEn = safeParseStringArray(row.tags_en_json);
        const bounty = Number(row.bounty_points ?? 0);
        return {
          id,
          board: normalizeBoard(row.board_v2 ?? row.board),
          postType: normalizePostType(row.post_type),
          title: String(row.title),
          titleEn: row.title_en ? String(row.title_en) : undefined,
          body: String(row.body),
          bodyEn: row.body_en ? String(row.body_en) : undefined,
          authorMemberId: row.author_member_id ? String(row.author_member_id) : undefined,
          authorName: String(row.author_name),
          authorNameEn: row.author_name_en ? String(row.author_name_en) : undefined,
          authorOrg: row.author_org ? String(row.author_org) : undefined,
          authorOrgEn: row.author_org_en ? String(row.author_org_en) : undefined,
          tags: tags.length > 0 ? tags : ["社群討論"],
          tagsEn: tagsEn.length > 0 ? tagsEn : undefined,
          issueSlug: row.issue_slug ? String(row.issue_slug) : "ai-security-anti-fraud",
          bountyPoints: bounty > 0 ? bounty : undefined,
          verified: Number(row.verified ?? 0) === 1,
          pinned: Number(row.pinned ?? 0) === 1,
          createdAt: String(row.created_at),
          replies: replyMap.get(id) ?? [],
        };
      });

      if (filters?.board && filters.board !== "all") {
        posts = posts.filter((p) => p.board === filters.board);
      }
      if (filters?.postType && filters.postType !== "all") {
        posts = posts.filter((p) => p.postType === filters.postType);
      }
      if (filters?.issueSlug && filters.issueSlug !== "all") {
        posts = posts.filter((p) => p.issueSlug === filters.issueSlug);
      }
      return posts;
    } catch (err) {
      console.error(
        JSON.stringify({
          event: "forum_d1_read_failed",
          reason: err instanceof Error ? err.message : "unknown",
        })
      );
    }
  }

  let posts = [...getMemoryForumStore()];
  if (filters?.board && filters.board !== "all") {
    posts = posts.filter((p) => p.board === filters.board);
  }
  if (filters?.postType && filters.postType !== "all") {
    posts = posts.filter((p) => p.postType === filters.postType);
  }
  if (filters?.issueSlug && filters.issueSlug !== "all") {
    posts = posts.filter((p) => p.issueSlug === filters.issueSlug);
  }
  return posts;
}

export async function createForumPost(post: ForumPostItem): Promise<{ persisted: boolean }> {
  const env = await getCloudflareEnv();
  if (env.DB) {
    try {
      const legacyBoard = post.board === "privacy_needs" ? "privacy_needs" : "co_action";
      const stmts = [
        env.DB.prepare(
          `INSERT INTO forum_posts (id, board, title, body, author_name, pinned, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)`
        ).bind(
          post.id,
          legacyBoard,
          post.title,
          post.body,
          post.authorName,
          post.pinned ? 1 : 0,
          post.createdAt
        ),
        env.DB.prepare(
          `INSERT INTO forum_post_meta
             (post_id, post_type, issue_slug, author_org, tags_json, bounty_points, verified)
           VALUES (?, ?, ?, ?, ?, ?, ?)`
        ).bind(
          post.id,
          post.postType,
          post.issueSlug,
          post.authorOrg ?? null,
          JSON.stringify(post.tags),
          post.bountyPoints ?? 0,
          post.verified ? 1 : 0
        ),
        env.DB.prepare(
          `INSERT INTO forum_post_ext
             (post_id, board_v2, title_en, body_en, author_member_id, author_name_en, author_org_en, tags_en_json)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
        ).bind(
          post.id,
          post.board,
          post.titleEn ?? null,
          post.bodyEn ?? null,
          post.authorMemberId ?? null,
          post.authorNameEn ?? null,
          post.authorOrgEn ?? null,
          JSON.stringify(post.tagsEn ?? [])
        ),
      ];
      if (env.DB.batch) {
        await env.DB.batch(stmts);
      } else {
        for (const s of stmts) await s.run();
      }
      return { persisted: true };
    } catch (err) {
      console.error(
        JSON.stringify({
          event: "forum_d1_write_post_failed",
          postId: post.id,
          reason: err instanceof Error ? err.message : "unknown",
        })
      );
    }
  }

  getMemoryForumStore().unshift(post);
  return { persisted: false };
}

export async function createForumReply(reply: ForumReplyItem): Promise<{
  ok: boolean;
  statusCode: number;
  error?: string;
  persisted?: boolean;
}> {
  const env = await getCloudflareEnv();
  if (env.DB) {
    try {
      const parent = await env.DB.prepare("SELECT id FROM forum_posts WHERE id = ?")
        .bind(reply.postId)
        .first<{ id: string }>();
      if (!parent) {
        return { ok: false, statusCode: 404, error: "Thread not found" };
      }

      const stmts = [
        env.DB.prepare(
          `INSERT INTO forum_replies (id, post_id, author_name, body, created_at)
           VALUES (?, ?, ?, ?, ?)`
        ).bind(reply.id, reply.postId, reply.authorName, reply.body, reply.createdAt),
        env.DB.prepare(
          `INSERT INTO forum_reply_meta
             (reply_id, author_member_id, author_name_en, author_org, body_en)
           VALUES (?, ?, ?, ?, ?)`
        ).bind(
          reply.id,
          reply.authorMemberId ?? null,
          reply.authorNameEn ?? null,
          reply.authorOrg ?? null,
          reply.bodyEn ?? null
        ),
      ];
      if (env.DB.batch) {
        await env.DB.batch(stmts);
      } else {
        for (const s of stmts) await s.run();
      }
      return { ok: true, statusCode: 201, persisted: true };
    } catch (err) {
      console.error(
        JSON.stringify({
          event: "forum_d1_write_reply_failed",
          postId: reply.postId,
          reason: err instanceof Error ? err.message : "unknown",
        })
      );
    }
  }

  const target = getMemoryForumStore().find((p) => p.id === reply.postId);
  if (!target) return { ok: false, statusCode: 404, error: "Thread not found" };
  target.replies.push(reply);
  return { ok: true, statusCode: 201, persisted: false };
}
