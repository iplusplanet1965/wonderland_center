import type { Metadata } from "next";
import Link from "next/link";
import { FEATURED_FORUM_THREADS } from "@/config/homeData";

export const metadata: Metadata = {
  title: "聯盟論壇",
  description: "水月道場・希望之園 NGO 聯盟論壇：一般討論、詐騙樣本通報、議題投票與文件共筆。",
};

export default function ForumPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[var(--color-border-subtle)] pb-5">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-eco-teal-deep)]">
            Alliance Forum
          </span>
          <h1 className="text-3xl font-extrabold text-[var(--color-trust-navy)] mt-1">
            聯盟論壇討論廣場
          </h1>
          <p className="text-sm text-[var(--color-ink-secondary)] mt-1">
            Phase 2 將完整啟用三欄式佈局、結構化 4 類型發文器與 D1 即時回覆。
          </p>
        </div>
        <Link
          href="/forum/groups"
          className="rounded-lg border border-[var(--color-trust-navy)] px-4 py-2 text-sm font-bold text-[var(--color-trust-navy)] hover:bg-[var(--color-trust-navy)] hover:text-white transition-colors"
        >
          查看專題工作小組 →
        </Link>
      </div>

      <div className="space-y-3">
        {FEATURED_FORUM_THREADS.map((t) => (
          <div key={t.id} className="ngo-card p-5 space-y-2">
            <h2 className="text-base font-bold text-[var(--color-trust-navy)]">{t.title}</h2>
            <p className="text-sm text-[var(--color-ink-secondary)]">{t.excerpt}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
