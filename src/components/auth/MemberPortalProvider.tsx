"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { CheckCircle2, LogOut, ShieldCheck, UserCheck, X } from "lucide-react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { SEED_FORM_DEFINITIONS } from "@/config/governanceSeedData";
import type {
  IntakeFormDefinition,
  IntakeFormKey,
  MemberProfile,
  OAuthProvider,
} from "@/types/governance";

interface MemberPortalContextValue {
  member: MemberProfile | null;
  loading: boolean;
  openAuthModal: () => void;
  openProfileModal: () => void;
  openIntakeModal: (formKey: IntakeFormKey) => void;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

const MemberPortalContext = createContext<MemberPortalContextValue>({
  member: null,
  loading: false,
  openAuthModal: () => {},
  openProfileModal: () => {},
  openIntakeModal: () => {},
  logout: async () => {},
  refreshSession: async () => {},
});

const ISSUE_LABELS = [
  { slug: "ai-fraud", zh: "AI 資安與防詐", en: "AI Security & Anti-Fraud" },
  { slug: "digital-privacy", zh: "數位隱私與資料主權", en: "Digital Privacy" },
  { slug: "senior-shield", zh: "高齡防詐守護", en: "Senior Protection" },
  { slug: "fact-check", zh: "假訊息查核與識讀", en: "Fact-Checking" },
  { slug: "global-civic-tech", zh: "跨國公民科技協作", en: "Global Civic Tech" },
];

export function MemberPortalProvider({ children }: { children: React.ReactNode }) {
  const { isEn } = useLocale();
  const [member, setMember] = useState<MemberProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const [authOpen, setAuthOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [intakeFormKey, setIntakeFormKey] = useState<IntakeFormKey | null>(null);
  const [pendingIntakeAfterAuth, setPendingIntakeAfterAuth] = useState<IntakeFormKey | null>(null);

  // OAuth form state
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

  const refreshSession = useCallback(async () => {
    try {
      const resp = await fetch("/api/v1/auth/session", { cache: "no-store" });
      if (resp.ok) {
        const data = (await resp.json()) as { member?: MemberProfile | null };
        setMember(data.member ?? null);
      }
    } catch {
      // ignore offline
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  const loadIntakeForm = useCallback(async (key: IntakeFormKey) => {
    setTrackingResult(null);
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
        setAuthOpen(true);
        return;
      }
      void loadIntakeForm(key);
    },
    [loadIntakeForm, member]
  );

  async function handleOAuthSubmit(e: React.FormEvent) {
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
      };
      if (!resp.ok || !data.ok) {
        setIntakeErr(data.error || (isEn ? "Submission failed" : "送出失敗"));
        return;
      }
      setTrackingResult(data.tracking_code ?? "WL-2026-0001");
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
        openAuthModal: () => setAuthOpen(true),
        openProfileModal: () => setProfileOpen(true),
        openIntakeModal,
        logout,
        refreshSession,
      }}
    >
      {children}

      {/* 1. Phase 1 Frontend OAuth Modal (Google / Microsoft OAuth boundary) */}
      {authOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={isEn ? "Alliance Member OAuth Sign-In" : "水月道場會員 OAuth 登入"}
          onClick={() => setAuthOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-[#0F2438] border border-[#C8B182]/45 shadow-2xl overflow-hidden text-[#F5F2EB]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-[#0A1929] border-b border-[#C8B182]/20 flex items-center justify-between">
              <div>
                <div className="text-[11px] font-semibold text-[#C8B182] uppercase tracking-wider">
                  Phase 1 Frontend OAuth Portal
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

            <form onSubmit={handleOAuthSubmit} className="p-5 space-y-4 text-xs sm:text-sm">
              <p className="text-xs text-[#F5F2EB]/75 leading-relaxed">
                {isEn
                  ? "Public member portal decoupled from internal office cloud licenses. Choose Google or Microsoft OAuth identity to claim templates, submit forms, and track Credit."
                  : "前台獨立會員入口（與辦公雲授權完全隔離）。請選擇 Google 或 Microsoft 帳號身分登入，即可認領模板、送出站內申請與累積貢獻點數。"}
              </p>

              <div className="grid grid-cols-2 gap-2.5">
                {(["google", "microsoft"] as const).map((prov) => (
                  <button
                    key={prov}
                    type="button"
                    onClick={() => setOauthProvider(prov)}
                    className={`py-2.5 px-3 rounded-xl border font-semibold text-xs transition cursor-pointer ${
                      oauthProvider === prov
                        ? "bg-[#103A40] border-[#F5E9C8] text-[#F5E9C8]"
                        : "bg-[#0A1929]/70 border-[#C8B182]/25 text-[#F5F2EB]/75"
                    }`}
                  >
                    {prov === "google" ? "Google OAuth" : "Microsoft OAuth"}
                  </button>
                ))}
              </div>

              <div className="space-y-1">
                <label className="block text-xs text-[#F5F2EB]/80">
                  {isEn ? "Account Email *" : "驗證信箱（Email）*"}
                </label>
                <input
                  type="email"
                  required
                  value={oauthEmail}
                  onChange={(e) => setOauthEmail(e.target.value)}
                  placeholder="member@example.org"
                  className="w-full px-3 py-2 rounded-lg bg-[#0A1929] border border-[#C8B182]/35 text-[#F5F2EB] focus:outline-none focus:border-[#F5E9C8]"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs text-[#F5F2EB]/80">
                  {isEn ? "Public Display Alias" : "公開顯示代號"}
                </label>
                <input
                  type="text"
                  value={oauthName}
                  onChange={(e) => setOauthName(e.target.value)}
                  placeholder={isEn ? "e.g., CivicGuard_TW" : "例如：林小光 / CivicGuard"}
                  className="w-full px-3 py-2 rounded-lg bg-[#0A1929] border border-[#C8B182]/35 text-[#F5F2EB] focus:outline-none focus:border-[#F5E9C8]"
                />
              </div>

              {oauthErr && (
                <div className="rounded-lg bg-red-950/70 border border-red-400/50 px-3 py-2 text-xs text-red-200">
                  {oauthErr}
                </div>
              )}

              <button
                type="submit"
                disabled={oauthBusy}
                className="w-full py-2.5 rounded-xl bg-[#D97736] hover:bg-[#BF6425] text-white font-semibold text-sm transition cursor-pointer"
              >
                {oauthBusy
                  ? isEn
                    ? "Signing in..."
                    : "驗證中..."
                  : isEn
                    ? `Continue with ${oauthProvider === "google" ? "Google" : "Microsoft"}`
                    : `使用 ${oauthProvider === "google" ? "Google" : "Microsoft"} 登入`}
              </button>
            </form>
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
                    {member.oauth_provider.toUpperCase()} · {member.email}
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
                  {isEn ? "Effective Governance Credit" : "有效治理貢獻點數（Credit）"}
                </span>
                <strong className="tabular-nums-strict text-base text-[#F5E9C8]">
                  {member.effective_credit} Credit
                </strong>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-[#C8B182]">
                  {isEn
                    ? "My Focus Issues (switch anytime)"
                    : "目前關注社會議題（可隨時切換增減）"}
                </div>
                <div className="flex flex-wrap gap-2">
                  {ISSUE_LABELS.map((item) => {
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

      {/* 3. Unified Dynamic Intake Form Modal (Replaces all mailto: action links) */}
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
                  {formDef.form_key.replace("_", " ")} · D1 Direct Intake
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
                  {isEn ? "Application Recorded in D1" : "申請已寫入聯盟資料庫"}
                </h3>
                <p className="text-xs text-[#F5F2EB]/80">
                  {isEn
                    ? "Keep your case tracking code below for Secretariat follow-up:"
                    : "請保留以下案件追蹤編號，供秘書處審核與後續進度查詢："}
                </p>
                <div className="inline-block px-5 py-2.5 rounded-xl bg-[#0A1929] border border-[#C8B182]/50 font-mono text-lg font-bold text-[#F5E9C8]">
                  {trackingResult}
                </div>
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
                    {isEn ? "No mailto redirect · Direct D1" : "免跳轉外部信箱・直寫 D1"}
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

export function useMemberPortal(): MemberPortalContextValue {
  return useContext(MemberPortalContext);
}
