"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, FileEdit, LogIn, MessageSquarePlus, Send, ShieldAlert, Vote } from "lucide-react";
import { sanitizePiiText } from "@/lib/security/piiSanitizer";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { useMemberPortal } from "@/components/auth/MemberPortalProvider";
import type { ForumPostType } from "@/types/forum";
import type { ForumPostItem } from "@/app/api/forum/posts/route";

const POST_TYPE_OPTIONS: {
  value: ForumPostType;
  label: string;
  labelEn: string;
  hint: string;
  hintEn: string;
  icon: typeof MessageSquarePlus;
}[] = [
  {
    value: "discussion",
    label: "一般討論",
    labelEn: "Discussion",
    hint: "實務交流與經驗分享",
    hintEn: "Field notes & insights",
    icon: MessageSquarePlus,
  },
  {
    value: "scam_report",
    label: "詐騙樣本通報",
    labelEn: "Scam Report",
    hint: "匿名話術與破綻分享",
    hintEn: "Anonymous red flags",
    icon: ShieldAlert,
  },
  {
    value: "poll",
    label: "議題投票",
    labelEn: "Poll",
    hint: "社群優先順序與共識表決",
    hintEn: "Priority & consensus vote",
    icon: Vote,
  },
  {
    value: "co_edit",
    label: "共筆提案",
    labelEn: "Co-Edit",
    hint: "教案、SOP 與白皮書協作",
    hintEn: "SOPs & playbook drafts",
    icon: FileEdit,
  },
];

