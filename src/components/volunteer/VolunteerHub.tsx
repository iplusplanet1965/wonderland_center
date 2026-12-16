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
import type { VolunteerTaskSummary } from "@/types/volunteer";

const FULL_VOLUNTEER_TASKS: VolunteerTaskSummary[] = [
  ...PREVIEW_VOLUNTEER_TASKS,
  {
    id: "task-legal-pii-review",
    title: "審閱《NGO 詐騙通報證據保全與個資法合規檢核表》初稿",
    organization: "法律法遵與個資合規工作小組",
    summary: "協助確認通報範本符合個資法最小化原則與檢警受理報案實務要點。",
    issueSlug: "digital-privacy-data-sovereignty",
    mode: "remote",
    commitment: "weekly_2_4h",
    estimatedHours: "每週 2 小時",
    skills: ["法律法遵", "內容寫作"],
    rewardPoints: 400,
    spotsLeft: 2,
  },
  {
    id: "task-multilingual-fraud-card",
    title: "翻譯「AI 語音詐騙 3 步驟自保卡」為英文與東南亞語版本",
    organization: "跨國公民科技協作小組",
    summary: "協助移工、新住民與跨國 NGO 夥伴即時取得可轉傳的圖卡文字。",
    issueSlug: "ai-security-anti-fraud",
    mode: "remote",
    commitment: "micro_30m",
    estimatedHours: "30 分鐘微任務",
    skills: ["翻譯", "內容寫作"],
    rewardPoints: 160,
    spotsLeft: 5,
    urgent: true,
  },
  {
    id: "task-community-workshop-host",
    title: "擔任社區關懷據點「高齡防詐演練工作坊」實體協作助教",
    organization: "高齡社區防詐教案組",
    summary: "現場引導長輩演練家庭通關密語與辨識可疑 LINE 連結（台北／台中場次）。",
    issueSlug: "senior-anti-fraud-protection",
    mode: "onsite",
    commitment: "project",
    estimatedHours: "單場 3 小時",
    skills: ["設計", "內容寫作"],
    rewardPoints: 350,
    spotsLeft: 4,
  },
];

const INITIAL_PASSPORT: PassportAssignment[] = [
  {
    id: "asg-init-1",
    taskTitle: "協助 2 家中小型社福團體檢視 SPF/DKIM/DMARC 防釣魚設定",
    organization: "NGO 數位隱私義診團",
    status: "VERIFIED",
    hours: 2.5,
    points: 450,
    date: "2026-12-15",
  },
  {
    id: "asg-init-2",
    taskTitle: "審閱《中小型 NGO 釣魚應變 SOP v1.2》第 3 節範本",
    organization: "公民資安協防網",
    status: "VERIFIED",
    hours: 3.0,
    points: 300,
    date: "2026-12-13",
  },
];

