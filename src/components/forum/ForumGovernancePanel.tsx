"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, PlusCircle, Scale } from "lucide-react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { useMemberPortal } from "@/components/auth/MemberPortalProvider";
import {
  DEFAULT_GOVERNANCE_CONFIG,
  SEED_ISSUE_PROPOSALS,
} from "@/config/governanceSeedData";
import type { GovernanceConfigMap, IssueProposalRecord } from "@/types/governance";

export function ForumGovernancePanel() {
  const { isEn } = useLocale();
  const { member, openAuthModal, openIntakeModal } = useMemberPortal();
  const [config, setConfig] = useState<GovernanceConfigMap>(DEFAULT_GOVERNANCE_CONFIG);
  const [proposals, setProposals] = useState<IssueProposalRecord[]>(SEED_ISSUE_PROPOSALS);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadProposals = useCallback(async () => {
    try {
      const resp = await fetch("/api/v1/governance/proposals", { cache: "no-store" });
      if (resp.ok) {
        const data = (await resp.json()) as {
          config?: GovernanceConfigMap;
          proposals?: IssueProposalRecord[];
        };
        if (data.config) setConfig(data.config);
        if (data.proposals) setProposals(data.proposals);
      }
    } catch {
      // keep initial seed fallback
    }
  }, []);

  useEffect(() => {
    void loadProposals();
  }, [loadProposals, member?.member_id]);

  async function handleEndorse(proposalId: string) {
    if (!member) {
      openAuthModal();
      return;
    }
    setBusyId(proposalId);
    setFeedback(null);
    try {
      const resp = await fetch(
        `/api/v1/governance/proposals/${encodeURIComponent(proposalId)}/endorse`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ locale: isEn ? "en" : "zh-TW" }),
        }
      );
      const data = (await resp.json()) as {
        ok?: boolean;
        error?: string;
        proposal?: IssueProposalRecord;
      };
      if (!resp.ok || !data.ok || !data.proposal) {
        setFeedback(data.error || (isEn ? "Endorsement failed" : "連署失敗"));
        return;
      }
      setProposals((prev) =>
        prev.map((p) => (p.proposal_id === data.proposal!.proposal_id ? data.proposal! : p))
      );
    } catch {
      setFeedback(isEn ? "Network error" : "網路連線錯誤");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section
      aria-label={isEn ? "Credit-weighted issue proposals" : "貢獻度加權新議題提案"}
      className="ngo-card p-5 space-y-4 border-l-4 border-l-[var(--color-eco-teal)]"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--color-eco-teal-deep)]">
            <Scale className="w-4 h-4" />
            <span>
              {isEn
                ? "Credit-Weighted Issue Governance"
                : "貢獻度加權新議題提案與連署"}
            </span>
          </div>
          <p className="text-xs text-[var(--color-ink-muted)] mt-0.5">
            {isEn
              ? `Reach ${config.min_credit_to_propose} Trust pts to propose a new topic · ${config.min_credit_to_endorse} pts to endorse`
              : `累積滿 ${config.min_credit_to_propose} 榮譽積分即可發起新議題 · 滿 ${config.min_credit_to_endorse} 分即可參與連署支持`}
          </p>
        </div>

        <button
          type="button"
          onClick={() => openIntakeModal("issue_proposal")}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-trust-navy)] hover:bg-[var(--color-trust-navy-deep)] px-3.5 py-2 text-xs font-bold text-white transition-colors cursor-pointer shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          <span>{isEn ? "Propose New Issue" : "發起新議題提案"}</span>
        </button>
      </div>

      {feedback && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
          {feedback}
        </div>
      )}

      <div className="space-y-3">
        {proposals.map((prop) => {
          const pct = Math.min(
            100,
            Math.round((prop.weighted_credit_sum / Math.max(1, prop.target_weight_threshold)) * 100)
          );
          const ready = prop.status === "ready_for_review" || prop.status === "promoted";
          return (
            <div
              key={prop.proposal_id}
              className="rounded-xl bg-slate-50 border border-[var(--color-border-subtle)] p-4 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-[var(--color-trust-navy)]">
                  {isEn && prop.title_en ? prop.title_en : prop.title_zh}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    ready
                      ? "bg-[var(--color-eco-teal-soft)] text-[var(--color-eco-teal-deep)]"
                      : "bg-amber-50 text-amber-800 border border-amber-200"
                  }`}
                >
                  {ready
                    ? isEn
                      ? "Ready for Review"
                      : "已達標・待升格複核"
                    : isEn
                      ? "Deliberating"
                      : "論壇連署審議中"}
                </span>
              </div>

              <p className="text-xs text-[var(--color-ink-secondary)] leading-relaxed">
                {prop.pain_point_summary}
              </p>

              {/* Credit-Weighted Progress Bar */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px] font-semibold text-[var(--color-ink-muted)]">
                  <span>
                    {isEn ? "Weighted Support Progress" : "總支持權重進度"} ({pct}%)
                  </span>
                  <span className="tabular-nums-strict text-[var(--color-trust-navy)]">
                    {prop.weighted_credit_sum} / {prop.target_weight_threshold}{" "}
                    {isEn ? "pts" : "分"}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className="h-full bg-[var(--color-eco-teal)] transition-all"
                    style={{ width: `${Math.max(4, pct)}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="text-[11px] text-[var(--color-ink-muted)]">
                  {isEn ? `Proposer: ${prop.proposer_name ?? "Member"}` : `提案者：${prop.proposer_name ?? "會員"}`}
                </span>
                <button
                  type="button"
                  disabled={prop.endorsed_by_me || busyId === prop.proposal_id}
                  onClick={() => void handleEndorse(prop.proposal_id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                    prop.endorsed_by_me
                      ? "bg-[var(--color-eco-teal-soft)] text-[var(--color-eco-teal-deep)] cursor-default"
                      : "bg-[var(--color-eco-teal)] hover:bg-[var(--color-eco-teal-deep)] text-white"
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>
                    {prop.endorsed_by_me
                      ? isEn
                        ? "Endorsed"
                        : "已貢獻連署"
                      : isEn
                        ? "Endorse with My Credit"
                        : "以我的貢獻權重連署"}
                  </span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
