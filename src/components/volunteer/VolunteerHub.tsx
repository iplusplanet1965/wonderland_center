"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, Clock, Coins, Laptop, MapPin, Send, X } from "lucide-react";
import {
  TaskFilterBar,
  type VolunteerFilterState,
} from "@/components/volunteer/TaskFilterBar";
import {
  VolunteerPassport,
  type PassportAssignment,
} from "@/components/volunteer/VolunteerPassport";
import { PREVIEW_VOLUNTEER_TASKS } from "@/config/homeData";
import { useLocale } from "@/components/i18n/LocaleProvider";
import type { VolunteerTaskSummary } from "@/types/volunteer";

const FULL_VOLUNTEER_TASKS: VolunteerTaskSummary[] = [
  ...PREVIEW_VOLUNTEER_TASKS,
  {
    id: "task-legal-pii-review",
    title: "審閱《NGO 詐騙通報證據保全與個資法合規檢核表》初稿",
    titleEn: "Review Draft: NGO Scam Evidence Preservation & Privacy Law Checklist",
    organization: "法律法遵與個資合規工作小組",
    organizationEn: "Legal Compliance & Data Governance Group",
    summary: "協助確認通報範本符合個資法最小化原則與檢警受理報案實務要點。",
    summaryEn:
      "Verify that our intake templates meet data-minimization standards and law-enforcement evidence requirements.",
    issueSlug: "digital-privacy-data-sovereignty",
    mode: "remote",
    commitment: "weekly_2_4h",
    estimatedHours: "每週 2 小時",
    estimatedHoursEn: "2 hrs / week",
    skills: ["法律法遵", "內容寫作"],
    skillsEn: ["Legal & Compliance", "Writing"],
    rewardPoints: 400,
    spotsLeft: 2,
  },
  {
    id: "task-multilingual-fraud-card",
    title: "翻譯「AI 語音詐騙 3 步驟自保卡」為英文與東南亞語版本",
    titleEn: "Translate '3-Step AI Voice Scam Defense Card' into SE Asian Languages",
    organization: "跨國公民科技協作小組",
    organizationEn: "Cross-Border Civic Tech Group",
    summary: "協助移工、新住民與跨國 NGO 夥伴即時取得可轉傳的圖卡文字。",
    summaryEn:
      "Deliver clear, shareable mobile safety cards for migrant workers, immigrant families, and regional NGOs.",
    issueSlug: "ai-security-anti-fraud",
    mode: "remote",
    commitment: "micro_30m",
    estimatedHours: "30 分鐘微任務",
    estimatedHoursEn: "30-min micro-task",
    skills: ["翻譯", "內容寫作"],
    skillsEn: ["Translation", "Writing"],
    rewardPoints: 160,
    spotsLeft: 5,
    urgent: true,
  },
  {
    id: "task-community-workshop-host",
    title: "擔任社區關懷據點「高齡防詐演練工作坊」實體協作助教",
    titleEn: "Facilitate an Onsite 'Senior Anti-Fraud Drill' Community Workshop",
    organization: "高齡社區防詐教案組",
    organizationEn: "Senior Community Anti-Fraud Guild",
    summary: "現場引導長輩演練家庭通關密語與辨識可疑 LINE 連結（台北／台中場次）。",
    summaryEn:
      "Guide older adults through family safe-word drills and phishing link checks (Taipei / Taichung hubs).",
    issueSlug: "senior-anti-fraud-protection",
    mode: "onsite",
    commitment: "project",
    estimatedHours: "單場 3 小時",
    estimatedHoursEn: "3-hr session",
    skills: ["設計", "內容寫作"],
    skillsEn: ["Design", "Writing"],
    rewardPoints: 350,
    spotsLeft: 4,
  },
];

const INITIAL_PASSPORT: PassportAssignment[] = [
  {
    id: "asg-init-1",
    taskTitle: "【護照流程示範】協助社福團體檢視 SPF/DKIM/DMARC 防釣魚設定",
    taskTitleEn: "[Passport Demo] Audit SPF/DKIM/DMARC Anti-Spoofing DNS for Grassroots NGOs",
    organization: "NGO 數位隱私義診團（籌備組）",
    organizationEn: "NGO Digital Privacy Clinic (Founding Track)",
    status: "CLAIMED",
    hours: 2.5,
    points: 450,
    date: "2026-12-15",
  },
  {
    id: "asg-init-2",
    taskTitle: "【護照流程示範】審閱《中小型 NGO 釣魚應變 SOP v1.2》第 3 節範本",
    taskTitleEn: "[Passport Demo] Review Section 3 of NGO Phishing Response SOP v1.2",
    organization: "水月道場資安籌備組（邀請共筆中）",
    organizationEn: "Haven of Hope Security Track (Inviting Co-Editors)",
    status: "CLAIMED",
    hours: 3.0,
    points: 300,
    date: "2026-12-13",
  },
];

