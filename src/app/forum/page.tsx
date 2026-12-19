import type { Metadata } from "next";
import { ForumPageHeader, ForumWorkspace } from "@/components/forum/ForumWorkspace";
import { listForumPosts } from "@/lib/forum/forumService";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Alliance Forum | 聯盟論壇",
  description:
    "Three-column NGO alliance forum supporting structured discussions, scam reports, polls, and playbook co-editing.",
};

export default async function ForumPage() {
  const initialPosts = await listForumPosts();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      <ForumPageHeader />
      <ForumWorkspace initialPosts={initialPosts} />
    </div>
  );
}
