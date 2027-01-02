"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { AlertCircle, CheckCircle2, LogOut, ShieldCheck, UserCheck, X } from "lucide-react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { SEED_FORM_DEFINITIONS } from "@/config/governanceSeedData";
import type {
  IntakeFormDefinition,
  IntakeFormKey,
  MemberProfile,
  OAuthProvider,
} from "@/types/governance";

interface OAuthAvailability {
  google: boolean;
  microsoft: boolean;
  sessionReady: boolean;
  devMockAllowed: boolean;
}

const PENDING_INTAKE_STORAGE_KEY = "wonderland_pending_intake";

interface MemberPortalContextValue {
  member: MemberProfile | null;
  loading: boolean;
  providers: OAuthAvailability;
  openAuthModal: () => void;
  openProfileModal: () => void;
  openIntakeModal: (formKey: IntakeFormKey) => void;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

const DEFAULT_PROVIDERS: OAuthAvailability = {
  google: false,
  microsoft: false,
  sessionReady: false,
  devMockAllowed: false,
};

const MemberPortalContext = createContext<MemberPortalContextValue>({
  member: null,
  loading: false,
  providers: DEFAULT_PROVIDERS,
  openAuthModal: () => {},
  openProfileModal: () => {},
  openIntakeModal: () => {},
  logout: async () => {},
  refreshSession: async () => {},
});

const PAUSED_MEMBER_PORTAL: MemberPortalContextValue = {
  member: null,
  loading: false,
  providers: DEFAULT_PROVIDERS,
  openAuthModal: () => {},
  openProfileModal: () => {},
  openIntakeModal: () => {},
  logout: async () => {},
  refreshSession: async () => {},
};

const ISSUE_LABELS = [
  { slug: "ai-fraud", zh: "AI 資安與防詐", en: "AI Security & Anti-Fraud" },
  { slug: "digital-privacy", zh: "數位隱私與資料主權", en: "Digital Privacy" },
  { slug: "senior-shield", zh: "高齡防詐守護", en: "Senior Protection" },
  { slug: "fact-check", zh: "假訊息查核與識讀", en: "Fact-Checking" },
  { slug: "global-civic-tech", zh: "跨國公民科技協作", en: "Global Civic Tech" },
];

function ArchivedMemberPortalProvider({ children }: { children: React.ReactNode }) {
  const { isEn } = useLocale();
  const [member, setMember] = useState<MemberProfile | null>(null);
  const [providers, setProviders] = useState<OAuthAvailability>(DEFAULT_PROVIDERS);
  const [loading, setLoading] = useState(true);
  const [dynamicIssueLabels, setDynamicIssueLabels] = useState(ISSUE_LABELS);

  const [authOpen, setAuthOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [intakeFormKey, setIntakeFormKey] = useState<IntakeFormKey | null>(null);
  const [pendingIntakeAfterAuth, setPendingIntakeAfterAuth] = useState<IntakeFormKey | null>(null);
  const [authNotice, setAuthNotice] = useState<{ kind: "ok" | "error"; text: string } | null>(
    null
  );

  // Real OAuth selection state
  const [actorType, setActorType] = useState<"individual_volunteer" | "ngo_organization">(
    "individual_volunteer"
  );
  const [orgName, setOrgName] = useState("");
  // Localhost dev-mock state (only rendered when ALLOW_DEV_MOCK_OAUTH=true on localhost)
  const [oauthProvider, setOauthProvider] = useState<OAuthProvider>("google");
  const [oauthEmail, setOauthEmail] = useState("");
  const [oauthName, setOauthName] = useState("");
  const [oauthBusy, setOauthBusy] = useState(false);
  const [oauthErr, setOauthErr] = useState<string | null>(null);

  // Intake form state
  const [formDef, setFormDef] = useState<IntakeFormDefinition | null>(null);
  const [formValues, setFormValues] = useState<Record<string, unknown>>({});
  const [intakeBusy, setIntakeBusy] = useState(false);
  const [intakeErr, setIntakeErr] = useState<string | null>(null);
  const [trackingResult, setTrackingResult] = useState<string | null>(null);
  const [applicantEmailStatus, setApplicantEmailStatus] = useState<
    "sent" | "skipped" | "failed" | null
  >(null);

  const mapAuthErrorReason = useCallback(
    (reason: string | null): string => {
      switch (reason) {
        case "google_not_configured":
          return isEn
            ? "Google sign-in is temporarily unavailable. Please try again shortly or use Microsoft."
            : "Google 登入服務暫時維護中，請稍後再試或改用 Microsoft 帳號登入。";
        case "microsoft_not_configured":
          return isEn
            ? "Microsoft sign-in is temporarily unavailable. Please try again shortly or use Google."
            : "Microsoft 登入服務暫時維護中，請稍後再試或改用 Google 帳號登入。";
        case "missing_session_secret":
          return isEn
            ? "Sign-in service is temporarily unavailable. Please try again later."
            : "登入服務暫時維護中，請稍後再試。";
        case "cancelled":
          return isEn ? "Sign-in was cancelled." : "已取消登入。";
        case "csrf_state_mismatch":
        case "invalid_oauth_state":
        case "missing_oauth_state":
          return isEn
            ? "Your sign-in link expired. Please try again."
            : "登入驗證已逾時，請重新點擊登入。";
        case "email_not_verified":
          return isEn
            ? "Your account email must be verified before signing in."
            : "您的帳號信箱尚未通過驗證，無法登入。";
        default:
          return isEn
            ? "Sign-in did not complete. Please try again."
            : "登入未完成，請稍後再試一次。";
      }
    },
    [isEn]
  );

  const refreshSession = useCallback(async () => {
    try {
      const resp = await fetch("/api/v1/auth/session", { cache: "no-store" });
      if (resp.ok) {
        const data = (await resp.json()) as {
          member?: MemberProfile | null;
          providers?: OAuthAvailability;
        };
        setMember(data.member ?? null);
        if (data.providers) setProviders(data.providers);
      }
    } catch {
      // ignore offline
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshSession();
    void fetch("/api/v1/homepage", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((raw) => {
        const data = raw as {
          issue_tracks?: Array<{
            slug: string;
            short_label: string;
            i18n?: { en?: { short_label?: string } };
          }>;
        } | null;
        if (data?.issue_tracks && data.issue_tracks.length > 0) {
          setDynamicIssueLabels(
            data.issue_tracks.map((t) => ({
              slug: t.slug,
              zh: t.short_label,
              en: t.i18n?.en?.short_label || t.slug,
            }))
          );
        }
      })
      .catch(() => {
        // fallback to ISSUE_LABELS
      });
  }, [refreshSession]);

  const loadIntakeForm = useCallback(async (key: IntakeFormKey) => {
    setTrackingResult(null);
    setApplicantEmailStatus(null);
    setIntakeErr(null);
    let def = SEED_FORM_DEFINITIONS.find((f) => f.form_key === key) ?? null;
    try {
      const resp = await fetch(`/api/v1/forms/${encodeURIComponent(key)}`, { cache: "no-store" });
      if (resp.ok) {
        const data = (await resp.json()) as { form?: IntakeFormDefinition };
        if (data.form) def = data.form;
      }
    } catch {
      // fallback to seed definition
    }
    if (def) {
      const defaults: Record<string, unknown> = {};
      for (const f of def.fields) {
        if (f.type === "checkbox") defaults[f.key] = false;
        else if (f.type === "multiselect") defaults[f.key] = [];
        else defaults[f.key] = "";
      }
      setFormDef(def);
      setFormValues(defaults);
    }
    setIntakeFormKey(key);
  }, []);

  const openIntakeModal = useCallback(
    (key: IntakeFormKey) => {
      const def = SEED_FORM_DEFINITIONS.find((f) => f.form_key === key);
      if (def?.requires_oauth && !member) {
        setPendingIntakeAfterAuth(key);
        try {
          window.sessionStorage.setItem(PENDING_INTAKE_STORAGE_KEY, key);
        } catch {
          // ignore storage errors
        }
        setAuthOpen(true);
        return;
      }
      void loadIntakeForm(key);
    },
    [loadIntakeForm, member]
  );

  // Handle OAuth callback query parameters (?auth=ok / ?auth=error&reason=...)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    const authStatus = url.searchParams.get("auth");
    if (!authStatus) return;

    const reason = url.searchParams.get("reason");
    const prov = url.searchParams.get("provider");
    url.searchParams.delete("auth");
    url.searchParams.delete("reason");
    url.searchParams.delete("provider");
    window.history.replaceState({}, "", url.pathname + url.search + url.hash);

    if (authStatus === "ok") {
      const label = prov === "microsoft" ? "Microsoft" : "Google";
      setAuthNotice({
        kind: "ok",
        text: isEn
          ? `Signed in safely with ${label}.`
          : `已透過 ${label} 帳號安全登入。`,
      });
      void refreshSession().then(() => {
        try {
          const pending = window.sessionStorage.getItem(PENDING_INTAKE_STORAGE_KEY) as
            | IntakeFormKey
            | null;
          if (pending) {
            window.sessionStorage.removeItem(PENDING_INTAKE_STORAGE_KEY);
            void loadIntakeForm(pending);
          }
        } catch {
          // ignore
        }
      });
    } else {
      setOauthErr(mapAuthErrorReason(reason));
      setAuthNotice({ kind: "error", text: mapAuthErrorReason(reason) });
      setAuthOpen(true);
    }
  }, [isEn, loadIntakeForm, mapAuthErrorReason, refreshSession]);

  function startOAuthRedirect(provider: "google" | "microsoft") {
    setOauthErr(null);
    if (pendingIntakeAfterAuth) {
      try {
        window.sessionStorage.setItem(PENDING_INTAKE_STORAGE_KEY, pendingIntakeAfterAuth);
      } catch {
        // ignore
      }
    }
    const returnTo = `${window.location.pathname}${window.location.search}`;
    const qs = new URLSearchParams({
      returnTo,
      actor_type: actorType,
    });
    if (actorType === "ngo_organization" && orgName.trim()) {
      qs.set("org_name", orgName.trim());
    }
    window.location.assign(`/api/v1/auth/oauth/${provider}/start?${qs.toString()}`);
  }

  async function handleDevMockSubmit(e: React.FormEvent) {
    e.preventDefault();
    setOauthBusy(true);
    setOauthErr(null);
    try {
      const resp = await fetch("/api/v1/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: oauthProvider,
          email: oauthEmail,
          display_name: oauthName,
          actor_type: actorType,
          org_name: orgName,
        }),
      });
      const data = (await resp.json()) as { ok?: boolean; member?: MemberProfile; error?: string };
      if (!resp.ok || !data.ok || !data.member) {
        setOauthErr(data.error || (isEn ? "Sign-in failed" : "登入失敗，請檢查 Email"));
        return;
      }
      setMember(data.member);
      setAuthOpen(false);
      if (pendingIntakeAfterAuth) {
        const nextKey = pendingIntakeAfterAuth;
        setPendingIntakeAfterAuth(null);
        await loadIntakeForm(nextKey);
      }
    } catch {
      setOauthErr(isEn ? "Network error" : "網路連線錯誤");
    } finally {
      setOauthBusy(false);
    }
  }

  async function logout() {
    await fetch("/api/v1/auth/session", { method: "DELETE" });
    setMember(null);
    setProfileOpen(false);
  }

  async function toggleInterest(slug: string) {
    if (!member) return;
    const next = member.interests.includes(slug)
      ? member.interests.filter((s) => s !== slug)
      : [...member.interests, slug];
    setMember({ ...member, interests: next });
    try {
      const resp = await fetch("/api/v1/members/me/interests", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ interests: next }),
      });
      if (resp.ok) {
        const data = (await resp.json()) as { member?: MemberProfile | null };
        if (data.member) setMember(data.member);
      }
    } catch {
      // ignore
    }
  }

  async function handleIntakeSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!intakeFormKey) return;
    setIntakeBusy(true);
    setIntakeErr(null);
    try {
      const resp = await fetch(`/api/v1/forms/${encodeURIComponent(intakeFormKey)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locale: isEn ? "en" : "zh-TW",
          payload: formValues,
        }),
      });
      const data = (await resp.json()) as {
        ok?: boolean;
        error?: string;
        tracking_code?: string;
        notifications?: {
          applicant?: { status?: "sent" | "skipped" | "failed" };
        } | null;
      };
      if (!resp.ok || !data.ok) {
        setIntakeErr(data.error || (isEn ? "Submission failed" : "送出失敗"));
        return;
      }
      setTrackingResult(data.tracking_code ?? "WL-2026-0001");
      setApplicantEmailStatus(data.notifications?.applicant?.status ?? null);
      await refreshSession();
    } catch {
      setIntakeErr(isEn ? "Network error" : "網路連線錯誤");
    } finally {
      setIntakeBusy(false);
    }
  }

  return (
    <MemberPortalContext.Provider
      value={{
        member,
        loading,
        providers,
        openAuthModal: () => {
          setOauthErr(null);
          setAuthOpen(true);
        },
        openProfileModal: () => setProfileOpen(true),
        openIntakeModal,
        logout,
        refreshSession,
      }}
    >
      {children}

      {/* Floating OAuth feedback toast */}
      {authNotice && (
        <div
          role="status"
          className={`fixed bottom-4 right-4 z-[60] max-w-sm rounded-xl border px-4 py-3 text-xs font-semibold shadow-2xl flex items-center gap-2.5 ${
            authNotice.kind === "ok"
              ? "bg-[#0F2438] border-[#0F9D8A] text-[#F5F2EB]"
              : "bg-red-950 border-red-400/60 text-red-100"
          }`}
        >
          {authNotice.kind === "ok" ? (
            <CheckCircle2 className="w-4 h-4 text-[#0F9D8A] shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-300 shrink-0" />
          )}
          <span className="leading-snug">{authNotice.text}</span>
          <button
            type="button"
            onClick={() => setAuthNotice(null)}
            className="ml-1 text-white/60 hover:text-white cursor-pointer"
            aria-label={isEn ? "Dismiss" : "關閉提示"}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 1. Real OAuth 2.0 / OIDC Modal (Google & Microsoft PKCE + HMAC/JWT HttpOnly Cookie) */}
      {authOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={isEn ? "Haven of Hope Sign-In" : "登入水月道場・希望之園"}
          onClick={() => setAuthOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-[#0F2438] border border-[#C8B182]/45 shadow-2xl overflow-hidden text-[#F5F2EB]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-[#0A1929] border-b border-[#C8B182]/20 flex items-center justify-between">
              <div>
                <div className="text-[11px] font-semibold text-[#C8B182] uppercase tracking-wider">
                  {isEn ? "Free · Passwordless · Safe Sign-In" : "免費加入・免記新密碼・安全登入"}
                </div>
                <h2 className="font-serif-tc text-lg font-bold">
                  {isEn ? "Sign in to Haven of Hope" : "登入水月道場・希望之園"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setAuthOpen(false)}
                className="p-1.5 rounded-lg text-[#F5F2EB]/60 hover:text-white cursor-pointer"
                aria-label={isEn ? "Close" : "關閉"}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs sm:text-sm">
              <p className="text-xs text-[#F5F2EB]/75 leading-relaxed">
                {isEn
                  ? "Sign in safely using your existing Google or Microsoft account (we never store passwords) to claim anti-fraud actions, save your Volunteer Passport, and join community discussions."
                  : "使用您現有的 Google 或 Microsoft 帳號即可安全登入（本網站絕不儲存您的密碼），登入後就能認領防詐任務、保存護照進度，並在反詐廣場參與討論。"}
              </p>

              {/* Actor Type Selection (for new member registration) */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-[#C8B182]">
                  {isEn ? "Account Role (for first-time sign-in)" : "身分選擇（首次註冊適用）"}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setActorType("individual_volunteer")}
                    className={`py-2 px-3 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                      actorType === "individual_volunteer"
                        ? "bg-[#103A40] border-[#F5E9C8] text-[#F5E9C8]"
                        : "bg-[#0A1929]/70 border-[#C8B182]/25 text-[#F5F2EB]/75"
                    }`}
                  >
                    {isEn ? "Volunteer / Citizen" : "一般民眾／義工"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActorType("ngo_organization")}
                    className={`py-2 px-3 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                      actorType === "ngo_organization"
                        ? "bg-[#103A40] border-[#F5E9C8] text-[#F5E9C8]"
                        : "bg-[#0A1929]/70 border-[#C8B182]/25 text-[#F5F2EB]/75"
                    }`}
                  >
                    {isEn ? "NGO Representative" : "NGO 團體代表"}
                  </button>
                </div>
                {actorType === "ngo_organization" && (
                  <input
                    type="text"
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                    placeholder={
                      isEn ? "Organization Name (optional)" : "團體名稱（選填，後續可申請認證）"
                    }
                    className="w-full mt-1.5 px-3 py-2 rounded-lg bg-[#0A1929] border border-[#C8B182]/35 text-xs text-[#F5F2EB] focus:outline-none focus:border-[#F5E9C8]"
                  />
                )}
              </div>

              {/* Real OAuth Buttons */}
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => startOAuthRedirect("google")}
                  className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-slate-100 text-slate-900 font-semibold text-xs sm:text-sm flex items-center justify-between transition cursor-pointer"
                >
                  <span>{isEn ? "Continue with Google" : "使用 Google 帳號登入"}</span>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                      providers.google && providers.sessionReady
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {providers.google && providers.sessionReady
                      ? isEn
                        ? "Available"
                        : "可使用"
                      : isEn
                        ? "Unavailable"
                        : "暫停中"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => startOAuthRedirect("microsoft")}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#0078D4] hover:bg-[#106EBE] text-white font-semibold text-xs sm:text-sm flex items-center justify-between transition cursor-pointer"
                >
                  <span>{isEn ? "Continue with Microsoft" : "使用 Microsoft 帳號登入"}</span>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                      providers.microsoft && providers.sessionReady
                        ? "bg-white/20 text-white"
                        : "bg-amber-200 text-amber-950"
                    }`}
                  >
                    {providers.microsoft && providers.sessionReady
                      ? isEn
                        ? "Available"
                        : "可使用"
                      : isEn
                        ? "Unavailable"
                        : "暫停中"}
                  </span>
                </button>
              </div>

              {oauthErr && (
                <div className="rounded-lg bg-red-950/70 border border-red-400/50 px-3 py-2 text-xs text-red-200 leading-relaxed">
                  {oauthErr}
                </div>
              )}

              <div className="text-[11px] text-[#F5F2EB]/60 flex items-start gap-1.5 leading-relaxed">
                <ShieldCheck className="w-3.5 h-3.5 text-[#C8B182] shrink-0 mt-0.5" />
                <span>
                  {isEn
                    ? "Verified NGO badges are granted strictly after Secretariat review. No passwords are stored."
                    : "網站不儲存密碼；NGO 官方認證徽章須經秘書處審核通過後授予。"}
                </span>
              </div>

              {/* Localhost-only dev mock escape hatch (disabled in production) */}
              {providers.devMockAllowed && (
                <form
                  onSubmit={handleDevMockSubmit}
                  className="pt-3 border-t border-[#C8B182]/20 space-y-2"
                >
                  <div className="text-[11px] font-bold text-amber-300">
                    {isEn ? "Localhost Dev Mock Login" : "本機開發模擬登入（正式環境已停用）"}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={oauthProvider}
                      onChange={(e) => setOauthProvider(e.target.value as OAuthProvider)}
                      className="px-2.5 py-1.5 rounded-lg bg-[#0A1929] border border-[#C8B182]/35 text-xs text-[#F5F2EB]"
                    >
                      <option value="google">Google</option>
                      <option value="microsoft">Microsoft</option>
                    </select>
                    <input
                      type="text"
                      value={oauthName}
                      onChange={(e) => setOauthName(e.target.value)}
                      placeholder={isEn ? "Alias" : "顯示代號"}
                      className="px-2.5 py-1.5 rounded-lg bg-[#0A1929] border border-[#C8B182]/35 text-xs text-[#F5F2EB]"
                    />
                  </div>
                  <input
                    type="email"
                    required
                    value={oauthEmail}
                    onChange={(e) => setOauthEmail(e.target.value)}
                    placeholder="dev@example.org"
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#0A1929] border border-[#C8B182]/35 text-xs text-[#F5F2EB]"
                  />
                  <button
                    type="submit"
                    disabled={oauthBusy}
                    className="w-full py-2 rounded-lg bg-[#D97736] hover:bg-[#BF6425] text-white font-semibold text-xs cursor-pointer"
                  >
                    {oauthBusy ? "..." : isEn ? "Dev Sign In" : "模擬登入"}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. Member Profile & Dynamic Focus Issue Interests Modal */}
      {profileOpen && member && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={isEn ? "Member Profile & Focus Issues" : "會員個人頁與關注議題設定"}
          onClick={() => setProfileOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-[#0F2438] border border-[#C8B182]/45 shadow-2xl overflow-hidden text-[#F5F2EB]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-[#0A1929] border-b border-[#C8B182]/20 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-[#0F9D8A]" />
                <div>
                  <div className="text-sm font-bold">{member.display_name}</div>
                  <div className="text-[11px] text-[#C8B182]">
                    {member.oauth_provider === "microsoft" ? "Microsoft" : "Google"} · {member.email}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setProfileOpen(false)}
                className="p-1.5 rounded-lg text-[#F5F2EB]/60 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs sm:text-sm">
              <div className="p-3.5 rounded-xl bg-[#0A1929]/80 border border-[#C8B182]/25 flex items-center justify-between">
                <span className="text-[#F5F2EB]/75">
                  {isEn ? "Community Trust Score" : "累積榮譽積分"}
                </span>
                <strong className="tabular-nums-strict text-base text-[#F5E9C8]">
                  {isEn ? `${member.effective_credit} pts` : `${member.effective_credit} 分`}
                </strong>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-[#C8B182]">
                  {isEn
                    ? "My Focus Issues (switch anytime)"
                    : "目前關注社會議題（可隨時切換增減）"}
                </div>
                <div className="flex flex-wrap gap-2">
                  {dynamicIssueLabels.map((item) => {
                    const active = member.interests.includes(item.slug);
                    return (
                      <button
                        key={item.slug}
                        type="button"
                        onClick={() => void toggleInterest(item.slug)}
                        className={`px-3 py-1.5 rounded-full border text-xs transition cursor-pointer ${
                          active
                            ? "bg-[#103A40] border-[#F5E9C8] text-[#F5E9C8] font-semibold"
                            : "bg-[#0A1929] border-[#C8B182]/25 text-[#F5F2EB]/70"
                        }`}
                      >
                        {active ? "✓ " : "+ "}
                        {isEn ? item.en : item.zh}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-2 border-t border-[#C8B182]/20 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    openIntakeModal("ngo_onboarding");
                  }}
                  className="text-xs text-[#C8B182] hover:text-[#F5E9C8] underline cursor-pointer"
                >
                  {isEn ? "Apply for NGO Onboarding →" : "申請 NGO 整團進駐 →"}
                </button>
                <button
                  type="button"
                  onClick={() => void logout()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-400/40 text-red-200 hover:bg-red-950/50 text-xs cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{isEn ? "Sign Out" : "登出"}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. Unified Dynamic Intake Form Modal */}
      {intakeFormKey && formDef && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={isEn ? formDef.title_en : formDef.title_zh}
          onClick={() => setIntakeFormKey(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-[#0F2438] border border-[#C8B182]/45 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col text-[#F5F2EB]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-[#0A1929] border-b border-[#C8B182]/20 flex items-center justify-between">
              <div>
                <div className="text-[11px] font-semibold text-[#C8B182] uppercase tracking-wider">
                  {isEn ? "Online Application Form" : "站內安全申請表單"}
                </div>
                <h2 className="font-serif-tc text-lg font-bold">
                  {isEn ? formDef.title_en : formDef.title_zh}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIntakeFormKey(null)}
                className="p-1.5 rounded-lg text-[#F5F2EB]/60 hover:text-white cursor-pointer"
                aria-label={isEn ? "Close" : "關閉"}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {trackingResult ? (
              <div className="p-6 space-y-4 text-center">
                <CheckCircle2 className="w-12 h-12 text-[#0F9D8A] mx-auto" />
                <h3 className="text-lg font-bold text-[#F5E9C8]">
                  {isEn ? "Application Received!" : "已收到您的申請！"}
                </h3>
                <p className="text-xs text-[#F5F2EB]/80">
                  {isEn
                    ? "Keep your case tracking code below for Secretariat follow-up:"
                    : "請保留以下案件追蹤編號，供聯盟團隊審核與後續進度查詢："}
                </p>
                <div className="inline-block px-5 py-2.5 rounded-xl bg-[#0A1929] border border-[#C8B182]/50 font-mono text-lg font-bold text-[#F5E9C8]">
                  {trackingResult}
                </div>
                <p className="text-[11px] text-[#F5F2EB]/65">
                  {applicantEmailStatus === "sent"
                    ? isEn
                      ? "A confirmation email with this tracking code has been sent to your verified address."
                      : "追蹤碼確認信已寄送至您的驗證信箱。"
                    : isEn
                      ? "Your application is safely saved. Please keep your tracking code above; our team will follow up after review."
                      : "您的申請已安全存檔，請記下上方案件編號，聯盟團隊審核後會主動與您聯繫。"}
                </p>
                <div>
                  <button
                    type="button"
                    onClick={() => setIntakeFormKey(null)}
                    className="mt-2 px-6 py-2 rounded-xl bg-[#D97736] hover:bg-[#BF6425] text-white text-xs font-semibold cursor-pointer"
                  >
                    {isEn ? "Done" : "完成關閉"}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleIntakeSubmit} className="p-5 overflow-y-auto space-y-3.5 text-xs sm:text-sm">
                <p className="text-xs text-[#F5F2EB]/75 leading-relaxed">
                  {isEn ? formDef.description_en : formDef.description_zh}
                </p>

                {formDef.fields.map((field) => {
                  const label = isEn ? field.label_en : field.label_zh;
                  const placeholder = isEn
                    ? field.placeholder_en ?? field.placeholder_zh
                    : field.placeholder_zh;
                  const val = formValues[field.key];

                  if (field.type === "checkbox") {
                    return (
                      <label key={field.key} className="flex items-start gap-2 text-xs cursor-pointer pt-1">
                        <input
                          type="checkbox"
                          checked={Boolean(val)}
                          required={field.required}
                          onChange={(e) =>
                            setFormValues((p) => ({ ...p, [field.key]: e.target.checked }))
                          }
                          className="mt-0.5 accent-amber-500 w-4 h-4 shrink-0"
                        />
                        <span>{label}</span>
                      </label>
                    );
                  }

                  if (field.type === "multiselect") {
                    const selected = Array.isArray(val) ? (val as string[]) : [];
                    return (
                      <div key={field.key} className="space-y-1.5 text-xs">
                        <div className="text-[#F5F2EB]/85 font-medium">
                          {label}
                          {field.required && <span className="text-red-300 ml-1">*</span>}
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {(field.options ?? []).map((opt) => {
                            const on = selected.includes(opt.value);
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => {
                                  const next = on
                                    ? selected.filter((v) => v !== opt.value)
                                    : [...selected, opt.value];
                                  setFormValues((p) => ({ ...p, [field.key]: next }));
                                }}
                                className={`px-2.5 py-1.5 rounded-lg border text-xs transition cursor-pointer ${
                                  on
                                    ? "bg-[#103A40] border-[#F5E9C8] text-[#F5E9C8] font-semibold"
                                    : "bg-[#0A1929] border-[#C8B182]/25 text-[#F5F2EB]/75"
                                }`}
                              >
                                {on ? "✓ " : "+ "}
                                {isEn ? opt.label_en : opt.label_zh}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  }

                  if (field.type === "textarea") {
                    return (
                      <div key={field.key} className="space-y-1 text-xs">
                        <label className="block text-[#F5F2EB]/85 font-medium">
                          {label}
                          {field.required && <span className="text-red-300 ml-1">*</span>}
                        </label>
                        <textarea
                          rows={3}
                          required={field.required}
                          value={String(val ?? "")}
                          placeholder={placeholder}
                          onChange={(e) =>
                            setFormValues((p) => ({ ...p, [field.key]: e.target.value }))
                          }
                          className="w-full px-3 py-2 rounded-lg bg-[#0A1929] border border-[#C8B182]/35 text-[#F5F2EB] placeholder-[#F5F2EB]/40 focus:outline-none focus:border-[#F5E9C8]"
                        />
                      </div>
                    );
                  }

                  return (
                    <div key={field.key} className="space-y-1 text-xs">
                      <label className="block text-[#F5F2EB]/85 font-medium">
                        {label}
                        {field.required && <span className="text-red-300 ml-1">*</span>}
                      </label>
                      <input
                        type="text"
                        required={field.required}
                        value={String(val ?? "")}
                        placeholder={placeholder}
                        onChange={(e) =>
                          setFormValues((p) => ({ ...p, [field.key]: e.target.value }))
                        }
                        className="w-full px-3 py-2 rounded-lg bg-[#0A1929] border border-[#C8B182]/35 text-[#F5F2EB] placeholder-[#F5F2EB]/40 focus:outline-none focus:border-[#F5E9C8]"
                      />
                    </div>
                  );
                })}

                {intakeErr && (
                  <div className="rounded-lg bg-red-950/70 border border-red-400/50 px-3 py-2 text-xs text-red-200">
                    {intakeErr}
                  </div>
                )}

                <div className="pt-2 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-[11px] text-[#F5F2EB]/60">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#C8B182]" />
                    {isEn ? "Direct online submission · Private & secure" : "直接線上送出・個資安全保護"}
                  </span>
                  <button
                    type="submit"
                    disabled={intakeBusy}
                    className="px-5 py-2 rounded-xl bg-[#D97736] hover:bg-[#BF6425] text-white text-xs font-semibold transition cursor-pointer"
                  >
                    {intakeBusy
                      ? isEn
                        ? "Submitting..."
                        : "送出中..."
                      : isEn
                        ? "Submit Application"
                        : "送出申請"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </MemberPortalContext.Provider>
  );
}

export function MemberPortalProvider({ children }: { children: React.ReactNode }) {
  // DEC-08：暫停會員登入與報名，不呈現登入或表單視窗。
  return <MemberPortalContext.Provider value={PAUSED_MEMBER_PORTAL}>{children}</MemberPortalContext.Provider>;
}

export function useMemberPortal(): MemberPortalContextValue {
  return useContext(MemberPortalContext);
}
