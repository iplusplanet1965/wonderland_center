"use client";

import Link from "next/link";
import { X } from "lucide-react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { humanizePublicText } from "@/config/plainLanguage";
import type { SwarmMetadataRecord, TaskClaimRecord, TaskTemplateRecord } from "@/types/template";

export const PENDING_CLAIM_TEMPLATE_KEY = "wonderland_pending_claim_template";

interface DynamicClaimModalProps {
  template: TaskTemplateRecord | null;
  onClose: () => void;
  onClaimed: (claim: TaskClaimRecord, updatedTemplate: TaskTemplateRecord) => void;
  roleMap?: Map<string, SwarmMetadataRecord>;
}

export function DynamicClaimModal({ template, onClose }: DynamicClaimModalProps) {
  const { isEn } = useLocale();
  if (!template) return null;
  const en = template.extra_metadata?.i18n?.en;
  const title = humanizePublicText(isEn && en ? en.title : template.title, isEn);
  const summary = humanizePublicText(isEn && en ? en.summary : template.summary, isEn);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div role="dialog" aria-modal="true" aria-labelledby="static-task-title" className="w-full max-w-lg rounded-2xl bg-white p-6 space-y-4 text-slate-800">
        <div className="flex items-start justify-between gap-4">
          <h2 id="static-task-title" className="text-xl font-bold">{title}</h2>
          <button type="button" onClick={onClose} aria-label={isEn ? "Close" : "關閉"}>
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
        <p>{summary}</p>
        <p>{isEn
          ? "This is an introduction to volunteer tasks. Online registration and task claims are not yet open, and this page does not collect personal data."
          : "此處僅介紹義工任務。目前線上報名與任務認領尚未開放，本頁不收集個人資料。"}</p>
        <Link href="/volunteer" onClick={onClose} className="inline-block underline">
          {isEn ? "About Volunteering" : "認識義工服務"}
        </Link>
      </div>
    </div>
  );
}