export function VolunteerHub() {
  const [filters, setFilters] = useState<VolunteerFilterState>({
    mode: "all",
    commitment: "all",
    skill: "全部專長",
  });
  const [assignments, setAssignments] = useState<PassportAssignment[]>(INITIAL_PASSPORT);
  const [claimedIds, setClaimedIds] = useState<string[]>([]);
  const [activeTask, setActiveTask] = useState<VolunteerTaskSummary | null>(null);

  // Claim modal form fields
  const [displayName, setDisplayName] = useState("希望之園義工夥伴");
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
      if (filters.skill !== "全部專長" && !task.skills.includes(filters.skill)) return false;
      return true;
    });
  }, [filters]);

  async function handleClaimSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!activeTask) return;
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/volunteer", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          display_name: displayName,
          contact,
          role,
          task_id: activeTask.id,
          skills_note: skillsNote.trim() || `認領任務：${activeTask.title}`,
          consent,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; id?: string; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error ?? "送出失敗，請檢查欄位。");
        return;
      }

      setClaimedIds((prev) => (prev.includes(activeTask.id) ? prev : [...prev, activeTask.id]));
      setAssignments((prev) => [
        {
          id: data.id ?? `asg-${Date.now()}`,
          taskTitle: activeTask.title,
          organization: activeTask.organization,
          status: "CLAIMED",
          hours: activeTask.commitment === "micro_30m" ? 0.5 : 2.0,
          points: activeTask.rewardPoints,
          date: new Date().toISOString().slice(0, 10),
        },
        ...prev,
      ]);
      setSuccessMsg(`已成功認領任務（報名編號 ${data.id}），紀錄已同步寫入下方義工護照！`);
      setActiveTask(null);
      setSkillsNote("");
    } catch {
      setError("連線失敗，請稍後再試。");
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

      {/* Task Grid */}
      {filteredTasks.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredTasks.map((task) => {
            const isClaimed = claimedIds.includes(task.id);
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
                          線上遠端
                        </>
                      ) : (
                        <>
                          <MapPin className="w-3.5 h-3.5" />
                          {task.mode === "onsite" ? "實體現場" : "混合協作"}
                        </>
                      )}
                    </span>

                    <span className="tabular-nums-strict inline-flex items-center gap-1 rounded-full bg-[var(--color-eco-teal-soft)] text-[var(--color-eco-teal-deep)] px-2.5 py-0.5 text-xs font-bold">
                      <Coins className="w-3.5 h-3.5" />+{task.rewardPoints} WP
                    </span>
                  </div>

                  <div>
                    <div className="text-xs font-semibold text-[var(--color-ink-muted)]">
                      {task.organization}
                    </div>
                    <h2 className="mt-1 text-base font-bold text-[var(--color-ink-primary)] leading-snug">
                      {task.title}
                    </h2>
                  </div>

                  <p className="text-sm text-[var(--color-ink-secondary)] leading-relaxed">
                    {task.summary}
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    {task.skills.map((s) => (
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
                      <span>{task.estimatedHours}</span>
                    </div>
                    <div className="tabular-nums-strict">
                      尚餘 {Math.max(0, task.spotsLeft - (isClaimed ? 1 : 0))} 名額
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
                    {isClaimed ? "✓ 已認領" : "認領任務"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="ngo-card p-8 text-center text-sm text-[var(--color-ink-muted)]">
          目前篩選條件無符合任務，請放寬專長或時長條件再試。
        </div>
      )}

      {/* Volunteer Passport */}
      <VolunteerPassport assignments={assignments} />

      {/* Claim Task Modal */}
      {activeTask && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="認領義工任務"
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
                  認領義工任務 · +{activeTask.rewardPoints} WP
                </div>
                <h3 className="text-base font-extrabold text-[var(--color-trust-navy)] mt-0.5">
                  {activeTask.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveTask(null)}
                className="p-1 rounded-lg hover:bg-slate-100 text-[var(--color-ink-muted)] cursor-pointer"
                aria-label="關閉視窗"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block space-y-1 text-xs font-semibold">
                <span>稱呼／單位名稱 *</span>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full rounded-lg border border-[var(--color-border-strong)] px-3 py-2 text-sm font-normal"
                />
              </label>
              <label className="block space-y-1 text-xs font-semibold">
                <span>聯絡 Email 或方式 *</span>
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
              <span>參與身分</span>
              <select
                value={role}
                onChange={(e) =>
                  setRole(e.target.value as "volunteer" | "stipend_partner" | "ngo_partner")
                }
                className="w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 py-2 text-sm font-normal"
              >
                <option value="volunteer">公益義工（微任務／專長協作）</option>
                <option value="stipend_partner">領取少量薪酬的長期協作夥伴</option>
                <option value="ngo_partner">公益團體代表（預約交流）</option>
              </select>
            </label>

            <label className="block space-y-1 text-xs font-semibold">
              <span>可投入時段或專長備註</span>
              <textarea
                rows={3}
                value={skillsNote}
                onChange={(e) => setSkillsNote(e.target.value)}
                placeholder="例如：本週三晚上可協助審閱，具備 DNS / 資安背景"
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
              <span>同意聯盟僅於本任務協作範圍內與我聯繫，並遵守隱私保護原則。</span>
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
                取消
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-action-coral)] hover:bg-[var(--color-action-coral-hover)] px-4 py-2 text-xs font-bold text-white cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{submitting ? "送出中..." : "確認認領並寫入護照"}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
