import type { Metadata } from "next";
import { ForumWorkspace } from "@/components/forum/ForumWorkspace";
import { getForumStore } from "@/app/api/forum/posts/route";

export const metadata: Metadata = {
  title: "聯盟論壇",
  description:
    "水月道場・希望之園三欄式 NGO 聯盟論壇：支援一般討論、詐騙樣本通報、議題投票與共筆提案。",
};

export default function ForumPage() {
  const initialPosts = getForumStore();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      <div className="border-b border-[var(--color-border-subtle)] pb-5 space-y-1.5">
        <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-eco-teal-deep)]">
          Alliance Discussion & Threat Intelligence Forum
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--color-trust-navy)]">
          聯盟論壇討論廣場
        </h1>
        <p className="text-sm text-[var(--color-ink-secondary)]">
          串聯資安專家、社福前線與跨國志工，以去識別化原則進行防詐拆解、文件共筆與政策表決。
        </p>
      </div>

      <ForumWorkspace initialPosts={initialPosts} />
    </div>
  );
}
