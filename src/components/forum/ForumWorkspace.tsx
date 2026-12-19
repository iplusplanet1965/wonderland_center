"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  BadgeCheck,
  Coins,
  Lock,
  MessageSquare,
  Pin,
  Send,
  Users,
} from "lucide-react";
import { PostComposer } from "@/components/forum/PostComposer";
import { ForumGovernancePanel } from "@/components/forum/ForumGovernancePanel";
import { WorkingGroupCard } from "@/components/forum/WorkingGroupCard";
import { useMemberPortal } from "@/components/auth/MemberPortalProvider";
import { useLocale } from "@/components/i18n/LocaleProvider";
import type { ForumPostItem } from "@/app/api/forum/posts/route";
import type { ForumPostType, WorkingGroupSummary } from "@/types/forum";

const BOARDS = [
  { id: "all", label: "全部討論看板", labelEn: "All Boards" },
  { id: "ai_security", label: "AI 資安與防詐情資", labelEn: "AI Security & Threat Intel" },
  { id: "privacy_needs", label: "NGO 隱私保護需求", labelEn: "NGO Privacy Needs" },
  { id: "co_action", label: "公益共創與義工協作", labelEn: "Civic Co-Action" },
  { id: "policy", label: "政策倡議與白皮書", labelEn: "Policy & Whitepapers" },
] as const;

const POST_TYPES: { id: "all" | ForumPostType; label: string; labelEn: string }[] = [
  { id: "all", label: "所有類型", labelEn: "All Types" },
  { id: "discussion", label: "一般討論", labelEn: "Discussion" },
  { id: "scam_report", label: "詐騙樣本通報", labelEn: "Scam Report" },
  { id: "poll", label: "議題投票", labelEn: "Poll" },
  { id: "co_edit", label: "共筆提案", labelEn: "Co-Edit" },
];

const POST_TYPE_BADGE: Record<
  ForumPostType,
  { label: string; labelEn: string; cls: string }
> = {
  discussion: {
    label: "一般討論",
    labelEn: "Discussion",
    cls: "bg-[var(--color-trust-navy-soft)] text-[var(--color-trust-navy)]",
  },
  scam_report: {
    label: "詐騙樣本通報",
    labelEn: "Scam Report",
    cls: "bg-[var(--color-alert-crimson-soft)] text-[var(--color-alert-crimson)]",
  },
  poll: {
    label: "議題投票",
    labelEn: "Poll",
    cls: "bg-[var(--color-action-coral-soft)] text-[var(--color-action-coral)]",
  },
  co_edit: {
    label: "共筆提案",
    labelEn: "Co-Edit",
    cls: "bg-[var(--color-eco-teal-soft)] text-[var(--color-eco-teal-deep)]",
  },
};

const VERIFIED_CONTRIBUTORS = [
  {
    name: "AI 防詐情資實驗室",
    nameEn: "AI Fraud Intel Lab",
    org: "深偽辨識、話術拆解與雙受眾警示",
    orgEn: "Deepfake checks, scam scripts & dual alerts",
    status: "開放申請",
    statusEn: "Open",
  },
  {
    name: "NGO 數位隱私義診團",
    nameEn: "NGO Digital Privacy Clinic",
    org: "DMARC 防偽、表單去識別與權限健檢",
    orgEn: "DMARC, intake redaction & access clinics",
    status: "開放申請",
    statusEn: "Open",
  },
  {
    name: "高齡社區防詐教案組",
    nameEn: "Senior Safety Curriculum Group",
    org: "大字體折頁、家庭通關密語與多語音檔",
    orgEn: "Large-print kits, safe-word cards & audio",
    status: "開放申請",
    statusEn: "Open",
  },
  {
    name: "跨國公民科技共筆組",
    nameEn: "Cross-Border Civic Tech Track",
    org: "多語開源共筆與標準情資格式協作",
    orgEn: "Multilingual playbooks & open schemas",
    status: "開放申請",
    statusEn: "Open",
  },
];

