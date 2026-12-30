"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Clock,
  Coins,
  FileUp,
  LogIn,
  Send,
  X,
} from "lucide-react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { getFriendlyRoleLabel, humanizePublicText } from "@/config/plainLanguage";
import type { MemberProfile } from "@/types/governance";
import type {
  DynamicFieldDefinition,
  MemberClaimItem,
  SwarmMetadataRecord,
} from "@/types/template";

interface VolunteerPassportProps {
  claims: MemberClaimItem[];
  member: MemberProfile | null;
  loading: boolean;
  onOpenAuth: () => void;
  onSubmitted: () => Promise<void>;
  roleMap?: Map<string, SwarmMetadataRecord>;
}

const DEFAULT_FALLBACK_SUBMISSION_FIELDS: DynamicFieldDefinition[] = [
  {
    key: "deliverable_summary",
    label: "成果說明（系統會自動隱藏電話與帳號等個資）",
    label_en: "Contribution Summary (Personal details auto-hidden)",
    type: "textarea",
    required: true,
    placeholder: "簡單寫下您完成的提醒重點、觀察或教案連結...",
    placeholder_en: "Briefly describe what you completed...",
  },
  {
    key: "deliverable_url",
    label: "成果連結（如 Google 雲端、Canva 或公開網址，選填）",
    label_en: "Link to Your Work (Optional)",
    type: "url",
    required: false,
    placeholder: "https://...",
    placeholder_en: "https://...",
  },
];