export function PostComposer({ onCreated }: { onCreated: (post: ForumPostItem) => void }) {
  const { locale, isEn } = useLocale();
  const { member, openAuthModal } = useMemberPortal();
  const [open, setOpen] = useState(false);
  const [postType, setPostType] = useState<ForumPostType>("discussion");
  const [board, setBoard] = useState<"ai_security" | "privacy_needs" | "co_action" | "policy">(
    "ai_security"
  );
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [consent, setConsent] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const piiScan = useMemo(() => sanitizePiiText(`${title}\n${body}`, locale), [title, body, locale]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!member) {
      openAuthModal();
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/forum/posts", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          locale,
          board,
          postType,
          title,
          body,
          consent,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string; post?: ForumPostItem };
      if (res.status === 401) {
        openAuthModal();
        setError(
          data.error ??
            (isEn ? "Please sign in first to publish." : "請先登入會員帳號再發文。")
        );
        return;
      }
      if (!res.ok || !data.ok || !data.post) {
        setError(
          data.error ??
            (isEn ? "Failed to publish post. Please check all fields." : "發文失敗，請檢查欄位後再試。")
        );
        return;
      }
      onCreated(data.post);
      setTitle("");
      setBody("");
      setOpen(false);
    } catch {
      setError(isEn ? "Network error. Please try again later." : "連線失敗，請稍後再試。");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="ngo-card p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-extrabold text-[var(--color-trust-navy)]">
            {isEn ? "Share a Scam Script or Start a Discussion" : "分享可疑話術，或一起討論防詐對策"}
          </h2>
          <p className="text-xs text-[var(--color-ink-muted)]">
            {isEn
              ? "Pick a post type below—personal details like phone numbers are automatically hidden before saving."
              : "可自由選擇討論、通報或投票；送出前系統會自動檢查並隱藏電話與帳號等個資。"}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            if (!member) {
              openAuthModal();
              return;
            }
            setOpen((prev) => !prev);
          }}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-action-coral)] hover:bg-[var(--color-action-coral-hover)] px-4 py-2 text-xs sm:text-sm font-bold text-white cursor-pointer transition-colors"
        >
          {!member ? (
            <>
              <LogIn className="w-3.5 h-3.5" />
              <span>{isEn ? "Sign In to Post" : "登入後發文"}</span>
            </>
          ) : open ? (
            isEn ? "Close Composer" : "收合發文器"
          ) : isEn ? (
            "+ New Post"
          ) : (
            "+ 撰寫新貼文"
          )}
        </button>
      </div>

      {open && (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 pt-3 border-t border-[var(--color-border-subtle)]"
        >
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {POST_TYPE_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const selected = postType === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setPostType(opt.value)}
                  className={`rounded-lg border p-2.5 text-left transition-colors cursor-pointer ${
                    selected
                      ? "border-[var(--color-trust-navy)] bg-[var(--color-trust-navy-soft)] text-[var(--color-trust-navy)]"
                      : "border-[var(--color-border-subtle)] hover:bg-slate-50 text-[var(--color-ink-secondary)]"
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold">
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{isEn ? opt.labelEn : opt.label}</span>
                  </div>
                  <div className="text-[11px] opacity-80 mt-0.5">
                    {isEn ? opt.hintEn : opt.hint}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1 text-xs font-semibold text-[var(--color-ink-primary)]">
              <span>{isEn ? "Discussion Board" : "討論看板"}</span>
              <select
                value={board}
                onChange={(e) =>
                  setBoard(
                    e.target.value as "ai_security" | "privacy_needs" | "co_action" | "policy"
                  )
                }
                className="w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 py-2 text-sm font-normal"
              >
                <option value="ai_security">
                  {isEn ? "AI Security & Threat Intel" : "AI 資安與防詐情資"}
                </option>
                <option value="privacy_needs">
                  {isEn ? "NGO Privacy Protection" : "NGO 隱私保護需求"}
                </option>
                <option value="co_action">
                  {isEn ? "Civic Co-Action & Volunteering" : "公益共創與義工協作"}
                </option>
                <option value="policy">
                  {isEn ? "Policy Advocacy & Whitepapers" : "政策倡議與白皮書"}
                </option>
              </select>
            </label>

            <div className="block space-y-1 text-xs font-semibold text-[var(--color-ink-primary)]">
              <span>{isEn ? "Posting As (Verified Member)" : "發文身分（已驗證會員）"}</span>
              <div className="w-full rounded-lg border border-[var(--color-border-subtle)] bg-slate-50 px-3 py-2 text-sm font-semibold text-[var(--color-trust-navy)] flex items-center justify-between gap-2">
                <span className="truncate">{member?.display_name ?? ""}</span>
                {member && (
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[var(--color-eco-teal-soft)] text-[var(--color-eco-teal-deep)] shrink-0">
                    {member.actor_type === "ngo_organization"
                      ? isEn
                        ? "NGO"
                        : "公益團體"
                      : isEn
                        ? `${member.effective_credit} pts`
                        : `${member.effective_credit} 分`}
                  </span>
                )}
              </div>
            </div>
          </div>

          <label className="block space-y-1 text-xs font-semibold text-[var(--color-ink-primary)]">
            <span>{isEn ? "Title *" : "標題 *"}</span>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                isEn
                  ? "Concise summary of the scam script, question, or guide suggestion"
                  : "簡單說明遇到的詐騙手法、問題或建議"
              }
              className="w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 py-2 text-sm font-normal"
            />
          </label>

          <label className="block space-y-1 text-xs font-semibold text-[var(--color-ink-primary)]">
            <span>
              {isEn
                ? "Body (Never include real personal data or case records) *"
                : "內容（請勿填入真實姓名、電話或帳號）*"}
            </span>
            <textarea
              rows={4}
              required
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder={
                isEn
                  ? "Share what happened, suspicious lines, poll options, or tips to warn others..."
                  : "分享對方說了什麼、可疑的地方，或想提醒大家的防詐經驗..."
              }
              className="w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 py-2 text-sm font-normal"
            />
          </label>

          {piiScan.hasPii && (
            <div className="rounded-lg border border-[var(--color-alert-crimson)] bg-[var(--color-alert-crimson-soft)] p-3 text-xs text-red-950 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-[var(--color-alert-crimson)] shrink-0 mt-0.5" />
              <span>
                {isEn
                  ? `Personal details detected (${piiScan.findings.map((f) => f.labelEn).join(", ")}). They will be automatically hidden before posting.`
                  : `提醒：偵測到疑似個資（${piiScan.findings.map((f) => f.label).join("、")}），送出時系統會自動打碼隱藏保護隱私。`}
              </span>
            </div>
          )}

          <label className="flex items-start gap-2 text-xs text-[var(--color-ink-secondary)] cursor-pointer">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[var(--color-trust-navy)]"
            />
            <span>
              {isEn
                ? "I confirm this post contains no real names, phone numbers, or bank details."
                : "我確認這則內容沒有揭露他人的真實姓名、電話或銀行帳號。"}
            </span>
          </label>

          {error && (
            <div className="text-xs font-bold text-[var(--color-alert-crimson)]">{error}</div>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-trust-navy)] hover:bg-[var(--color-trust-navy-deep)] disabled:opacity-60 px-4 py-2 text-sm font-bold text-white cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>
                {submitting
                  ? isEn
                    ? "Publishing..."
                    : "發布中..."
                  : isEn
                    ? "Publish Post"
                    : "發布貼文"}
              </span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