export function VolunteerPageHeader() {
  const { isEn } = useLocale();
  return (
    <div className="border-b border-[var(--color-border-subtle)] pb-5 space-y-2.5">
      <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-action-coral)]">
        Volunteer Task Wall & Passport · Founding Enrollment
      </span>
      <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--color-trust-navy)]">
        {isEn ? "Volunteer Recruitment & Mission Filter Wall" : "義工招募與任務篩選牆"}
      </h1>
      <p className="text-sm text-[var(--color-ink-secondary)] max-w-3xl">
        {isEn
          ? "From 30-minute remote micro-tasks to thematic working groups, every approved contribution is logged in your Volunteer Passport and rewarded on our immutable double-entry ledger."
          : "從 30 分鐘遠端微任務到專題工作小組，每筆經核准的投入皆會記錄於個人義工護照，並透過不可變複式帳本頒發 WonderPoints 與不可轉讓聲譽值。"}
      </p>
      <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-2.5 text-xs text-amber-900 leading-relaxed max-w-3xl">
        {isEn
          ? "Enrollment Notice: All NGO alliance partnerships are currently in founding invitation / open application stage, and all volunteer registrations and task claims enter Pending Review for Secretariat approval."
          : "招募與審核公告：本聯盟目前處於創始邀請締盟與開放招募期，所有義工報名人數與任務認領均為「核准申請中（Pending Review）」，經秘書處審核通知後正式啟用。"}
      </div>
    </div>
  );
}