export function ForumPageHeader() {
  const { isEn } = useLocale();
  return (
    <div className="border-b border-[var(--color-border-subtle)] pb-5 space-y-2.5">
      <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-eco-teal-deep)]">
        Alliance Discussion & Threat Intelligence Forum
      </span>
      <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--color-trust-navy)]">
        {isEn ? "Alliance Discussion Plaza" : "聯盟論壇討論廣場"}
      </h1>
      <p className="text-sm text-[var(--color-ink-secondary)] max-w-3xl">
        {isEn
          ? "A structured three-column hub for de-identified scam breakdowns, policy polls, and open playbook co-editing. We welcome mission-aligned volunteers and NGOs—applications open."
          : "採三欄式看板架構，聚焦去識別化防詐拆解、議題投票與指南共筆。我們歡迎理念相同的義工與公益團體加入，接受申請中。"}
      </p>
      <div className="rounded-xl bg-[var(--color-trust-navy-soft)] border border-[var(--color-trust-navy)]/15 px-4 py-2.5 text-xs text-[var(--color-trust-navy)] leading-relaxed max-w-4xl">
        {isEn
          ? "Multi-Channel Community Onboarding: Official communities are rolling out across Facebook, Instagram, YouTube, and X (x.com). Joining a community or signing up online submits your Alliance account application—once approved, you unlock full Forum posting, voting, and Working Group access."
          : "多管道社群導流與帳號機制：聯盟將於 Facebook、Instagram、YouTube 與 X（x.com）陸續推出公開社群；加入社群或線上報名時即可同步申請聯盟帳號，經審核通過後正式加入論壇發文、共筆與工作小組協作。"}
      </div>
    </div>
  );
}

export function WorkingGroupsClient({ groups }: { groups: WorkingGroupSummary[] }) {
  const { isEn } = useLocale();
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <div className="space-y-2 border-b border-[var(--color-border-subtle)] pb-5">
        <Link
          href="/forum"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-trust-navy)] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{isEn ? "Back to Alliance Forum" : "返回聯盟論壇"}</span>
        </Link>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--color-trust-navy)]">
          {isEn ? "Thematic Working Groups" : "專題工作小組（Working Groups）"}
        </h1>
        <p className="text-sm text-[var(--color-ink-secondary)] max-w-3xl">
          {isEn
            ? "Standing cross-organizational teams publishing open anti-fraud threat intelligence, privacy audit tools, and community curricula—with verified impact recorded on our double-entry ledger."
            : "工作小組為本聯盟常設協作單位，每組定期產出開源防詐情資、隱私健檢工具與社區教案，成員貢獻皆記入雙邊點數與不可轉讓聲譽值。"}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {groups.map((group) => (
          <WorkingGroupCard key={group.id} group={group} />
        ))}
      </div>
    </div>
  );
}

