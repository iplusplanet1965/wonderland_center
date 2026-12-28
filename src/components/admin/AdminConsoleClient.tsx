"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  ClipboardCheck,
  CloudCog,
  Eye,
  EyeOff,
  FileText,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  RefreshCw,
  Scale,
  Search,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import {
  AdminClaimsPanel,
  AdminProposalsPanel,
  type AdminClaimItem,
  type AdminProposalItem,
} from "@/components/admin/AdminClosedLoopTabs";
import { AdminSharePointTab } from "@/components/admin/AdminSharePointTab";
import { useLocale } from "@/components/i18n/LocaleProvider";

interface IntakeSubmissionItem {
  submission_id: string;
  tracking_code: string;
  form_key: "individual_join" | "ngo_onboarding" | "issue_proposal";
  approval_status: "pending" | "in_forum_review" | "approved" | "needs_info" | "rejected";
  reviewer_notes: string | null;
  member_id: string | null;
  member_email: string | null;
  member_name: string | null;
  member_actor_type: string | null;
  payload: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

interface ReviewActionOutcome {
  ok: boolean;
  message: string;
}

const FORM_OPTIONS = [
  { value: "", zh: "全部表單", en: "All Forms" },
  { value: "ngo_onboarding", zh: "NGO 整團進駐", en: "NGO Onboarding" },
  { value: "individual_join", zh: "個人義工加入", en: "Individual Join" },
  { value: "issue_proposal", zh: "新議題提案", en: "Issue Proposal" },
] as const;

const STATUS_OPTIONS = [
  { value: "", zh: "全部狀態", en: "All Statuses" },
  { value: "pending", zh: "待審核", en: "Pending" },
  { value: "in_forum_review", zh: "論壇審議中", en: "In Forum Review" },
  { value: "approved", zh: "已核准", en: "Approved" },
  { value: "needs_info", zh: "需補件", en: "Needs Info" },
  { value: "rejected", zh: "未通過", en: "Rejected" },
] as const;

function getStatusBadgeMeta(status: IntakeSubmissionItem["approval_status"]) {
  switch (status) {
    case "approved":
      return {
        zh: "已核准",
        en: "Approved",
        cls: "bg-[var(--color-eco-teal-soft)] text-[var(--color-eco-teal-deep)] border border-[var(--color-eco-teal)]/30",
      };
    case "in_forum_review":
      return {
        zh: "論壇審議中",
        en: "In Forum Review",
        cls: "bg-sky-50 text-sky-800 border border-sky-200",
      };
    case "needs_info":
      return {
        zh: "需補件",
        en: "Needs Info",
        cls: "bg-amber-50 text-amber-800 border border-amber-200",
      };
    case "rejected":
      return {
        zh: "未通過",
        en: "Rejected",
        cls: "bg-[var(--color-alert-crimson-soft)] text-[var(--color-alert-crimson)] border border-red-200",
      };
    default:
      return {
        zh: "待審核",
        en: "Pending",
        cls: "bg-slate-100 text-slate-700 border border-slate-200",
      };
  }
}

function getFormLabel(formKey: IntakeSubmissionItem["form_key"], isEn: boolean) {
  if (formKey === "ngo_onboarding") return isEn ? "NGO Onboarding" : "NGO 整團進駐";
  if (formKey === "individual_join") return isEn ? "Individual Join" : "個人義工加入";
  return isEn ? "Issue Proposal" : "新議題提案";
}

function formatPayloadValue(value: unknown): string {
  if (Array.isArray(value)) return value.map(String).join("、");
  if (typeof value === "boolean") return value ? "✓" : "—";
  if (value === null || value === undefined) return "—";
  return String(value);
}

function formatTimestamp(iso: string): string {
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

export function AdminConsoleClient() {
  const { isEn } = useLocale();

  // Keep admin token strictly in React memory (never written to URL, cookies, or localStorage)
  const [tokenInput, setTokenInput] = useState("");
  const [activeToken, setActiveToken] = useState<string | null>(null);
  const [showToken, setShowToken] = useState(false);

  const [activeTab, setActiveTab] = useState<"intake" | "claims" | "proposals" | "templates_sync">("intake");
  const [submissions, setSubmissions] = useState<IntakeSubmissionItem[]>([]);
  const [claims, setClaims] = useState<AdminClaimItem[]>([]);
  const [proposals, setProposals] = useState<AdminProposalItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [formFilter, setFormFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [rowFeedback, setRowFeedback] = useState<Record<string, ReviewActionOutcome>>({});

  const fetchSubmissions = useCallback(
    async (token: string, opts?: { formKey?: string; status?: string }) => {
      setLoading(true);
      setAuthError(null);
      try {
        const qs = new URLSearchParams({ limit: "100" });
        if (opts?.formKey) qs.set("form_key", opts.formKey);
        if (opts?.status) qs.set("status", opts.status);

        const [resp, claimsResp, propResp] = await Promise.all([
          fetch(`/api/v1/admin/intake?${qs.toString()}`, {
            headers: { Authorization: `Bearer ${token}` },
            cache: "no-store",
          }),
          fetch(`/api/v1/admin/claims?limit=100`, {
            headers: { Authorization: `Bearer ${token}` },
            cache: "no-store",
          }),
          fetch(`/api/v1/admin/proposals`, {
            headers: { Authorization: `Bearer ${token}` },
            cache: "no-store",
          }),
        ]);
        const data = (await resp.json()) as {
          ok?: boolean;
          error?: string;
          submissions?: IntakeSubmissionItem[];
        };

        if (resp.status === 401 || resp.status === 403) {
          setActiveToken(null);
          setAuthError(
            isEn
              ? "Invalid ADMIN_API_TOKEN. Access denied."
              : "ADMIN_API_TOKEN 驗證失敗，請確認 Token 是否正確。"
          );
          return false;
        }
        if (!resp.ok || !data.ok) {
          setAuthError(
            data.error ||
              (isEn ? "Failed to load submissions." : "讀取申請案件失敗，請稍後再試。")
          );
          return false;
        }

        const list = data.submissions ?? [];
        setSubmissions(list);
        if (claimsResp.ok) {
          const cData = (await claimsResp.json()) as { claims?: AdminClaimItem[] };
          if (Array.isArray(cData.claims)) setClaims(cData.claims);
        }
        if (propResp.ok) {
          const pData = (await propResp.json()) as { proposals?: AdminProposalItem[] };
          if (Array.isArray(pData.proposals)) setProposals(pData.proposals);
        }
        setNotesDraft((prev) => {
          const next = { ...prev };
          for (const item of list) {
            if (next[item.submission_id] === undefined) {
              next[item.submission_id] = item.reviewer_notes ?? "";
            }
          }
          return next;
        });
        setActiveToken(token);
        return true;
      } catch {
        setAuthError(isEn ? "Network error. Please retry." : "網路連線異常，請稍後再試。");
        return false;
      } finally {
        setLoading(false);
      }
    },
    [isEn]
  );

  async function handleUnlock(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = tokenInput.trim();
    if (!cleaned) return;
    await fetchSubmissions(cleaned, { formKey: formFilter, status: statusFilter });
  }

  function handleLockAndClear() {
    setActiveToken(null);
    setTokenInput("");
    setSubmissions([]);
    setClaims([]);
    setProposals([]);
    setNotesDraft({});
    setRowFeedback({});
    setAuthError(null);
  }

  async function handleFilterChange(nextForm: string, nextStatus: string) {
    setFormFilter(nextForm);
    setStatusFilter(nextStatus);
    if (activeToken) {
      await fetchSubmissions(activeToken, { formKey: nextForm, status: nextStatus });
    }
  }

  async function handleReviewAction(
    item: IntakeSubmissionItem,
    newStatus: "approved" | "needs_info" | "rejected"
  ) {
    if (!activeToken) return;
    setReviewingId(item.submission_id);
    setRowFeedback((prev) => {
      const copy = { ...prev };
      delete copy[item.submission_id];
      return copy;
    });

    try {
      const notes = (notesDraft[item.submission_id] ?? "").trim();
      const resp = await fetch(
        `/api/v1/admin/intake/${encodeURIComponent(item.submission_id)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${activeToken}`,
          },
          body: JSON.stringify({
            approval_status: newStatus,
            reviewer_notes: notes,
          }),
        }
      );
      const data = (await resp.json()) as {
        ok?: boolean;
        error?: string;
        submission?: {
          approval_status: IntakeSubmissionItem["approval_status"];
          reviewer_notes: string | null;
          ngo_verified_granted?: boolean;
        };
        notification?: { status?: "sent" | "skipped" | "failed"; reason?: string } | null;
      };

      if (resp.status === 401) {
        handleLockAndClear();
        setAuthError(
          isEn
            ? "Session token rejected. Please unlock again."
            : "Token 已失效，請重新驗證。"
        );
        return;
      }
      if (!resp.ok || !data.ok || !data.submission) {
        setRowFeedback((prev) => ({
          ...prev,
          [item.submission_id]: {
            ok: false,
            message:
              data.error || (isEn ? "Review update failed." : "狀態更新失敗，請稍後再試。"),
          },
        }));
        return;
      }

      setSubmissions((prev) =>
        prev.map((row) =>
          row.submission_id === item.submission_id
            ? {
                ...row,
                approval_status: data.submission!.approval_status,
                reviewer_notes: data.submission!.reviewer_notes,
                updated_at: new Date().toISOString(),
              }
            : row
        )
      );

      const parts: string[] = [];
      parts.push(
        isEn
          ? `Status updated to ${newStatus}.`
          : `狀態已更新為「${getStatusBadgeMeta(data.submission.approval_status).zh}」。`
      );
      if (data.submission.ngo_verified_granted) {
        parts.push(
          isEn
            ? "Verified NGO badge & initial credit granted."
            : "已自動授予 NGO 官方認證徽章與初始治理點數。"
        );
      }
      if (data.notification?.status === "sent") {
        parts.push(isEn ? "Result email sent." : "已自動寄出審核結果通知信。");
      } else if (data.notification?.status === "failed") {
        parts.push(
          isEn
            ? `Email failed (${data.notification.reason ?? "error"}).`
            : `通知信寄送失敗（${data.notification.reason ?? "error"}）。`
        );
      } else if (data.notification?.status === "skipped") {
        parts.push(
          isEn
            ? `Email skipped (${data.notification.reason ?? "n/a"}).`
            : `未寄出通知信（${data.notification.reason ?? "無收件信箱"}）。`
        );
      }

      setRowFeedback((prev) => ({
        ...prev,
        [item.submission_id]: { ok: true, message: parts.join(" ") },
      }));
    } catch {
      setRowFeedback((prev) => ({
        ...prev,
        [item.submission_id]: {
          ok: false,
          message: isEn ? "Network error." : "網路連線錯誤。",
        },
      }));
    } finally {
      setReviewingId(null);
    }
  }

  const filteredSubmissions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return submissions;
    return submissions.filter((item) => {
      const hay = [
        item.tracking_code,
        item.submission_id,
        item.form_key,
        item.member_name ?? "",
        item.member_email ?? "",
        JSON.stringify(item.payload),
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [submissions, searchQuery]);

  const metrics = useMemo(() => {
    return {
      total: submissions.length,
      pending: submissions.filter((s) => s.approval_status === "pending").length,
      forum: submissions.filter((s) => s.approval_status === "in_forum_review").length,
      approved: submissions.filter((s) => s.approval_status === "approved").length,
      attention: submissions.filter(
        (s) => s.approval_status === "needs_info" || s.approval_status === "rejected"
      ).length,
    };
  }, [submissions]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--color-border-subtle)] pb-5">
        <div className="space-y-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-trust-navy)] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{isEn ? "Back to Home" : "返回首頁"}</span>
          </Link>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--color-eco-teal-deep)]">
            <ShieldCheck className="w-4 h-4" />
            <span>Secretariat Intake Review Console</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--color-trust-navy)]">
            {isEn ? "Admin Review Workbench" : "秘書處進件與認證審核工作台"}
          </h1>
          <p className="text-sm text-[var(--color-ink-secondary)] max-w-2xl">
            {isEn
              ? "Review dynamic intake submissions from D1, grant Verified NGO badges with initial governance credit, and send automated status update emails."
              : "直接查閱 D1 進件案件、執行 NGO 團體認證核准（自動授予徽章與初始治理點數）並觸發審核結果通知信。"}
          </p>
        </div>

        {activeToken && (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={loading}
              onClick={() =>
                void fetchSubmissions(activeToken, {
                  formKey: formFilter,
                  status: statusFilter,
                })
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border-strong)] bg-white hover:bg-slate-50 px-3 py-2 text-xs font-bold text-[var(--color-trust-navy)] cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              <span>{isEn ? "Refresh" : "重新整理"}</span>
            </button>
            <button
              type="button"
              onClick={handleLockAndClear}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 px-3 py-2 text-xs font-bold text-[var(--color-alert-crimson)] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{isEn ? "Lock" : "鎖定清除"}</span>
            </button>
          </div>
        )}
      </div>

      {/* Token Unlock Gate */}
      {!activeToken ? (
        <div className="max-w-lg mx-auto ngo-card p-6 sm:p-8 space-y-5 mt-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[var(--color-trust-navy-soft)] p-3 text-[var(--color-trust-navy)] shrink-0">
              <KeyRound className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-[var(--color-trust-navy)]">
                {isEn ? "Unlock with ADMIN_API_TOKEN" : "輸入 ADMIN_API_TOKEN 解鎖"}
              </h2>
              <p className="text-xs text-[var(--color-ink-muted)]">
                {isEn
                  ? "Kept strictly in page memory; cleared on refresh or lock."
                  : "Token 僅暫存於瀏覽器記憶體中，重新整理或鎖定後即刻清除。"}
              </p>
            </div>
          </div>

          <form onSubmit={handleUnlock} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="admin-api-token"
                className="block text-xs font-bold text-[var(--color-ink-primary)]"
              >
                {isEn ? "Admin Bearer Token" : "管理員 Bearer Token"}
              </label>
              <div className="relative">
                <input
                  id="admin-api-token"
                  type={showToken ? "text" : "password"}
                  autoComplete="off"
                  spellCheck={false}
                  required
                  value={tokenInput}
                  onChange={(e) => setTokenInput(e.target.value)}
                  placeholder={isEn ? "Paste ADMIN_API_TOKEN..." : "貼上 .dev.vars 中的 ADMIN_API_TOKEN..."}
                  className="w-full rounded-lg border border-[var(--color-border-strong)] bg-white pl-3 pr-10 py-2.5 text-sm font-mono focus:outline-none focus:border-[var(--color-trust-navy)]"
                />
                <button
                  type="button"
                  onClick={() => setShowToken((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800 cursor-pointer"
                  aria-label={showToken ? (isEn ? "Hide token" : "隱藏 Token") : isEn ? "Show token" : "顯示 Token"}
                >
                  {showToken ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {authError && (
              <div className="rounded-lg bg-[var(--color-alert-crimson-soft)] border border-red-200 px-3 py-2 text-xs font-semibold text-[var(--color-alert-crimson)] flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !tokenInput.trim()}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--color-trust-navy)] hover:bg-[var(--color-trust-navy-deep)] disabled:opacity-60 px-4 py-2.5 text-sm font-bold text-white cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              <span>
                {loading
                  ? isEn
                    ? "Verifying..."
                    : "驗證中..."
                  : isEn
                    ? "Unlock Review Console"
                    : "驗證並開啟審核台"}
              </span>
            </button>
          </form>

          <p className="text-[11px] text-[var(--color-ink-muted)] leading-relaxed border-t border-[var(--color-border-subtle)] pt-3">
            {isEn
              ? "Tip: Your token is never stored in cookies, localStorage, or URL parameters."
              : "安全提醒：本頁面絕不將 Token 寫入 Cookie、localStorage 或網址參數，且已設定 noindex 避免搜尋引擎索引。"}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* 3-Tab Closed-Loop Switcher */}
          <div className="flex flex-wrap gap-2 border-b border-[var(--color-border-subtle)] pb-3">
            <button
              type="button"
              onClick={() => setActiveTab("intake")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                activeTab === "intake"
                  ? "bg-[var(--color-trust-navy)] text-white"
                  : "bg-white border border-[var(--color-border-subtle)] text-[var(--color-ink-secondary)] hover:bg-slate-50"
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>
                {isEn ? "Intake & NGO Verification" : "進件與 NGO 認證"} ({submissions.length})
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("claims")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                activeTab === "claims"
                  ? "bg-[var(--color-eco-teal-deep)] text-white"
                  : "bg-white border border-[var(--color-border-subtle)] text-[var(--color-ink-secondary)] hover:bg-slate-50"
              }`}
            >
              <ClipboardCheck className="w-4 h-4" />
              <span>
                {isEn ? "Task Claims & Ledger" : "12 模板認領與點數核發"} ({claims.length})
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("proposals")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                activeTab === "proposals"
                  ? "bg-[var(--color-action-coral)] text-white"
                  : "bg-white border border-[var(--color-border-subtle)] text-[var(--color-ink-secondary)] hover:bg-slate-50"
              }`}
            >
              <Scale className="w-4 h-4" />
              <span>
                {isEn ? "Issue Proposals" : "議題提案升格"} ({proposals.length})
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("templates_sync")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                activeTab === "templates_sync"
                  ? "bg-[#0F2438] text-white"
                  : "bg-white border border-[var(--color-border-subtle)] text-[var(--color-ink-secondary)] hover:bg-slate-50"
              }`}
            >
              <CloudCog className="w-4 h-4" />
              <span>
                {isEn ? "Templates & SharePoint Sync" : "樣板・蜂群 Metadata 與 SharePoint 同步"}
              </span>
            </button>
          </div>

          {activeTab === "claims" ? (
            <AdminClaimsPanel
              claims={claims}
              token={activeToken}
              onUpdated={(claimId, patch) =>
                setClaims((prev) =>
                  prev.map((c) => (c.claim_id === claimId ? { ...c, ...patch } : c))
                )
              }
              onUnauthorized={handleLockAndClear}
            />
          ) : activeTab === "proposals" ? (
            <AdminProposalsPanel
              proposals={proposals}
              token={activeToken}
              onUpdated={(proposalId, patch) =>
                setProposals((prev) =>
                  prev.map((p) => (p.proposal_id === proposalId ? { ...p, ...patch } : p))
                )
              }
              onUnauthorized={handleLockAndClear}
            />
          ) : activeTab === "templates_sync" ? (
            <AdminSharePointTab token={activeToken} onUnauthorized={handleLockAndClear} />
          ) : (
            <>
          {/* KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {[
              { labelZh: "顯示案件", labelEn: "Loaded", value: metrics.total, tone: "text-[var(--color-trust-navy)]" },
              { labelZh: "待審核", labelEn: "Pending", value: metrics.pending, tone: "text-slate-700" },
              { labelZh: "論壇審議中", labelEn: "In Forum", value: metrics.forum, tone: "text-sky-700" },
              { labelZh: "已核准", labelEn: "Approved", value: metrics.approved, tone: "text-[var(--color-eco-teal-deep)]" },
              { labelZh: "補件／未過", labelEn: "Needs Action", value: metrics.attention, tone: "text-[var(--color-alert-crimson)]" },
            ].map((stat) => (
              <div key={stat.labelEn} className="ngo-card p-4 space-y-1">
                <div className="text-[11px] font-bold text-[var(--color-ink-muted)]">
                  {isEn ? stat.labelEn : stat.labelZh}
                </div>
                <div className={`tabular-nums-strict text-2xl font-extrabold ${stat.tone}`}>
                  {stat.value}
                </div>
              </div>
            ))}
          </div>

          {/* Filters */}
          <div className="ngo-card p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  isEn
                    ? "Search tracking code, email, or content..."
                    : "搜尋追蹤碼（WL-2026-...）、信箱或申請內容..."
                }
                className="w-full rounded-lg border border-[var(--color-border-strong)] bg-white pl-9 pr-3 py-2 text-xs sm:text-sm"
              />
            </div>

            <div className="md:col-span-3">
              <select
                value={formFilter}
                onChange={(e) => void handleFilterChange(e.target.value, statusFilter)}
                className="w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 py-2 text-xs sm:text-sm font-semibold"
                aria-label={isEn ? "Filter by form type" : "依表單類型篩選"}
              >
                {FORM_OPTIONS.map((opt) => (
                  <option key={opt.value || "all"} value={opt.value}>
                    {isEn ? opt.en : opt.zh}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-4">
              <select
                value={statusFilter}
                onChange={(e) => void handleFilterChange(formFilter, e.target.value)}
                className="w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 py-2 text-xs sm:text-sm font-semibold"
                aria-label={isEn ? "Filter by status" : "依審核狀態篩選"}
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value || "all"} value={opt.value}>
                    {isEn ? opt.en : opt.zh}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {authError && (
            <div className="rounded-lg bg-[var(--color-alert-crimson-soft)] border border-red-200 px-4 py-3 text-xs font-semibold text-[var(--color-alert-crimson)]">
              {authError}
            </div>
          )}

          {/* Submissions List */}
          {filteredSubmissions.length === 0 ? (
            <div className="ngo-card p-10 text-center space-y-2">
              <FileText className="w-8 h-8 text-slate-300 mx-auto" />
              <div className="text-sm font-bold text-[var(--color-trust-navy)]">
                {isEn ? "No intake submissions match your filter" : "目前沒有符合條件的申請案件"}
              </div>
              <p className="text-xs text-[var(--color-ink-muted)]">
                {isEn
                  ? "New applications from /volunteer, Header, or /forum will appear here automatically."
                  : "來自全站「加入申請／NGO 進駐／議題提案」的新表單送出後將即時顯示於此。"}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredSubmissions.map((item) => {
                const badge = getStatusBadgeMeta(item.approval_status);
                const entries = Object.entries(item.payload ?? {});
                const isBusy = reviewingId === item.submission_id;
                const feedback = rowFeedback[item.submission_id];

                return (
                  <article key={item.submission_id} className="ngo-card p-5 space-y-4">
                    {/* Card Top */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border-subtle)] pb-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-extrabold text-[var(--color-trust-navy)]">
                          {item.tracking_code}
                        </span>
                        <span className="rounded-full bg-[var(--color-trust-navy-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--color-trust-navy)]">
                          {getFormLabel(item.form_key, isEn)}
                        </span>
                        <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${badge.cls}`}>
                          {isEn ? badge.en : badge.zh}
                        </span>
                      </div>
                      <span className="tabular-nums-strict text-[11px] text-[var(--color-ink-muted)]">
                        {formatTimestamp(item.created_at)}
                      </span>
                    </div>

                    {/* Applicant Info */}
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--color-ink-secondary)]">
                      <span>
                        <strong className="text-[var(--color-ink-primary)]">
                          {item.member_name ?? (isEn ? "Unlinked Member" : "未連結會員")}
                        </strong>
                      </span>
                      {item.member_email && (
                        <span className="inline-flex items-center gap-1 break-all">
                          <Mail className="w-3.5 h-3.5 text-[var(--color-eco-teal-deep)] shrink-0" />
                          <span>{item.member_email}</span>
                        </span>
                      )}
                      {item.member_actor_type && (
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold">
                          {item.member_actor_type}
                        </span>
                      )}
                    </div>

                    {/* Payload Grid */}
                    {entries.length > 0 && (
                      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 rounded-xl bg-slate-50 border border-[var(--color-border-subtle)] p-3.5 text-xs">
                        {entries.map(([key, val]) => (
                          <div key={key} className="space-y-0.5 min-w-0">
                            <dt className="font-mono text-[10px] font-bold uppercase tracking-wide text-[var(--color-ink-muted)]">
                              {key}
                            </dt>
                            <dd className="text-[var(--color-ink-primary)] whitespace-pre-wrap break-words leading-relaxed">
                              {formatPayloadValue(val)}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    )}

                    {/* NGO auto-upgrade notice */}
                    {item.form_key === "ngo_onboarding" && item.approval_status !== "approved" && (
                      <div className="rounded-lg bg-[var(--color-eco-teal-soft)] border border-[var(--color-eco-teal)]/30 px-3 py-2 text-[11px] font-semibold text-[var(--color-eco-teal-deep)] flex items-center gap-1.5">
                        <BadgeCheck className="w-4 h-4 shrink-0" />
                        <span>
                          {isEn
                            ? "Approving grants Verified NGO badge + initial governance Credit (one-time) and emails the applicant."
                            : "核准通過將自動授予「已認證 NGO 徽章」與初始治理點數（限一次），並寄出通知信。"}
                        </span>
                      </div>
                    )}

                    {/* Reviewer Notes & Actions */}
                    <div className="space-y-2.5 pt-1">
                      <textarea
                        rows={2}
                        value={notesDraft[item.submission_id] ?? ""}
                        onChange={(e) =>
                          setNotesDraft((prev) => ({
                            ...prev,
                            [item.submission_id]: e.target.value,
                          }))
                        }
                        placeholder={
                          isEn
                            ? "Reviewer notes (included in the applicant notification email)..."
                            : "審核備註（將一併附於寄給申請者的結果通知信中）..."
                        }
                        className="w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 py-2 text-xs"
                      />

                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleReviewAction(item, "needs_info")}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 disabled:opacity-60 px-3 py-1.5 text-xs font-bold text-amber-900 cursor-pointer"
                        >
                          <AlertCircle className="w-3.5 h-3.5" />
                          <span>{isEn ? "Needs Info" : "需補件"}</span>
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleReviewAction(item, "rejected")}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 disabled:opacity-60 px-3 py-1.5 text-xs font-bold text-[var(--color-alert-crimson)] cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>{isEn ? "Reject" : "未通過"}</span>
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleReviewAction(item, "approved")}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-eco-teal)] hover:bg-[var(--color-eco-teal-deep)] disabled:opacity-60 px-3.5 py-1.5 text-xs font-bold text-white cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>
                            {isBusy
                              ? isEn
                                ? "Saving..."
                                : "處理中..."
                              : isEn
                                ? "Approve"
                                : "核准通過"}
                          </span>
                        </button>
                      </div>

                      {feedback && (
                        <div
                          className={`rounded-lg px-3 py-2 text-xs font-semibold ${
                            feedback.ok
                              ? "bg-[var(--color-eco-teal-soft)] text-[var(--color-eco-teal-deep)]"
                              : "bg-[var(--color-alert-crimson-soft)] text-[var(--color-alert-crimson)]"
                          }`}
                        >
                          {feedback.message}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
