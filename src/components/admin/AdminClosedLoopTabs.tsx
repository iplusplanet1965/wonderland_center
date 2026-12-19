"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Archive,
  CheckCircle2,
  ClipboardCheck,
  Coins,
  ExternalLink,
  Rocket,
  Scale,
  XCircle,
} from "lucide-react";
import { useLocale } from "@/components/i18n/LocaleProvider";

export interface AdminClaimItem {
  claim_id: string;
  template_id: string;
  template_title: string;
  issue_slug: string;
  wp_value: number;
  reputation_points: number;
  actor_id: string;
  actor_type: string;
  actor_display_name: string;
  org_name: string | null;
  status: "claimed" | "submitted" | "under_review" | "approved" | "revision_requested" | "cancelled";
  claim_payload: Record<string, unknown>;
  submission_payload: Record<string, unknown> | null;
  reviewer_notes: string | null;
  ledger_entry_id: string | null;
  claimed_at: string;
  submitted_at: string | null;
  reviewed_at: string | null;
}

export interface AdminProposalItem {
  proposal_id: string;
  proposer_member_id: string;
  proposer_name?: string;
  proposed_slug: string;
  title_zh: string;
  title_en?: string | null;
  pain_point_summary: string;
  initial_action_plan: string;
  status: "deliberating" | "ready_for_review" | "promoted" | "archived";
  weighted_credit_sum: number;
  target_weight_threshold: number;
  promoted_issue_slug?: string | null;
  created_at: string;
}

function formatDate(iso: string | null): string {
  if (!iso) return "—";
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString("zh-TW", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  } catch {
    return iso;
  }
}