export function VolunteerHub() {
  const { isEn } = useLocale();
  const [filters, setFilters] = useState<VolunteerFilterState>({
    mode: "all",
    commitment: "all",
    skill: "ALL",
  });
  const [assignments, setAssignments] = useState<PassportAssignment[]>(INITIAL_PASSPORT);
  const [claimedIds, setClaimedIds] = useState<string[]>([]);
  const [activeTask, setActiveTask] = useState<VolunteerTaskSummary | null>(null);

  const [displayName, setDisplayName] = useState("");
  const [contact, setContact] = useState("volunteer@example.org");
  const [role, setRole] = useState<"volunteer" | "stipend_partner" | "ngo_partner">("volunteer");
  const [skillsNote, setSkillsNote] = useState("");
  const [consent, setConsent] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const filteredTasks = useMemo(() => {
    return FULL_VOLUNTEER_TASKS.filter((task) => {
      if (filters.mode !== "all" && task.mode !== filters.mode) return false;
      if (filters.commitment !== "all" && task.commitment !== filters.commitment) return false;
      if (filters.skill !== "ALL" && !task.skills.includes(filters.skill)) return false;
      return true;
    });
  }, [filters]);

  async function handleClaimSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!activeTask) return;
    setError(null);
    setSubmitting(true);

    const finalName = displayName.trim() || (isEn ? "Haven of Hope Volunteer" : "希望之園義工夥伴");

    try {
      const res = await fetch("/api/volunteer", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          display_name: finalName,
          contact,
          role,
          task_id: activeTask.id,
          skills_note:
            skillsNote.trim() ||
            (isEn ? `Claimed mission: ${activeTask.titleEn}` : `認領任務：${activeTask.title}`),
          consent,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; id?: string; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error ?? (isEn ? "Submission failed. Please check all fields." : "送出失敗，請檢查欄位。"));
        return;
      }

      setClaimedIds((prev) => (prev.includes(activeTask.id) ? prev : [...prev, activeTask.id]));
      setAssignments((prev) => [
        {
          id: data.id ?? `asg-${Date.now()}`,
          taskTitle: activeTask.title,
          taskTitleEn: activeTask.titleEn,
          organization: activeTask.organization,
          organizationEn: activeTask.organizationEn,
          status: "CLAIMED",
          hours: activeTask.commitment === "micro_30m" ? 0.5 : 2.0,
          points: activeTask.rewardPoints,
          date: new Date().toISOString().slice(0, 10),
        },
        ...prev,
      ]);
      setSuccessMsg(
        isEn
          ? `Mission claimed (Ref: ${data.id}) and added to your Volunteer Passport below!`
          : `已成功認領任務（報名編號 ${data.id}），紀錄已同步寫入下方義工護照！`
      );
      setActiveTask(null);
      setSkillsNote("");
    } catch {
      setError(isEn ? "Network error. Please try again later." : "連線失敗，請稍後再試。");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-8">
      <TaskFilterBar
        filters={filters}
        onChange={setFilters}
        matchedCount={filteredTasks.length}
      />

      {successMsg && (
        <div className="rounded-xl bg-[var(--color-eco-teal-soft)] border border-teal-300 px-4 py-3 text-sm font-bold text-[var(--color-eco-teal-deep)] flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {filteredTasks.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredTasks.map((task) => {
            const isClaimed = claimedIds.includes(task.id);
            const skills = isEn ? task.skillsEn : task.skills;
            return (
              <article
                key={task.id}
                className="ngo-card p-6 flex flex-col justify-between gap-5 hover:border-[var(--color-action-coral)]/50 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-trust-navy-soft)] text-[var(--color-trust-navy)] px-2.5 py-0.5 text-xs font-bold">
                      {task.mode === "remote" ? (
                        <>
                          <Laptop className="w-3.5 h-3.5" />
                          {isEn ? "Remote" : "線上遠端"}
                        </>
                      ) : (
                        <>
                          <MapPin className="w-3.5 h-3.5" />
                          {task.mode === "onsite"
                            ? isEn
                              ? "Onsite"
                              : "實體現場"
                            : isEn
                              ? "Hybrid"
                              : "混合協作"}
                        </>
                      )}
                    </span>

                    <span className="tabular-nums-strict inline-flex items-center gap-1 rounded-full bg-[var(--color-eco-teal-soft)] text-[var(--color-eco-teal-deep)] px-2.5 py-0.5 text-xs font-bold">
                      <Coins className="w-3.5 h-3.5" />+{task.rewardPoints} WP
                    </span>
                  </div>

                  <div>
                    <div className="text-xs font-semibold text-[var(--color-ink-muted)]">
                      {isEn ? task.organizationEn : task.organization}
                    </div>
                    <h2 className="mt-1 text-base font-bold text-[var(--color-ink-primary)] leading-snug">
                      {isEn ? task.titleEn : task.title}
                    </h2>
                  </div>

                  <p className="text-sm text-[var(--color-ink-secondary)] leading-relaxed">
                    {isEn ? task.summaryEn : task.summary}
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    {skills.map((s) => (
                      <span
                        key={s}
                        className="rounded-md bg-slate-100 border border-[var(--color-border-subtle)] px-2 py-0.5 text-xs font-medium text-[var(--color-ink-secondary)]"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-[var(--color-border-subtle)] flex items-center justify-between gap-2">
                  <div className="text-xs text-[var(--color-ink-muted)] space-y-0.5">
                    <div className="inline-flex items-center gap-1 font-semibold text-[var(--color-ink-secondary)]">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{isEn ? task.estimatedHoursEn : task.estimatedHours}</span>
                    </div>
                    <div className="tabular-nums-strict">
                      {isEn
                        ? `${Math.max(0, task.spotsLeft - (isClaimed ? 1 : 0))} slots open (reviewing)`
                        : `預計招募 ${Math.max(0, task.spotsLeft - (isClaimed ? 1 : 0))} 名（核准申請中）`}
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={isClaimed}
                    onClick={() => {
                      setError(null);
                      setActiveTask(task);
                    }}
                    className={`rounded-lg px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                      isClaimed
                        ? "bg-[var(--color-eco-teal-soft)] text-[var(--color-eco-teal-deep)] cursor-default"
                        : "bg-[var(--color-action-coral)] hover:bg-[var(--color-action-coral-hover)] text-white"
                    }`}
                  >
                    {isClaimed
                      ? isEn
                        ? "✓ Pending Review"
                        : "✓ 核准申請中"
                      : isEn
                        ? "Apply for Task"
                        : "申請認領"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="ngo-card p-8 text-center text-sm text-[var(--color-ink-muted)]">
          {isEn
            ? "No missions match the selected filters. Try broadening your criteria."
            : "目前篩選條件無符合任務，請放寬專長或時長條件再試。"}
        </div>
      )}

      <VolunteerPassport assignments={assignments} />

      {activeTask && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={isEn ? "Claim Volunteer Mission" : "認領義工任務"}
          onClick={() => setActiveTask(null)}
        >
          <form
            onSubmit={handleClaimSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl bg-white p-6 space-y-4 shadow-2xl border border-[var(--color-border-subtle)]"
          >
            <div className="flex items-start justify-between gap-3 border-b border-[var(--color-border-subtle)] pb-3">
              <div>
                <div className="text-xs font-bold text-[var(--color-action-coral)]">
                  {isEn
                    ? `Claim Mission · +${activeTask.rewardPoints} WP`
                    : `認領義工任務 · +${activeTask.rewardPoints} WP`}
                </div>
                <h3 className="text-base font-extrabold text-[var(--color-trust-navy)] mt-0.5">
                  {isEn ? activeTask.titleEn : activeTask.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveTask(null)}
                className="p-1 rounded-lg hover:bg-slate-100 text-[var(--color-ink-muted)] cursor-pointer"
                aria-label={isEn ? "Close modal" : "關閉視窗"}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block space-y-1 text-xs font-semibold">
                <span>{isEn ? "Name / Organization *" : "稱呼／單位名稱 *"}</span>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder={isEn ? "Haven of Hope Volunteer" : "希望之園義工夥伴"}
                  className="w-full rounded-lg border border-[var(--color-border-strong)] px-3 py-2 text-sm font-normal"
                />
              </label>
              <label className="block space-y-1 text-xs font-semibold">
                <span>{isEn ? "Contact Email *" : "聯絡 Email 或方式 *"}</span>
                <input
                  type="text"
                  required
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  className="w-full rounded-lg border border-[var(--color-border-strong)] px-3 py-2 text-sm font-normal"
                />
              </label>
            </div>

            <label className="block space-y-1 text-xs font-semibold">
              <span>{isEn ? "Participation Role" : "參與身分"}</span>
              <select
                value={role}
                onChange={(e) =>
                  setRole(e.target.value as "volunteer" | "stipend_partner" | "ngo_partner")
                }
                className="w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 py-2 text-sm font-normal"
              >
                <option value="volunteer">
                  {isEn
                    ? "Civic Volunteer (Micro-tasks / Skills)"
                    : "公益義工（微任務／專長協作）"}
                </option>
                <option value="stipend_partner">
                  {isEn
                    ? "Long-Term Stipend Collaborator"
                    : "領取少量薪酬的長期協作夥伴"}
                </option>
                <option value="ngo_partner">
                  {isEn ? "NGO Partner Representative" : "公益團體代表（預約交流）"}
                </option>
              </select>
            </label>

            <label className="block space-y-1 text-xs font-semibold">
              <span>{isEn ? "Availability & Skills Note" : "可投入時段或專長備註"}</span>
              <textarea
                rows={3}
                value={skillsNote}
                onChange={(e) => setSkillsNote(e.target.value)}
                placeholder={
                  isEn
                    ? "e.g., Available Wednesday evenings; background in DNS / cybersecurity"
                    : "例如：本週三晚上可協助審閱，具備 DNS / 資安背景"
                }
                className="w-full rounded-lg border border-[var(--color-border-strong)] px-3 py-2 text-sm font-normal"
              />
            </label>

            <label className="flex items-start gap-2 text-xs text-[var(--color-ink-secondary)] cursor-pointer">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[var(--color-trust-navy)]"
              />
              <span>
                {isEn
                  ? "I consent to be contacted strictly regarding this mission under the Alliance Privacy Charter."
                  : "同意聯盟僅於本任務協作範圍內與我聯繫，並遵守隱私保護原則。"}
              </span>
            </label>

            {error && (
              <div className="text-xs font-bold text-[var(--color-alert-crimson)]">{error}</div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setActiveTask(null)}
                className="rounded-lg border border-[var(--color-border-strong)] px-4 py-2 text-xs font-bold text-[var(--color-ink-secondary)] cursor-pointer"
              >
                {isEn ? "Cancel" : "取消"}
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-action-coral)] hover:bg-[var(--color-action-coral-hover)] px-4 py-2 text-xs font-bold text-white cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>
                  {submitting
                    ? isEn
                      ? "Submitting..."
                      : "送出中..."
                    : isEn
                      ? "Confirm Claim & Add to Passport"
                      : "確認認領並寫入護照"}
                </span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
