"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, FileEdit, MessageSquarePlus, Send, ShieldAlert, Vote } from "lucide-react";
import { sanitizePiiText } from "@/lib/security/piiSanitizer";
import type { ForumPostType } from "@/types/forum";
import type { ForumPostItem } from "@/app/api/forum/posts/route";

const POST_TYPE_OPTIONS: {
  value: ForumPostType;
  label: string;
  hint: string;
  icon: typeof MessageSquarePlus;
}[] = [
  {
    value: "discussion",
    label: "一般討論",
    hint: "實務交流與經驗分享",
    icon: MessageSquarePlus,
  },
  {
    value: "scam_report",
    label: "詐騙樣本通報",
    hint: "去識別話術與破綻分析",
    icon: ShieldAlert,
  },
  {
    value: "poll",
    label: "議題投票",
    hint: "社群優先順序與共識表決",
    icon: Vote,
  },
  {
    value: "co_edit",
    label: "共筆提案",
    hint: "教案、SOP 與白皮書協作",
    icon: FileEdit,
  },
];

export function PostComposer({ onCreated }: { onCreated: (post: ForumPostItem) => void }) {
  const [open, setOpen] = useState(false);
  const [postType, setPostType] = useState<ForumPostType>("discussion");
  const [board, setBoard] = useState<"ai_security" | "privacy_needs" | "co_action" | "policy">(
    "ai_security"
  );
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [authorName, setAuthorName] = useState("");
  const [consent, setConsent] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const piiScan = useMemo(() => sanitizePiiText(`${title}\n${body}`), [title, body]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/forum/posts", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          board,
          postType,
          title,
          body,
          authorName: authorName.trim() || "匿名夥伴",
          consent,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string; post?: ForumPostItem };
      if (!res.ok || !data.ok || !data.post) {
        setError(data.error ?? "發文失敗，請檢查欄位後再試。");
        return;
      }
      onCreated(data.post);
      setTitle("");
      setBody("");
      setOpen(false);
    } catch {
      setError("連線失敗，請稍後再試。");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="ngo-card p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-extrabold text-[var(--color-trust-navy)]">
            發起結構化討論或共筆提案
          </h2>
          <p className="text-xs text-[var(--color-ink-muted)]">
            支援 4 種貼文類型，送出前自動檢查去識別化個資規範。
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="rounded-lg bg-[var(--color-action-coral)] hover:bg-[var(--color-action-coral-hover)] px-4 py-2 text-xs sm:text-sm font-bold text-white cursor-pointer transition-colors"
        >
          {open ? "收合發文器" : "+ 撰寫新貼文"}
        </button>
      </div>

      {open && (
        <form onSubmit={handleSubmit} className="space-y-4 pt-3 border-t border-[var(--color-border-subtle)]">
          {/* 4 Structured Post Types */}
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
                    <span>{opt.label}</span>
                  </div>
                  <div className="text-[11px] opacity-80 mt-0.5">{opt.hint}</div>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1 text-xs font-semibold text-[var(--color-ink-primary)]">
              <span>討論看板</span>
              <select
                value={board}
                onChange={(e) =>
                  setBoard(
                    e.target.value as "ai_security" | "privacy_needs" | "co_action" | "policy"
                  )
                }
                className="w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 py-2 text-sm font-normal"
              >
                <option value="ai_security">AI 資安與防詐情資</option>
                <option value="privacy_needs">NGO 隱私保護需求</option>
                <option value="co_action">公益共創與義工協作</option>
                <option value="policy">政策倡議與白皮書</option>
              </select>
            </label>

            <label className="block space-y-1 text-xs font-semibold text-[var(--color-ink-primary)]">
              <span>發文稱呼（選填）</span>
              <input
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="預設：匿名夥伴"
                maxLength={40}
                className="w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 py-2 text-sm font-normal"
              />
            </label>
          </div>

          <label className="block space-y-1 text-xs font-semibold text-[var(--color-ink-primary)]">
            <span>標題 *</span>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="簡明描述議題、詐騙手法或共筆目的"
              className="w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 py-2 text-sm font-normal"
            />
          </label>

          <label className="block space-y-1 text-xs font-semibold text-[var(--color-ink-primary)]">
            <span>內容（嚴禁包含他人個資或病歷細節）*</span>
            <textarea
              rows={4}
              required
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="補充脈絡、可驗證線索、投票選項或共筆大綱..."
              className="w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 py-2 text-sm font-normal"
            />
          </label>

          {piiScan.hasPii && (
            <div className="rounded-lg border border-[var(--color-alert-crimson)] bg-[var(--color-alert-crimson-soft)] p-3 text-xs text-red-950 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-[var(--color-alert-crimson)] shrink-0 mt-0.5" />
              <span>
                偵測到疑似個資（{piiScan.findings.map((f) => f.label).join("、")}），送出時系統將自動遮罩保護隱私。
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
            <span>我確認本貼文遵守聯盟去識別化討論公約，未揭露任何當事人真實個資。</span>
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
              <span>{submitting ? "發布中..." : "發布貼文"}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