export function AdminClaimsPanel({
  claims,
  token,
  onUpdated,
  onUnauthorized,
}: {
  claims: AdminClaimItem[];
  token: string;
  onUpdated: (claimId: string, patch: Partial<AdminClaimItem>) => void;
  onUnauthorized: () => void;
}) {
  const { isEn } = useLocale();
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Record<string, { ok: boolean; msg: string }>>({});

  async function handleClaimAction(claim: AdminClaimItem, action: "approve" | "reject") {
    setBusyId(claim.claim_id);
    setFeedback((prev) => {
      const next = { ...prev };
      delete next[claim.claim_id];
      return next;
    });
    try {
      const resp = await fetch(
        `/api/v1/admin/claims/${encodeURIComponent(claim.claim_id)}/approve`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            action,
            reviewer_notes: (notes[claim.claim_id] ?? "").trim(),
          }),
        }
      );
      const data = (await resp.json()) as {
        ok?: boolean;
        error?: string;
        claim?: { status: AdminClaimItem["status"]; reviewer_notes: string | null; ledger_entry_id: string | null };
        ledger_entry_id?: string | null;
        member_credit_added?: number;
      };
      if (resp.status === 401) {
        onUnauthorized();
        return;
      }
      if (!resp.ok || !data.ok || !data.claim) {
        setFeedback((prev) => ({
          ...prev,
          [claim.claim_id]: {
            ok: false,
            msg: data.error || (isEn ? "Action failed." : "操作失敗，請稍後再試。"),
          },
        }));
        return;
      }

      onUpdated(claim.claim_id, {
        status: data.claim.status,
        reviewer_notes: data.claim.reviewer_notes,
        ledger_entry_id: data.ledger_entry_id ?? data.claim.ledger_entry_id ?? null,
        reviewed_at: new Date().toISOString(),
      });

      const parts: string[] = [];
      if (action === "approve") {
        parts.push(isEn ? "Approved & settled." : "已核准結算。");
        if (data.ledger_entry_id) {
          parts.push(
            isEn
              ? `Ledger entry: ${data.ledger_entry_id}.`
              : `複式帳本憑證：${data.ledger_entry_id}。`
          );
        }
        if ((data.member_credit_added ?? 0) > 0) {
          parts.push(
            isEn
              ? `+${data.member_credit_added} Credit added to member.`
              : `會員治理點數 +${data.member_credit_added} Credit。`
          );
        }
      } else {
        parts.push(isEn ? "Revision requested." : "已退回補件／修訂。");
      }

      setFeedback((prev) => ({
        ...prev,
        [claim.claim_id]: { ok: true, msg: parts.join(" ") },
      }));
    } catch {
      setFeedback((prev) => ({
        ...prev,
        [claim.claim_id]: { ok: false, msg: isEn ? "Network error." : "網路連線錯誤。" },
      }));
    } finally {
      setBusyId(null);
    }
  }

  if (claims.length === 0) {
    return (
      <div className="ngo-card p-10 text-center space-y-2">
        <ClipboardCheck className="w-8 h-8 text-slate-300 mx-auto" />
        <div className="text-sm font-bold text-[var(--color-trust-navy)]">
          {isEn ? "No template claims yet" : "目前尚無 12 任務模板認領紀錄"}
        </div>
        <p className="text-xs text-[var(--color-ink-muted)]">
          {isEn
            ? "Claims submitted from the homepage or /volunteer gallery will appear here for ledger settlement."
            : "來自首頁與 /volunteer 任務牆的認領送件將顯示於此，核准後自動寫入複式帳本與會員 Credit。"}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {claims.map((claim) => {
        const isApproved = claim.status === "approved";
        const isRevision = claim.status === "revision_requested" || claim.status === "cancelled";
        const fb = feedback[claim.claim_id];
        const statusMeta = isApproved
          ? {
              label: isEn ? "Approved & Credited" : "已核准・已入帳",
              cls: "bg-[var(--color-eco-teal-soft)] text-[var(--color-eco-teal-deep)] border border-[var(--color-eco-teal)]/30",
            }
          : isRevision
            ? {
                label: isEn ? "Revision Requested" : "退回修訂",
                cls: "bg-[var(--color-alert-crimson-soft)] text-[var(--color-alert-crimson)] border border-red-200",
              }
            : claim.status === "submitted"
              ? {
                  label: isEn ? "Submitted for Review" : "已交件・待審核",
                  cls: "bg-amber-50 text-amber-800 border border-amber-200",
                }
              : {
                  label: isEn ? "Claimed (In Progress)" : "已認領・執行中",
                  cls: "bg-sky-50 text-sky-800 border border-sky-200",
                };

        return (
          <article key={claim.claim_id} className="ngo-card p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border-subtle)] pb-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-extrabold text-[var(--color-trust-navy)]">
                  {claim.claim_id}
                </span>
                <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${statusMeta.cls}`}>
                  {statusMeta.label}
                </span>
                <span className="rounded-full bg-[var(--color-trust-navy-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--color-trust-navy)]">
                  #{claim.issue_slug}
                </span>
              </div>
              <span className="tabular-nums-strict text-[11px] text-[var(--color-ink-muted)]">
                {formatDate(claim.claimed_at)}
              </span>
            </div>

            <div className="space-y-1">
              <h3 className="text-sm sm:text-base font-extrabold text-[var(--color-trust-navy)]">
                {claim.template_title}
              </h3>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--color-ink-secondary)]">
                <span>
                  <strong className="text-[var(--color-ink-primary)]">{claim.actor_display_name}</strong>
                  {claim.org_name ? ` · ${claim.org_name}` : ""}
                </span>
                <span className="font-mono text-[11px] text-[var(--color-ink-muted)]">
                  {claim.actor_id}
                </span>
                <span className="inline-flex items-center gap-1 font-bold text-[var(--color-eco-teal-deep)] tabular-nums-strict">
                  <Coins className="w-3.5 h-3.5" />+{claim.wp_value} WP / +{claim.reputation_points} Rep
                </span>
              </div>
            </div>

            {claim.submission_payload && Object.keys(claim.submission_payload).length > 0 && (
              <div className="rounded-xl bg-slate-50 border border-[var(--color-border-subtle)] p-3 text-xs space-y-1">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-ink-muted)]">
                  {isEn ? "Submitted Deliverable" : "已回報交付成果"}
                </div>
                <pre className="whitespace-pre-wrap break-words font-sans text-[var(--color-ink-primary)] leading-relaxed">
                  {JSON.stringify(claim.submission_payload, null, 2)}
                </pre>
              </div>
            )}

            {claim.ledger_entry_id && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[var(--color-eco-teal-soft)] border border-[var(--color-eco-teal)]/25 px-3 py-2 text-xs text-[var(--color-eco-teal-deep)]">
                <span className="font-mono font-bold">
                  {isEn ? `Ledger Entry: ${claim.ledger_entry_id}` : `帳本憑證：${claim.ledger_entry_id}`}
                </span>
                <Link
                  href="/points#ledger"
                  className="inline-flex items-center gap-1 font-bold hover:underline"
                >
                  <span>{isEn ? "View Ledger" : "查看公開帳本"}</span>
                  <ExternalLink className="w-3 h-3" />
                </Link>
              </div>
            )}

            {!isApproved && (
              <div className="space-y-2 pt-1">
                <textarea
                  rows={2}
                  value={notes[claim.claim_id] ?? claim.reviewer_notes ?? ""}
                  onChange={(e) => setNotes((p) => ({ ...p, [claim.claim_id]: e.target.value }))}
                  placeholder={
                    isEn ? "Reviewer notes (optional)..." : "審核備註（選填）..."
                  }
                  className="w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 py-2 text-xs"
                />
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <button
                    type="button"
                    disabled={busyId === claim.claim_id}
                    onClick={() => void handleClaimAction(claim, "reject")}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 px-3 py-1.5 text-xs font-bold text-[var(--color-alert-crimson)] cursor-pointer disabled:opacity-60"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>{isEn ? "Request Revision" : "退回修訂"}</span>
                  </button>
                  <button
                    type="button"
                    disabled={busyId === claim.claim_id}
                    onClick={() => void handleClaimAction(claim, "approve")}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-eco-teal)] hover:bg-[var(--color-eco-teal-deep)] px-3.5 py-1.5 text-xs font-bold text-white cursor-pointer disabled:opacity-60"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>
                      {busyId === claim.claim_id
                        ? isEn
                          ? "Settling..."
                          : "結算中..."
                        : isEn
                          ? "Approve & Credit Ledger"
                          : "核准並寫入雙邊帳本"}
                    </span>
                  </button>
                </div>
              </div>
            )}

            {fb && (
              <div
                className={`rounded-lg px-3 py-2 text-xs font-semibold ${
                  fb.ok
                    ? "bg-[var(--color-eco-teal-soft)] text-[var(--color-eco-teal-deep)]"
                    : "bg-[var(--color-alert-crimson-soft)] text-[var(--color-alert-crimson)]"
                }`}
              >
                {fb.msg}
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}

export function AdminProposalsPanel({
  proposals,
  token,
  onUpdated,
  onUnauthorized,
}: {
  proposals: AdminProposalItem[];
  token: string;
  onUpdated: (proposalId: string, patch: Partial<AdminProposalItem>) => void;
  onUnauthorized: () => void;
}) {
  const { isEn } = useLocale();
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Record<string, { ok: boolean; msg: string }>>({});

  async function handleProposalAction(proposal: AdminProposalItem, action: "promote" | "archive") {
    setBusyId(proposal.proposal_id);
    setFeedback((prev) => {
      const next = { ...prev };
      delete next[proposal.proposal_id];
      return next;
    });
    try {
      const resp = await fetch(
        `/api/v1/admin/proposals/${encodeURIComponent(proposal.proposal_id)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            action,
            reviewer_notes: (notes[proposal.proposal_id] ?? "").trim(),
          }),
        }
      );
      const data = (await resp.json()) as {
        ok?: boolean;
        error?: string;
        promoted_issue_slug?: string | null;
        notification?: { status?: string } | null;
      };
      if (resp.status === 401) {
        onUnauthorized();
        return;
      }
      if (!resp.ok || !data.ok) {
        setFeedback((prev) => ({
          ...prev,
          [proposal.proposal_id]: {
            ok: false,
            msg: data.error || (isEn ? "Action failed." : "操作失敗。"),
          },
        }));
        return;
      }

      onUpdated(proposal.proposal_id, {
        status: action === "promote" ? "promoted" : "archived",
        promoted_issue_slug: data.promoted_issue_slug ?? null,
      });

      const msg =
        action === "promote"
          ? isEn
            ? `Promoted to active issue track (${data.promoted_issue_slug ?? "n/a"}).`
            : `已升格為正式議題軌道（${data.promoted_issue_slug ?? "n/a"}）。`
          : isEn
            ? "Proposal archived."
            : "提案已封存。";
      setFeedback((prev) => ({
        ...prev,
        [proposal.proposal_id]: { ok: true, msg },
      }));
    } catch {
      setFeedback((prev) => ({
        ...prev,
        [proposal.proposal_id]: { ok: false, msg: isEn ? "Network error." : "網路連線錯誤。" },
      }));
    } finally {
      setBusyId(null);
    }
  }

  if (proposals.length === 0) {
    return (
      <div className="ngo-card p-10 text-center space-y-2">
        <Scale className="w-8 h-8 text-slate-300 mx-auto" />
        <div className="text-sm font-bold text-[var(--color-trust-navy)]">
          {isEn ? "No issue proposals found" : "目前尚無議題提案"}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {proposals.map((prop) => {
        const pct = Math.min(
          100,
          Math.round((prop.weighted_credit_sum / Math.max(1, prop.target_weight_threshold)) * 100)
        );
        const fb = feedback[prop.proposal_id];
        const statusMeta =
          prop.status === "promoted"
            ? {
                label: isEn ? "Promoted" : "已升格正式議題",
                cls: "bg-[var(--color-eco-teal-soft)] text-[var(--color-eco-teal-deep)] border border-[var(--color-eco-teal)]/30",
              }
            : prop.status === "ready_for_review"
              ? {
                  label: isEn ? "Ready to Promote" : "已達標・待升格",
                  cls: "bg-sky-50 text-sky-800 border border-sky-200",
                }
              : prop.status === "archived"
                ? {
                    label: isEn ? "Archived" : "已封存",
                    cls: "bg-slate-100 text-slate-600 border border-slate-200",
                  }
                : {
                    label: isEn ? "Deliberating" : "連署審議中",
                    cls: "bg-amber-50 text-amber-800 border border-amber-200",
                  };

        return (
          <article key={prop.proposal_id} className="ngo-card p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border-subtle)] pb-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-extrabold text-[var(--color-trust-navy)]">
                  {prop.proposed_slug}
                </span>
                <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${statusMeta.cls}`}>
                  {statusMeta.label}
                </span>
              </div>
              <span className="tabular-nums-strict text-[11px] text-[var(--color-ink-muted)]">
                {formatDate(prop.created_at)}
              </span>
            </div>

            <div className="space-y-1">
              <h3 className="text-sm sm:text-base font-extrabold text-[var(--color-trust-navy)]">
                {isEn && prop.title_en ? prop.title_en : prop.title_zh}
              </h3>
              <p className="text-xs text-[var(--color-ink-secondary)] leading-relaxed">
                {prop.pain_point_summary}
              </p>
              <p className="text-xs text-[var(--color-ink-muted)] leading-relaxed">
                <strong>{isEn ? "Action Plan: " : "行動方案："}</strong>
                {prop.initial_action_plan}
              </p>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] font-semibold text-[var(--color-ink-muted)]">
                <span>
                  {isEn ? "Weighted Support" : "加權支持進度"} ({pct}%)
                </span>
                <span className="tabular-nums-strict text-[var(--color-trust-navy)]">
                  {prop.weighted_credit_sum} / {prop.target_weight_threshold} Credit
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                <div
                  className="h-full bg-[var(--color-eco-teal)] transition-all"
                  style={{ width: `${Math.max(4, pct)}%` }}
                />
              </div>
            </div>

            {prop.promoted_issue_slug && (
              <div className="rounded-lg bg-[var(--color-eco-teal-soft)] border border-[var(--color-eco-teal)]/25 px-3 py-2 text-xs font-bold text-[var(--color-eco-teal-deep)]">
                {isEn
                  ? `Active issue_tracks slug: ${prop.promoted_issue_slug}`
                  : `已建立正式 issue_tracks 軌道：${prop.promoted_issue_slug}`}
              </div>
            )}

            {prop.status !== "promoted" && (
              <div className="space-y-2 pt-1">
                <textarea
                  rows={2}
                  value={notes[prop.proposal_id] ?? ""}
                  onChange={(e) => setNotes((p) => ({ ...p, [prop.proposal_id]: e.target.value }))}
                  placeholder={
                    isEn
                      ? "Decision note (sent to proposer)..."
                      : "升格／封存備註（將寄送給提案人）..."
                  }
                  className="w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 py-2 text-xs"
                />
                <div className="flex flex-wrap items-center justify-end gap-2">
                  {prop.status !== "archived" && (
                    <button
                      type="button"
                      disabled={busyId === prop.proposal_id}
                      onClick={() => void handleProposalAction(prop, "archive")}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 cursor-pointer disabled:opacity-60"
                    >
                      <Archive className="w-3.5 h-3.5" />
                      <span>{isEn ? "Archive" : "封存"}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={busyId === prop.proposal_id}
                    onClick={() => void handleProposalAction(prop, "promote")}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-trust-navy)] hover:bg-[var(--color-trust-navy-deep)] px-3.5 py-1.5 text-xs font-bold text-white cursor-pointer disabled:opacity-60"
                  >
                    <Rocket className="w-3.5 h-3.5" />
                    <span>
                      {busyId === prop.proposal_id
                        ? isEn
                          ? "Promoting..."
                          : "升格中..."
                        : isEn
                          ? "Promote to Issue Track"
                          : "升格為正式議題軌道"}
                    </span>
                  </button>
                </div>
              </div>
            )}

            {fb && (
              <div
                className={`rounded-lg px-3 py-2 text-xs font-semibold ${
                  fb.ok
                    ? "bg-[var(--color-eco-teal-soft)] text-[var(--color-eco-teal-deep)]"
                    : "bg-[var(--color-alert-crimson-soft)] text-[var(--color-alert-crimson)]"
                }`}
              >
                {fb.msg}
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}
