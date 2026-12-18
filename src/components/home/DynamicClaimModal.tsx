"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, ShieldCheck, X } from "lucide-react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { sanitizePiiText } from "@/lib/security/piiSanitizer";
import type {
  ActorType,
  DynamicFieldDefinition,
  TaskClaimRecord,
  TaskTemplateRecord,
} from "@/types/template";

interface DynamicClaimModalProps {
  template: TaskTemplateRecord | null;
  onClose: () => void;
  onClaimed: (claim: TaskClaimRecord, updatedTemplate: TaskTemplateRecord) => void;
}

export function DynamicClaimModal({
  template,
  onClose,
  onClaimed,
}: DynamicClaimModalProps) {
  const { isEn } = useLocale();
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
    setValues(defaults);
    setActorType(
      template.participation_mode === "ngo" ? "ngo_organization" : "individual_volunteer"
    );
    setError(null);
    setPiiHits([]);
  }, [template]);

  if (!template) return null;

  const en = template.extra_metadata?.i18n?.en;
  const title = isEn && en ? en.title : template.title;
  const summary = isEn && en ? en.summary : template.summary;
  const timeLabel = isEn && en ? en.time_label : template.effort.time_label;
  const rewardLabel = isEn && en ? en.reward_label : template.incentive.reward_label;
  const steps = isEn && en?.steps ? en.steps : template.steps;
  const remaining = Math.max(0, template.capacity.slots_total - template.capacity.slots_claimed);

  function updateField(field: DynamicFieldDefinition, nextVal: unknown) {
    setValues((prev) => {
      const updated = { ...prev, [field.key]: nextVal };
      // Check non-sensitive text/textarea fields for accidental PII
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
    if (!template) return;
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
        setError(data.errors?.join(" · ") || data.error || (isEn ? "Failed to submit claim" : "提交認領失敗，請檢查必填欄位"));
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
          <img
            src={template.cover_image_url}
            alt={title}
            className="w-full h-full object-cover"
          />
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
              <span className="px-2 py-0.5 rounded-full bg-[#0A1929]/80 border border-white/20 text-[#F5F2EB]/85">
                {template.governance.license}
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4 text-sm">
          <p className="text-xs sm:text-sm text-[#F5F2EB]/85 leading-relaxed">{summary}</p>

          <div className="grid grid-cols-3 gap-2.5 text-xs">
            <div className="p-2.5 rounded-xl bg-[#0A1929]/80 border border-[#C8B182]/20">
              <div className="text-[#F5F2EB]/55 text-[11px]">{isEn ? "Effort" : "預估投入"}</div>
              <div className="text-[#F5E9C8] font-semibold mt-0.5">{timeLabel}</div>
            </div>
            <div className="p-2.5 rounded-xl bg-[#0A1929]/80 border border-[#C8B182]/20">
              <div className="text-[#F5F2EB]/55 text-[11px]">{isEn ? "Incentive" : "獎勵與紀錄"}</div>
              <div className="text-[#F5E9C8] font-semibold mt-0.5">{rewardLabel}</div>
            </div>
            <div className="p-2.5 rounded-xl bg-[#0A1929]/80 border border-[#C8B182]/20">
              <div className="text-[#F5F2EB]/55 text-[11px]">{isEn ? "Open Capacity" : "開放名額"}</div>
              <div className="tabular-nums-strict text-emerald-300 font-semibold mt-0.5">
                {isEn
                  ? `${remaining} / ${template.capacity.slots_total} open`
                  : `${remaining} / ${template.capacity.slots_total} 名`}
              </div>
            </div>
          </div>

          <div>
            <div className="text-xs font-semibold text-[#C8B182] uppercase tracking-wider mb-1.5">
              {isEn ? "Execution Steps & Deliverables" : "模板執行步驟與交付物"}
            </div>
            <ul className="space-y-1 text-xs text-[#F5F2EB]/85 list-disc pl-5">
              {steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ul>
          </div>

          {/* Dynamic Claim Fields driven by claim_form_fields JSON */}
          <div className="p-4 rounded-xl bg-[#0A1929]/80 border border-[#C8B182]/30 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-semibold text-[#F5E9C8]">
                {isEn
                  ? "Quick-Claim Application (Dynamic Schema Form)"
                  : "快速認領與帳號申請（動態樣板表單）"}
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

          {error && (
            <div className="rounded-lg bg-red-950/70 border border-red-400/50 px-3 py-2 text-xs text-red-200">
              {error}
            </div>
          )}

          <div className="pt-1 flex items-center justify-between gap-2.5">
            <span className="inline-flex items-center gap-1 text-[11px] text-[#F5F2EB]/60">
              <ShieldCheck className="w-3.5 h-3.5 text-[#C8B182]" />
              {isEn ? "PII-safe & CC BY-SA 4.0" : "PII 自動保護・CC BY-SA 4.0"}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg border border-[#C8B182]/30 text-[#F5F2EB]/80 hover:text-white text-xs sm:text-sm transition cursor-pointer"
              >
                {isEn ? "Cancel" : "關閉"}
              </button>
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
                      ? "Confirm & Claim Template"
                      : "確認加入並認領"}
                </span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
