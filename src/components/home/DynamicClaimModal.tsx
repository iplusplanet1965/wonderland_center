"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, LogIn, ShieldCheck, UserCheck, X } from "lucide-react";
import { useMemberPortal } from "@/components/auth/MemberPortalProvider";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { sanitizePiiText } from "@/lib/security/piiSanitizer";
import {
  getFriendlyProviderLabel,
  getFriendlyRoleLabel,
  humanizePublicText,
} from "@/config/plainLanguage";
import type {
  ActorType,
  DynamicFieldDefinition,
  SwarmMetadataRecord,
  TaskClaimRecord,
  TaskTemplateRecord,
} from "@/types/template";

export const PENDING_CLAIM_TEMPLATE_KEY = "wonderland_pending_claim_template";

interface DynamicClaimModalProps {
  template: TaskTemplateRecord | null;
  onClose: () => void;
  onClaimed: (claim: TaskClaimRecord, updatedTemplate: TaskTemplateRecord) => void;
  roleMap?: Map<string, SwarmMetadataRecord>;
}

export function DynamicClaimModal({
  template,
  onClose,
  onClaimed,
  roleMap,
}: DynamicClaimModalProps) {
  const { isEn } = useLocale();
  const { member, providers } = useMemberPortal();
  const [values, setValues] = useState<Record<string, unknown>>({});
  const [actorType, setActorType] = useState<ActorType>("individual_volunteer");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [piiHits, setPiiHits] = useState<{ zh: string; en: string }[]>([]);

  useEffect(() => {
    if (!template) return;
    const defaults: Record<string, unknown> = {};
    for (const f of template.claim_form_fields) {
      if (f.type === "checkbox") defaults[f.key] = false;
      else if (f.type === "multiselect" || f.type === "checklist") defaults[f.key] = [];
      else if (f.type === "select" && f.options?.[0]) defaults[f.key] = f.options[0].value;
      else defaults[f.key] = "";
    }
    if (member) {
      if ("actor_alias" in defaults && !defaults.actor_alias) {
        defaults.actor_alias = member.display_name;
      }
      if ("contact_channel" in defaults && !defaults.contact_channel) {
        defaults.contact_channel = member.email;
      }
      if ("contact_person" in defaults && !defaults.contact_person) {
        defaults.contact_person = `${member.display_name} (${member.email})`;
      }
      if ("org_name" in defaults && !defaults.org_name && member.org_name) {
        defaults.org_name = member.org_name;
      }
    }
    setValues(defaults);
    setActorType(
      member?.actor_type ??
        (template.participation_mode === "ngo" ? "ngo_organization" : "individual_volunteer")
    );
    setError(null);
    setPiiHits([]);
  }, [template, member]);

  if (!template) return null;

  const en = template.extra_metadata?.i18n?.en;
  const title = humanizePublicText(isEn && en ? en.title : template.title, isEn);
  const summary = humanizePublicText(isEn && en ? en.summary : template.summary, isEn);
  const timeLabel = humanizePublicText(isEn && en ? en.time_label : template.effort.time_label, isEn);
  const rewardLabel = humanizePublicText(isEn && en ? en.reward_label : template.incentive.reward_label, isEn);
  const steps = (isEn && en?.steps ? en.steps : template.steps).map((s) =>
    humanizePublicText(s, isEn)
  );
  const remaining = Math.max(0, template.capacity.slots_total - template.capacity.slots_claimed);
  const roleLabel = getFriendlyRoleLabel(template.extra_metadata?.swarm_role, isEn, roleMap);

  function startOAuthForTemplate(provider: "google" | "microsoft") {
    if (!template) return;
    try {
      window.sessionStorage.setItem(PENDING_CLAIM_TEMPLATE_KEY, template.id);
    } catch {
      // ignore storage failure
    }
    const returnTo = `${window.location.pathname}${window.location.search}`;
    const role =
      template.participation_mode === "ngo" ? "ngo_organization" : "individual_volunteer";
    const qs = new URLSearchParams({ returnTo, actor_type: role });
    window.location.assign(`/api/v1/auth/oauth/${provider}/start?${qs.toString()}`);
  }

  function updateField(field: DynamicFieldDefinition, nextVal: unknown) {
    setValues((prev) => {
      const updated = { ...prev, [field.key]: nextVal };
      const foundMap = new Map<string, { zh: string; en: string }>();
      for (const f of template!.claim_form_fields) {
        if ((f.type === "text" || f.type === "textarea") && !f.pii_sensitive) {
          const txt = String(updated[f.key] ?? "");
          if (txt.trim()) {
            const scan = sanitizePiiText(txt, "zh-TW");
            for (const fnd of scan.findings) {
              foundMap.set(fnd.category, { zh: fnd.label, en: fnd.labelEn });
            }
          }
        }
      }
      setPiiHits(Array.from(foundMap.values()));
      return updated;
    });
  }

  function toggleMultiValue(field: DynamicFieldDefinition, optionValue: string) {
    const current = Array.isArray(values[field.key]) ? (values[field.key] as string[]) : [];
    const next = current.includes(optionValue)
      ? current.filter((v) => v !== optionValue)
      : [...current, optionValue];
    updateField(field, next);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!template || !member) return;
    setSubmitting(true);
    setError(null);
    try {
      const resp = await fetch(`/api/v1/templates/${encodeURIComponent(template.id)}/claims`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          actor_type: actorType,
          locale: isEn ? "en" : "zh-TW",
          claim_payload: values,
        }),
      });
      const data = (await resp.json()) as {
        ok?: boolean;
        error?: string;
        errors?: string[];
        claim?: TaskClaimRecord;
        template?: TaskTemplateRecord;
      };
      if (!resp.ok || !data.ok || !data.claim || !data.template) {
        setError(
          data.errors?.join(" · ") ||
            data.error ||
            (isEn ? "Failed to submit claim" : "提交認領失敗，請檢查必填欄位")
        );
        return;
      }
      onClaimed(data.claim, data.template);
      onClose();
    } catch {
      setError(isEn ? "Network error while submitting claim" : "網路連線錯誤，請稍後再試");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dynamic-claim-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-2xl bg-[#0F2438] border border-[#C8B182]/45 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col text-[#F5F2EB]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Cover */}
        <div className="relative h-36 sm:h-40 bg-[#0A1929] overflow-hidden shrink-0 border-b border-[#C8B182]/25">
          <img src={template.cover_image_url} alt={title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A1929] via-[#0A1929]/60 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3 right-3 p-1.5 rounded-full bg-[#0A1929]/80 border border-[#C8B182]/35 text-[#F5F2EB]/85 hover:text-white cursor-pointer"
            aria-label={isEn ? "Close modal" : "關閉視窗"}
          >
            <X className="w-5 h-5" />
          </button>
          <div className="absolute bottom-3 left-5 right-5">
            <div className="flex flex-wrap items-center gap-2 mb-1 text-[11px]">
              <span className="px-2 py-0.5 rounded-full bg-[#103A40]/90 border border-[#C8B182]/40 text-[#F5E9C8] font-semibold">
                {rewardLabel}
              </span>
              {roleLabel && (
                <span className="px-2 py-0.5 rounded-full bg-[#D97736]/85 border border-orange-200/35 text-white font-semibold">
                  {roleLabel}
                </span>
              )}
              <span className="px-2 py-0.5 rounded-full bg-[#0A1929]/80 border border-white/20 text-[#F5F2EB]/85">
                {isEn ? "Open Public Resource" : "免費開放共享"}
              </span>
            </div>
            <h3
              id="dynamic-claim-modal-title"
              className="font-serif-tc text-base sm:text-lg font-bold text-[#F5F2EB] leading-snug"
            >
              {title}
            </h3>
          </div>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4 text-sm">
          <p className="text-xs sm:text-sm text-[#F5F2EB]/85 leading-relaxed">{summary}</p>

          <div className="grid grid-cols-3 gap-2.5 text-xs">
            <div className="p-2.5 rounded-xl bg-[#0A1929]/80 border border-[#C8B182]/20">
              <div className="text-[#F5F2EB]/55 text-[11px]">{isEn ? "Time Needed" : "所需時間"}</div>
              <div className="text-[#F5E9C8] font-semibold mt-0.5">{timeLabel}</div>
            </div>
            <div className="p-2.5 rounded-xl bg-[#0A1929]/80 border border-[#C8B182]/20">
              <div className="text-[#F5F2EB]/55 text-[11px]">{isEn ? "Points Earned" : "完成回饋"}</div>
              <div className="text-[#F5E9C8] font-semibold mt-0.5">{rewardLabel}</div>
            </div>
            <div className="p-2.5 rounded-xl bg-[#0A1929]/80 border border-[#C8B182]/20">
              <div className="text-[#F5F2EB]/55 text-[11px]">{isEn ? "Open Spots" : "開放名額"}</div>
              <div className="tabular-nums-strict text-emerald-300 font-semibold mt-0.5">
                {isEn
                  ? `${remaining} / ${template.capacity.slots_total} open`
                  : `${remaining} / ${template.capacity.slots_total} 名`}
              </div>
            </div>
          </div>

          <div>
            <div className="text-xs font-semibold text-[#C8B182] uppercase tracking-wider mb-1.5">
              {isEn ? "How to Help (Simple Steps)" : "怎麼幫忙？（只要簡單幾步）"}
            </div>
            <ul className="space-y-1 text-xs text-[#F5F2EB]/85 list-disc pl-5">
              {steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ul>
          </div>

          {!member ? (
            <div className="p-4 rounded-xl bg-[#0A1929]/90 border border-[#C8B182]/40 space-y-3">
              <div className="flex items-start gap-2.5">
                <LogIn className="w-5 h-5 text-[#F5E9C8] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="text-xs sm:text-sm font-bold text-[#F5E9C8]">
                    {isEn
                      ? "Sign in Free to Join This Action"
                      : "免費登入即可加入這個防詐任務"}
                  </div>
                  <p className="text-xs text-[#F5F2EB]/75 leading-relaxed">
                    {isEn
                      ? "Sign in free with your existing Google or Microsoft account (no new passwords) to save progress, submit your contribution online, and earn points. You will return right back to this action."
                      : "使用您現有的 Google 或 Microsoft 帳號免費登入（免記新密碼），就能保存任務進度、線上回報成果並累積公益點數。登入後會自動回到這個任務。"}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => startOAuthForTemplate("google")}
                  className="py-2.5 px-4 rounded-xl bg-white hover:bg-slate-100 text-slate-900 text-xs font-bold flex items-center justify-between transition cursor-pointer"
                >
                  <span>{isEn ? "Continue with Google" : "使用 Google 帳號登入"}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    {providers.google && providers.sessionReady
                      ? isEn
                        ? "Available"
                        : "可使用"
                      : isEn
                        ? "Safe Sign-In"
                        : "安全登入"}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => startOAuthForTemplate("microsoft")}
                  className="py-2.5 px-4 rounded-xl bg-[#0078D4] hover:bg-[#106EBE] text-white text-xs font-bold flex items-center justify-between transition cursor-pointer"
                >
                  <span>{isEn ? "Continue with Microsoft" : "使用 Microsoft 帳號登入"}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/20 text-white">
                    {providers.microsoft && providers.sessionReady
                      ? isEn
                        ? "Available"
                        : "可使用"
                      : isEn
                        ? "Safe Sign-In"
                        : "安全登入"}
                  </span>
                </button>
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-[#0A1929]/80 border border-[#C8B182]/30 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#C8B182]/15">
                <div className="inline-flex items-center gap-1.5 text-xs text-emerald-300 font-semibold">
                  <UserCheck className="w-4 h-4" />
                  <span>
                    {getFriendlyProviderLabel(member.oauth_provider, isEn)} · {member.display_name}
                  </span>
                </div>
                {template.capacity.actor_eligibility.length > 1 && (
                  <select
                    value={actorType}
                    onChange={(e) => setActorType(e.target.value as ActorType)}
                    aria-label={isEn ? "Participant type" : "參與身分"}
                    className="text-xs px-2.5 py-1 rounded-lg bg-[#0F2438] border border-[#C8B182]/35 text-[#F5E9C8]"
                  >
                    <option value="individual_volunteer">
                      {isEn ? "Individual Volunteer" : "個別義工"}
                    </option>
                    <option value="ngo_organization">
                      {isEn ? "NGO Organization" : "NGO 公益團體"}
                    </option>
                  </select>
                )}
              </div>

              {template.claim_form_fields.map((field) => {
                const label = isEn && field.label_en ? field.label_en : field.label;
                const placeholder =
                  isEn && field.placeholder_en ? field.placeholder_en : field.placeholder;
                const fieldVal = values[field.key];

                if (field.type === "checkbox") {
                  return (
                    <label
                      key={field.key}
                      className="flex items-start gap-2.5 text-xs text-[#F5F2EB]/90 cursor-pointer pt-1"
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(fieldVal)}
                        required={field.required}
                        onChange={(e) => updateField(field, e.target.checked)}
                        className="mt-0.5 accent-amber-500 w-4 h-4 shrink-0"
                      />
                      <span>
                        {label}
                        {field.required && <span className="text-red-300 ml-1">*</span>}
                      </span>
                    </label>
                  );
                }

                if (field.type === "select") {
                  return (
                    <div key={field.key} className="space-y-1 text-xs">
                      <label className="block text-[#F5F2EB]/80 font-medium">
                        {label}
                        {field.required && <span className="text-red-300 ml-1">*</span>}
                      </label>
                      <select
                        value={String(fieldVal ?? "")}
                        required={field.required}
                        onChange={(e) => updateField(field, e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-[#0F2438] border border-[#C8B182]/35 text-[#F5F2EB] focus:outline-none focus:border-[#F5E9C8]"
                      >
                        {(field.options ?? []).map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {isEn && opt.label_en ? opt.label_en : opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                }

                if (field.type === "multiselect" || field.type === "checklist") {
                  const selected = Array.isArray(fieldVal) ? (fieldVal as string[]) : [];
                  return (
                    <div key={field.key} className="space-y-1.5 text-xs">
                      <div className="text-[#F5F2EB]/80 font-medium">
                        {label}
                        {field.required && <span className="text-red-300 ml-1">*</span>}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {(field.options ?? []).map((opt) => {
                          const checked = selected.includes(opt.value);
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => toggleMultiValue(field, opt.value)}
                              className={`px-2.5 py-1.5 rounded-lg border text-xs transition cursor-pointer ${
                                checked
                                  ? "bg-[#103A40] border-[#F5E9C8] text-[#F5E9C8] font-semibold"
                                  : "bg-[#0F2438] border-[#C8B182]/30 text-[#F5F2EB]/75 hover:border-[#C8B182]/60"
                              }`}
                            >
                              {checked ? "✓ " : "+ "}
                              {isEn && opt.label_en ? opt.label_en : opt.label}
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
                      <label className="block text-[#F5F2EB]/80 font-medium">
                        {label}
                        {field.required && <span className="text-red-300 ml-1">*</span>}
                      </label>
                      <textarea
                        rows={3}
                        value={String(fieldVal ?? "")}
                        required={field.required}
                        placeholder={placeholder}
                        onChange={(e) => updateField(field, e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-[#0F2438] border border-[#C8B182]/35 text-[#F5F2EB] placeholder-[#F5F2EB]/40 focus:outline-none focus:border-[#F5E9C8]"
                      />
                    </div>
                  );
                }

                const inputType =
                  field.type === "number"
                    ? "number"
                    : field.type === "url"
                      ? "url"
                      : field.type === "date"
                        ? "date"
                        : "text";

                return (
                  <div key={field.key} className="space-y-1 text-xs">
                    <label className="block text-[#F5F2EB]/80 font-medium">
                      {label}
                      {field.required && <span className="text-red-300 ml-1">*</span>}
                      {field.pii_sensitive && (
                        <span className="ml-2 text-[10px] text-[#C8B182]">
                          ({isEn ? "Private — never published" : "僅供審核通知，不公開"})
                        </span>
                      )}
                    </label>
                    <input
                      type={inputType}
                      value={String(fieldVal ?? "")}
                      required={field.required}
                      placeholder={placeholder}
                      onChange={(e) => updateField(field, e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-[#0F2438] border border-[#C8B182]/35 text-[#F5F2EB] placeholder-[#F5F2EB]/40 focus:outline-none focus:border-[#F5E9C8]"
                    />
                  </div>
                );
              })}

              {piiHits.length > 0 && (
                <div className="rounded-lg bg-red-950/70 border border-red-400/50 px-3 py-2 text-xs text-red-200 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-red-300" />
                  <span>
                    {isEn
                      ? `Potential PII detected in public field (${piiHits.map((h) => h.en).join(", ")}). It will be automatically masked before storage.`
                      : `公開欄位偵測到疑似個資（${piiHits.map((h) => h.zh).join("、")}），送出時系統將自動遮罩保護。`}
                  </span>
                </div>
              )}
            </div>
          )}

          {error && (
            <div className="rounded-lg bg-red-950/70 border border-red-400/50 px-3 py-2 text-xs text-red-200">
              {error}
            </div>
          )}

          <div className="pt-1 flex items-center justify-between gap-2.5">
            <span className="inline-flex items-center gap-1 text-[11px] text-[#F5F2EB]/60">
              <ShieldCheck className="w-3.5 h-3.5 text-[#C8B182]" />
              {isEn ? "Personal info auto-hidden · Open resource" : "自動隱藏個資・免費開放共享"}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg border border-[#C8B182]/30 text-[#F5F2EB]/80 hover:text-white text-xs sm:text-sm transition cursor-pointer"
              >
                {isEn ? "Cancel" : "關閉"}
              </button>
              {member && (
                <button
                  type="submit"
                  disabled={submitting || remaining === 0}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[#D97736] hover:bg-[#BF6425] disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-semibold transition cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {submitting
                      ? isEn
                        ? "Submitting..."
                        : "提交中..."
                      : isEn
                        ? "Confirm & Join Mission"
                        : "確認加入打詐蜂群"}
                  </span>
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