export function VolunteerPassport({
  claims,
  member,
  loading,
  onOpenAuth,
  onSubmitted,
  roleMap,
}: VolunteerPassportProps) {
  const { isEn } = useLocale();
  const [submittingClaim, setSubmittingClaim] = useState<MemberClaimItem | null>(null);
  const [formValues, setFormValues] = useState<Record<string, unknown>>({});
  const [busy, setBusy] = useState(false);
  const [submitErr, setSubmitErr] = useState<string | null>(null);

  const totalMinutes = claims.reduce(
    (sum, c) => sum + (c.estimated_minutes && c.estimated_minutes > 0 ? c.estimated_minutes : 30),
    0
  );
  const totalHours = totalMinutes / 60;
  const verifiedPoints = claims
    .filter((c) => c.status === "approved")
    .reduce((sum, c) => sum + c.wp_value, 0);
  const pendingPoints = claims
    .filter((c) => c.status !== "approved" && c.status !== "cancelled")
    .reduce((sum, c) => sum + c.wp_value, 0);

  function openDeliverableModal(claim: MemberClaimItem) {
    const fields =
      claim.submission_fields && claim.submission_fields.length > 0
        ? claim.submission_fields
        : DEFAULT_FALLBACK_SUBMISSION_FIELDS;
    const defaults: Record<string, unknown> = {};
    for (const f of fields) {
      const existing = claim.submission_payload?.[f.key];
      if (existing !== undefined) defaults[f.key] = existing;
      else if (f.type === "checkbox") defaults[f.key] = false;
      else if (f.type === "multiselect" || f.type === "checklist") defaults[f.key] = [];
      else if (f.type === "select" && f.options?.[0]) defaults[f.key] = f.options[0].value;
      else defaults[f.key] = "";
    }
    setFormValues(defaults);
    setSubmitErr(null);
    setSubmittingClaim(claim);
  }

  async function handleDeliverableSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!submittingClaim) return;
    setBusy(true);
    setSubmitErr(null);
    try {
      const resp = await fetch(
        `/api/v1/claims/${encodeURIComponent(submittingClaim.claim_id)}/submit`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            locale: isEn ? "en" : "zh-TW",
            submission_payload: formValues,
          }),
        }
      );
      const data = (await resp.json()) as {
        ok?: boolean;
        error?: string;
        errors?: string[];
      };
      if (!resp.ok || !data.ok) {
        setSubmitErr(
          data.errors?.join(" · ") ||
            data.error ||
            (isEn ? "Failed to submit deliverable" : "交付送出失敗，請檢查欄位")
        );
        return;
      }
      setSubmittingClaim(null);
      await onSubmitted();
    } catch {
      setSubmitErr(isEn ? "Network error while submitting deliverable" : "網路連線錯誤，請稍後再試");
    } finally {
      setBusy(false);
    }
  }

  const activeFields = submittingClaim
    ? submittingClaim.submission_fields && submittingClaim.submission_fields.length > 0
      ? submittingClaim.submission_fields
      : DEFAULT_FALLBACK_SUBMISSION_FIELDS
    : [];

  return (
    <section
      id="passport"
      aria-labelledby="volunteer-passport-heading"
      className="ngo-card p-6 sm:p-7 space-y-5 border-t-4 border-t-[var(--color-eco-teal)]"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--color-border-subtle)] pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--color-eco-teal-deep)]">
            <Award className="w-4 h-4" />
            Swarm Volunteer Passport
          </span>
          <h2
            id="volunteer-passport-heading"
            className="text-xl font-extrabold text-[var(--color-trust-navy)] mt-0.5"
          >
            {isEn ? "My Swarm Passport & Impact Log" : "我的打詐蜂群護照與交件紀錄"}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-xl bg-slate-100 px-3.5 py-2 text-center">
            <div className="tabular-nums-strict text-lg font-extrabold text-[var(--color-trust-navy)]">
              {totalHours.toFixed(1)} hr
            </div>
            <div className="text-[11px] text-[var(--color-ink-muted)]">
              {isEn ? "Est. Hours" : "預估投入時數"}
            </div>
          </div>
          <div className="rounded-xl bg-[var(--color-eco-teal-soft)] px-3.5 py-2 text-center">
            <div className="tabular-nums-strict text-lg font-extrabold text-[var(--color-eco-teal-deep)]">
              {verifiedPoints} WP
            </div>
            <div className="text-[11px] text-[var(--color-eco-teal-deep)]">
              {isEn ? "Verified WP" : "已核實點數"}
            </div>
          </div>
          <div className="rounded-xl bg-amber-50 px-3.5 py-2 text-center">
            <div className="tabular-nums-strict text-lg font-extrabold text-amber-800">
              +{pendingPoints} WP
            </div>
            <div className="text-[11px] text-amber-800">
              {isEn ? "In Progress" : "進行／審核中"}
            </div>
          </div>
        </div>
      </div>

      {!member ? (
        <div className="rounded-xl border border-dashed border-[var(--color-border-strong)] bg-slate-50/70 p-6 sm:p-8 text-center space-y-3">
          <LogIn className="w-8 h-8 text-[var(--color-trust-navy)] mx-auto" />
          <div className="text-sm font-bold text-[var(--color-trust-navy)]">
            {isEn
              ? "Sign in to access your persisted Swarm Passport"
              : "登入以檢視您的打詐蜂群護照與交件進度"}
          </div>
          <p className="text-xs text-[var(--color-ink-secondary)] max-w-md mx-auto leading-relaxed">
            {isEn
              ? "Sign in free with Google or Microsoft to save your joined anti-fraud actions, online submissions, reviewer feedback, and verified points across devices."
              : "使用 Google 或 Microsoft 帳號免費登入後，您參與過的每一項防詐任務、線上交件紀錄、審核回饋與公益點數都會安全保存並跨裝置同步。"}
          </p>
          <button
            type="button"
            onClick={onOpenAuth}
            className="inline-flex items-center gap-2 rounded-lg bg-[var(--color-trust-navy)] hover:bg-[var(--color-trust-navy-deep)] px-5 py-2.5 text-xs font-bold text-white cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            <span>{isEn ? "Sign in with Google / Microsoft" : "透過 Google / Microsoft 登入"}</span>
          </button>
        </div>
      ) : loading ? (
        <div className="py-8 text-center text-xs text-[var(--color-ink-muted)]">
          {isEn ? "Loading your Volunteer Passport..." : "正在讀取您的義工護照紀錄..."}
        </div>
      ) : claims.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--color-border-subtle)] bg-slate-50/60 p-8 text-center space-y-1.5">
          <div className="text-sm font-bold text-[var(--color-trust-navy)]">
            {isEn ? "No joined actions yet" : "目前尚未加入任何防詐行動任務"}
          </div>
          <p className="text-xs text-[var(--color-ink-muted)]">
            {isEn
              ? "Select any squad and click Join Mission above to start helping."
              : "請於上方選擇適合您的防詐分隊與任務卡，點擊「申請加入」即可開始幫忙。"}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {claims.map((item) => {
            const isApproved = item.status === "approved";
            const isRevision = item.status === "revision_requested";
            const isSubmitted = item.status === "submitted" || item.status === "under_review";
            const badge = isApproved
              ? {
                  cls: "bg-[var(--color-eco-teal-soft)] text-[var(--color-eco-teal-deep)]",
                  label: isEn ? "Verified & Credited" : "已核實入帳",
                }
              : isRevision
                ? {
                    cls: "bg-[var(--color-alert-crimson-soft)] text-[var(--color-alert-crimson)]",
                    label: isEn ? "Revision Requested" : "退回補件／修訂",
                  }
                : isSubmitted
                  ? {
                      cls: "bg-sky-50 text-sky-800",
                      label: isEn ? "Submitted · Reviewing" : "已交件・審核中",
                    }
                  : {
                      cls: "bg-amber-50 text-amber-800",
                      label: isEn ? "Joined · In Progress" : "已加入・進行中",
                    };
            const displayTitle = humanizePublicText(
              isEn && item.template_title_en ? item.template_title_en : item.template_title,
              isEn
            );
            const canSubmit = item.status === "claimed" || item.status === "revision_requested";

            return (
              <div
                key={item.claim_id}
                className="rounded-xl border border-[var(--color-border-subtle)] p-4 flex flex-col gap-3 bg-slate-50/60"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-bold ${badge.cls}`}
                      >
                        {isApproved ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : isRevision ? (
                          <AlertTriangle className="w-3.5 h-3.5" />
                        ) : (
                          <Clock className="w-3.5 h-3.5" />
                        )}
                        {badge.label}
                      </span>
                      {item.swarm_role && (
                        <span className="rounded-full bg-[var(--color-trust-navy-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--color-trust-navy)]">
                          {getFriendlyRoleLabel(item.swarm_role, isEn, roleMap)}
                        </span>
                      )}
                      <span className="font-mono text-[11px] text-[var(--color-ink-muted)]">
                        {item.claim_id}
                      </span>
                      <span className="tabular-nums-strict text-[11px] text-[var(--color-ink-muted)]">
                        · {item.claimed_at.slice(0, 10)}
                      </span>
                    </div>
                    <div className="text-sm font-bold text-[var(--color-ink-primary)]">
                      {displayTitle}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0 text-xs font-bold tabular-nums-strict">
                    <span className="inline-flex items-center gap-1 rounded-full bg-white border border-[var(--color-border-subtle)] px-2.5 py-1 text-[var(--color-eco-teal-deep)]">
                      <Coins className="w-3.5 h-3.5" />+{item.wp_value} WP
                    </span>
                    {canSubmit && (
                      <button
                        type="button"
                        onClick={() => openDeliverableModal(item)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-action-coral)] hover:bg-[var(--color-action-coral-hover)] px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                      >
                        <FileUp className="w-3.5 h-3.5" />
                        <span>
                          {isRevision
                            ? isEn
                              ? "Resubmit Output"
                              : "重新交件"
                            : isEn
                              ? "Submit Output"
                              : "線上交件"}
                        </span>
                      </button>
                    )}
                  </div>
                </div>

                {(item.reviewer_notes || item.ledger_entry_id) && (
                  <div className="rounded-lg bg-white border border-[var(--color-border-subtle)] px-3 py-2 text-xs text-[var(--color-ink-secondary)] space-y-1">
                    {item.reviewer_notes && (
                      <div>
                        <strong className="text-[var(--color-trust-navy)]">
                          {isEn ? "Reviewer Notes: " : "審核回饋："}
                        </strong>
                        {item.reviewer_notes}
                      </div>
                    )}
                    {item.ledger_entry_id && (
                      <div className="font-mono text-[11px] text-[var(--color-eco-teal-deep)]">
                        {isEn ? "Points Receipt: " : "點數入帳編號："}
                        {item.ledger_entry_id}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className="text-right">
        <Link
          href="/points"
          className="text-xs font-bold text-[var(--color-trust-navy)] hover:text-[var(--color-action-coral)] underline"
        >
          {isEn
            ? "View full points history in Points Hub →"
            : "前往公益點數中心查看完整明細 →"}
        </Link>
      </div>

      {/* Deliverable Submission Modal */}
      {submittingClaim && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={isEn ? "Submit Mission Deliverable" : "線上提交任務成果"}
          onClick={() => setSubmittingClaim(null)}
        >
          <form
            onSubmit={handleDeliverableSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl bg-white p-6 space-y-4 shadow-2xl border border-[var(--color-border-subtle)] max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-3 border-b border-[var(--color-border-subtle)] pb-3">
              <div>
                <div className="text-xs font-bold text-[var(--color-eco-teal-deep)] font-mono">
                  {submittingClaim.claim_id}
                </div>
                <h3 className="text-base font-extrabold text-[var(--color-trust-navy)] mt-0.5">
                  {isEn ? "Submit Deliverable" : "線上提交任務成果"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSubmittingClaim(null)}
                className="p-1 rounded-lg hover:bg-slate-100 text-[var(--color-ink-muted)] cursor-pointer"
                aria-label={isEn ? "Close" : "關閉"}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {activeFields.map((field) => {
              const label = isEn && field.label_en ? field.label_en : field.label;
              const placeholder =
                isEn && field.placeholder_en ? field.placeholder_en : field.placeholder;
              const val = formValues[field.key];

              if (field.type === "checkbox") {
                return (
                  <label key={field.key} className="flex items-start gap-2 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(val)}
                      required={field.required}
                      onChange={(e) =>
                        setFormValues((p) => ({ ...p, [field.key]: e.target.checked }))
                      }
                      className="mt-0.5 h-4 w-4 accent-[var(--color-trust-navy)]"
                    />
                    <span>
                      {label}
                      {field.required && <span className="text-red-600 ml-1">*</span>}
                    </span>
                  </label>
                );
              }

              if (field.type === "select") {
                return (
                  <label key={field.key} className="block space-y-1 text-xs font-semibold">
                    <span>
                      {label}
                      {field.required && <span className="text-red-600 ml-1">*</span>}
                    </span>
                    <select
                      value={String(val ?? "")}
                      required={field.required}
                      onChange={(e) =>
                        setFormValues((p) => ({ ...p, [field.key]: e.target.value }))
                      }
                      className="w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 py-2 text-sm font-normal"
                    >
                      {(field.options ?? []).map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {isEn && opt.label_en ? opt.label_en : opt.label}
                        </option>
                      ))}
                    </select>
                  </label>
                );
              }

              if (field.type === "textarea") {
                return (
                  <label key={field.key} className="block space-y-1 text-xs font-semibold">
                    <span>
                      {label}
                      {field.required && <span className="text-red-600 ml-1">*</span>}
                    </span>
                    <textarea
                      rows={4}
                      required={field.required}
                      value={String(val ?? "")}
                      placeholder={placeholder}
                      onChange={(e) =>
                        setFormValues((p) => ({ ...p, [field.key]: e.target.value }))
                      }
                      className="w-full rounded-lg border border-[var(--color-border-strong)] px-3 py-2 text-sm font-normal"
                    />
                  </label>
                );
              }

              return (
                <label key={field.key} className="block space-y-1 text-xs font-semibold">
                  <span>
                    {label}
                    {field.required && <span className="text-red-600 ml-1">*</span>}
                  </span>
                  <input
                    type={
                      field.type === "url"
                        ? "url"
                        : field.type === "number"
                          ? "number"
                          : field.type === "date"
                            ? "date"
                            : "text"
                    }
                    required={field.required}
                    value={String(val ?? "")}
                    placeholder={placeholder}
                    onChange={(e) =>
                      setFormValues((p) => ({ ...p, [field.key]: e.target.value }))
                    }
                    className="w-full rounded-lg border border-[var(--color-border-strong)] px-3 py-2 text-sm font-normal"
                  />
                </label>
              );
            })}

            {submitErr && (
              <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs font-semibold text-red-700">
                {submitErr}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSubmittingClaim(null)}
                className="rounded-lg border border-[var(--color-border-strong)] px-4 py-2 text-xs font-bold text-[var(--color-ink-secondary)] cursor-pointer"
              >
                {isEn ? "Cancel" : "取消"}
              </button>
              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-eco-teal-deep)] hover:opacity-90 disabled:opacity-60 px-4 py-2 text-xs font-bold text-white cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>
                  {busy
                    ? isEn
                      ? "Submitting..."
                      : "送出中..."
                    : isEn
                      ? "Submit for Review"
                      : "送出成果等待審核"}
                </span>
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