export function ForumWorkspace({ initialPosts }: { initialPosts: ForumPostItem[] }) {
  const { locale, isEn } = useLocale();
  const { member, openAuthModal } = useMemberPortal();
  const [posts, setPosts] = useState<ForumPostItem[]>(initialPosts);
  const [selectedBoard, setSelectedBoard] = useState<string>("all");
  const [selectedType, setSelectedType] = useState<"all" | ForumPostType>("all");
  const [onlyVerified, setOnlyVerified] = useState(false);
  const [expandedPostId, setExpandedPostId] = useState<string | null>(initialPosts[0]?.id ?? null);
  const [replyDraft, setReplyDraft] = useState<Record<string, string>>({});
  const [replySending, setReplySending] = useState<string | null>(null);
  const [replyError, setReplyError] = useState<Record<string, string>>({});

  useEffect(() => {
    fetch("/api/forum/posts")
      .then((res) => res.json() as Promise<{ ok?: boolean; posts?: ForumPostItem[] }>)
      .then((data) => {
        if (data.ok && Array.isArray(data.posts)) {
          setPosts(data.posts);
        }
      })
      .catch(() => {});
  }, []);

  const filteredPosts = posts.filter((p) => {
    if (selectedBoard !== "all" && p.board !== selectedBoard) return false;
    if (selectedType !== "all" && p.postType !== selectedType) return false;
    if (onlyVerified && !p.verified) return false;
    return true;
  });

  async function handleReplySubmit(postId: string, e: React.FormEvent) {
    e.preventDefault();
    if (!member) {
      openAuthModal();
      return;
    }
    const text = (replyDraft[postId] ?? "").trim();
    if (text.length < 2) return;
    setReplySending(postId);
    setReplyError((prev) => ({ ...prev, [postId]: "" }));
    try {
      const res = await fetch("/api/forum/replies", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          locale,
          postId,
          body: text,
          consent: true,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        reply?: ForumPostItem["replies"][number];
      };
      if (res.status === 401) {
        openAuthModal();
        setReplyError((prev) => ({
          ...prev,
          [postId]: data.error ?? (isEn ? "Sign-in required to reply." : "請先登入 OAuth 再回覆。"),
        }));
        return;
      }
      if (res.ok && data.ok && data.reply) {
        setPosts((prev) =>
          prev.map((p) =>
            p.id === postId ? { ...p, replies: [...p.replies, data.reply!] } : p
          )
        );
        setReplyDraft((prev) => ({ ...prev, [postId]: "" }));
      } else if (data.error) {
        setReplyError((prev) => ({ ...prev, [postId]: data.error! }));
      }
    } finally {
      setReplySending(null);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left 3 Cols: Boards & Filters */}
      <aside className="lg:col-span-3 space-y-4">
        <div className="ngo-card p-4 space-y-3">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-[var(--color-trust-navy)]">
            {isEn ? "Boards" : "討論看板"}
          </h2>
          <nav className="space-y-1" aria-label={isEn ? "Forum boards" : "論壇看板篩選"}>
            {BOARDS.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setSelectedBoard(b.id)}
                className={`w-full text-left rounded-lg px-3 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                  selectedBoard === b.id
                    ? "bg-[var(--color-trust-navy)] text-white"
                    : "text-[var(--color-ink-secondary)] hover:bg-slate-100"
                }`}
              >
                {isEn ? b.labelEn : b.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="ngo-card p-4 space-y-3">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-[var(--color-trust-navy)]">
            {isEn ? "Post Type & Verification" : "貼文類型與品質篩選"}
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {POST_TYPES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSelectedType(t.id)}
                className={`rounded-full px-3 py-1 text-xs font-bold transition-colors cursor-pointer ${
                  selectedType === t.id
                    ? "bg-[var(--color-eco-teal-deep)] text-white"
                    : "bg-slate-100 text-[var(--color-ink-secondary)] hover:bg-slate-200"
                }`}
              >
                {isEn ? t.labelEn : t.label}
              </button>
            ))}
          </div>

          <label className="flex items-center gap-2 pt-2 border-t border-[var(--color-border-subtle)] text-xs font-semibold text-[var(--color-ink-primary)] cursor-pointer">
            <input
              type="checkbox"
              checked={onlyVerified}
              onChange={(e) => setOnlyVerified(e.target.checked)}
              className="h-4 w-4 accent-[var(--color-eco-teal-deep)]"
            />
            <span>{isEn ? "Verified Analyses Only" : "僅顯示 Verified（已驗證解析）"}</span>
          </label>
        </div>

        <Link
          href="/forum/groups"
          className="ngo-card p-4 flex items-center justify-between gap-2 hover:border-[var(--color-trust-navy)] transition-colors"
        >
          <div className="flex items-center gap-2.5">
            <Users className="w-5 h-5 text-[var(--color-eco-teal)]" />
            <div>
              <div className="text-sm font-bold text-[var(--color-trust-navy)]">
                {isEn ? "Working Groups" : "專題工作小組"}
              </div>
              <div className="text-xs text-[var(--color-ink-muted)]">
                {isEn ? "Join standing cross-org teams" : "加入常設跨組織編組"}
              </div>
            </div>
          </div>
          <span className="text-xs font-bold text-[var(--color-trust-navy)]">→</span>
        </Link>
      </aside>

      {/* Center 6 Cols: Governance Proposals + Composer + Thread Feed */}
      <div className="lg:col-span-6 space-y-4">
        <ForumGovernancePanel />
        <PostComposer onCreated={(newPost) => setPosts((prev) => [newPost, ...prev])} />

        <div className="flex items-center justify-between text-xs text-[var(--color-ink-muted)] px-1">
          <span className="tabular-nums-strict font-semibold">
            {isEn ? `${filteredPosts.length} threads` : `共 ${filteredPosts.length} 則討論串`}
          </span>
          <span>{isEn ? "Sorted by pinned & latest activity" : "預設依置頂與最新回覆排序"}</span>
        </div>

        <div className="space-y-4">
          {filteredPosts.map((post) => {
            const typeMeta = POST_TYPE_BADGE[post.postType];
            const isExpanded = expandedPostId === post.id;
            const tags = isEn ? post.tagsEn ?? post.tags : post.tags;
            const authorOrg = isEn ? post.authorOrgEn ?? post.authorOrg : post.authorOrg;
            return (
              <article key={post.id} className="ngo-card p-5 space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {post.pinned && (
                    <span className="inline-flex items-center gap-1 font-bold text-[var(--color-trust-navy)]">
                      <Pin className="w-3.5 h-3.5" />
                      {isEn ? "Pinned" : "置頂"}
                    </span>
                  )}
                  <span className={`rounded-full px-2.5 py-0.5 font-bold ${typeMeta.cls}`}>
                    {isEn ? typeMeta.labelEn : typeMeta.label}
                  </span>
                  {post.verified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-eco-teal-soft)] text-[var(--color-eco-teal-deep)] px-2.5 py-0.5 font-bold">
                      <BadgeCheck className="w-3.5 h-3.5" />
                      {isEn ? "Verified Analysis" : "Verified 已驗證解析"}
                    </span>
                  )}
                  {post.bountyPoints && (
                    <span className="tabular-nums-strict inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 font-bold text-amber-800 ml-auto">
                      <Coins className="w-3.5 h-3.5" />+{post.bountyPoints} WP
                    </span>
                  )}
                </div>

                <h3 className="text-base sm:text-lg font-bold text-[var(--color-ink-primary)] leading-snug">
                  {isEn ? post.titleEn ?? post.title : post.title}
                </h3>
                <p className="text-sm text-[var(--color-ink-secondary)] leading-relaxed whitespace-pre-line">
                  {isEn ? post.bodyEn ?? post.body : post.body}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--color-border-subtle)] text-xs text-[var(--color-ink-muted)]">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-semibold text-[var(--color-ink-primary)]">
                      {isEn ? post.authorNameEn ?? post.authorName : post.authorName}
                    </span>
                    {authorOrg && <span>· {authorOrg}</span>}
                    {tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setExpandedPostId(isExpanded ? null : post.id)}
                    className="tabular-nums-strict inline-flex items-center gap-1 font-bold text-[var(--color-trust-navy)] hover:text-[var(--color-action-coral)] cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>
                      {isEn ? `${post.replies.length} replies` : `${post.replies.length} 則回覆`}
                    </span>
                  </button>
                </div>

                {isExpanded && (
                  <div className="pt-3 border-t border-[var(--color-border-subtle)] space-y-3">
                    <div className="space-y-2">
                      {post.replies.map((r) => (
                        <div
                          key={r.id}
                          className="rounded-lg bg-slate-50 border border-[var(--color-border-subtle)] p-3 text-xs space-y-1"
                        >
                          <div className="font-bold text-[var(--color-trust-navy)]">
                            {isEn ? r.authorNameEn ?? r.authorName : r.authorName}
                          </div>
                          <p className="text-[var(--color-ink-secondary)] leading-relaxed">
                            {isEn ? r.bodyEn ?? r.body : r.body}
                          </p>
                        </div>
                      ))}
                    </div>

                    {member ? (
                      <form
                        onSubmit={(e) => handleReplySubmit(post.id, e)}
                        className="space-y-1.5"
                      >
                        <div className="flex gap-2 items-center">
                          <input
                            type="text"
                            value={replyDraft[post.id] ?? ""}
                            onChange={(e) =>
                              setReplyDraft((prev) => ({ ...prev, [post.id]: e.target.value }))
                            }
                            placeholder={
                              isEn
                                ? `Reply as ${member.display_name} (de-identified)...`
                                : `以 ${member.display_name} 身分新增去識別化回覆...`
                            }
                            className="flex-1 rounded-lg border border-[var(--color-border-strong)] bg-white px-3 py-2 text-xs"
                          />
                          <button
                            type="submit"
                            disabled={replySending === post.id}
                            className="inline-flex items-center gap-1 rounded-lg bg-[var(--color-trust-navy)] px-3 py-2 text-xs font-bold text-white cursor-pointer"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>{isEn ? "Reply" : "回覆"}</span>
                          </button>
                        </div>
                        {replyError[post.id] && (
                          <div className="text-[11px] font-semibold text-[var(--color-alert-crimson)]">
                            {replyError[post.id]}
                          </div>
                        )}
                      </form>
                    ) : (
                      <div className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 border border-[var(--color-border-subtle)] px-3 py-2 text-xs text-[var(--color-ink-muted)]">
                        <span>
                          {isEn
                            ? "Sign in with Google or Microsoft OAuth to reply."
                            : "請先透過 Google 或 Microsoft OAuth 登入後回覆。"}
                        </span>
                        <button
                          type="button"
                          onClick={openAuthModal}
                          className="rounded-md bg-[var(--color-trust-navy)] px-2.5 py-1 text-[11px] font-bold text-white cursor-pointer shrink-0"
                        >
                          {isEn ? "Sign In" : "登入"}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>

      {/* Right 3 Cols: Verified Leaderboard & De-identification Pledge */}
      <aside className="lg:col-span-3 space-y-4">
        <div className="ngo-card p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-[var(--color-eco-teal-deep)]" />
            <h2 className="text-sm font-extrabold text-[var(--color-trust-navy)]">
              {isEn ? "Working Group Tracks" : "專題工作小組軌道"}
            </h2>
          </div>
          <p className="text-[11px] text-[var(--color-ink-muted)] leading-relaxed">
            {isEn
              ? "Welcome mission-aligned volunteers and NGOs—apply via our site or Facebook, Instagram, YouTube & X communities."
              : "歡迎認同理念的義工與公益團體申請加入，亦可透過 Facebook、IG、YouTube 與 X 社群同步申請論壇帳號。"}
          </p>
          <ul className="space-y-3">
            {VERIFIED_CONTRIBUTORS.map((c, idx) => (
              <li
                key={c.name}
                className="flex items-center justify-between gap-2 text-xs pb-2.5 border-b last:border-b-0 last:pb-0 border-[var(--color-border-subtle)]"
              >
                <div className="min-w-0">
                  <div className="font-bold text-[var(--color-ink-primary)] truncate">
                    {idx + 1}. {isEn ? c.nameEn : c.name}
                  </div>
                  <div className="text-[11px] text-[var(--color-ink-muted)] truncate">
                    {isEn ? c.orgEn : c.org}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className="inline-flex rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                    {isEn ? c.statusEn : c.status}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl bg-[var(--color-trust-navy-soft)] border border-[var(--color-trust-navy)]/15 p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-extrabold text-[var(--color-trust-navy)]">
            <Lock className="w-4 h-4 text-[var(--color-eco-teal-deep)]" />
            <span>{isEn ? "De-Identification Charter" : "去識別化安全討論公約"}</span>
          </div>
          <ul className="space-y-1.5 text-xs text-[var(--color-ink-secondary)] leading-relaxed list-disc pl-4">
            {isEn ? (
              <>
                <li>Never post real names, national IDs, phone numbers, bank accounts, or medical records.</li>
                <li>All posts and replies pass through automatic `piiSanitizer` redaction before storage.</li>
                <li>For active fraud emergencies, use the AI Scam Report Portal or dial local emergency hotlines.</li>
              </>
            ) : (
              <>
                <li>嚴禁張貼真實姓名、身分證字號、手機號碼、銀行帳號或病歷截圖。</li>
                <li>所有發文與回覆皆經 `piiSanitizer` 自動偵測並強制遮罩敏感欄位。</li>
                <li>若發現高急迫性詐騙案，請優先前往「AI 詐騙通報站」或撥打 165。</li>
              </>
            )}
          </ul>
        </div>
      </aside>
    </div>
  );
}
