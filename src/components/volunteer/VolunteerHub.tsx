"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Coins,
  Compass,
  Database,
  Globe,
  Lock,
  Megaphone,
  Microscope,
  Radar,
  Scale,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  Wrench,
} from "lucide-react";
import { useMemberPortal } from "@/components/auth/MemberPortalProvider";
import {
  DynamicClaimModal,
  PENDING_CLAIM_TEMPLATE_KEY,
} from "@/components/home/DynamicClaimModal";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { VolunteerPassport } from "@/components/volunteer/VolunteerPassport";
import type {
  HomepageApiPayload,
  IssueTagTone,
  MemberClaimItem,
  ParticipationMode,
  SwarmMetadataRecord,
  TaskClaimRecord,
  TaskTemplateRecord,
} from "@/types/template";

const TONE_BADGE: Record<IssueTagTone, string> = {
  alert: "bg-red-50 text-red-800 border-red-200",
  gold: "bg-amber-50 text-amber-800 border-amber-200",
  orange: "bg-orange-50 text-orange-800 border-orange-200",
  sky: "bg-sky-50 text-sky-800 border-sky-200",
  emerald: "bg-emerald-50 text-emerald-800 border-emerald-200",
};

const MODE_LABELS: Record<ParticipationMode, { zh: string; en: string }> = {
  microtask: { zh: "個別義工微任務", en: "Micro-Task" },
  ngo: { zh: "NGO 整團模板", en: "NGO Package" },
  forum: { zh: "論壇懸賞共筆", en: "Forum Bounty" },
  group: { zh: "專題工作小組", en: "Working Group" },
};

function SwarmRoleIcon({ iconKey, className }: { iconKey: string; className?: string }) {
  switch (iconKey) {
    case "radar":
      return <Radar className={className} />;
    case "microscope":
      return <Microscope className={className} />;
    case "sparkles":
      return <Sparkles className={className} />;
    case "wrench":
      return <Wrench className={className} />;
    case "compass":
      return <Compass className={className} />;
    case "scale":
      return <Scale className={className} />;
    case "users":
      return <Users className={className} />;
    case "globe":
      return <Globe className={className} />;
    case "megaphone":
      return <Megaphone className={className} />;
    case "book-open":
      return <BookOpen className={className} />;
    case "lock":
      return <Lock className={className} />;
    default:
      return <ShieldCheck className={className} />;
  }
}

export function VolunteerPageHeader({ storage }: { storage: "d1" | "memory-fallback" }) {
  const { isEn } = useLocale();
  return (
    <div className="border-b border-[var(--color-border-subtle)] pb-5 space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-action-coral)]">
          Anti-Fraud Swarm · Data-Driven Recruitment
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 border border-[var(--color-border-subtle)] px-2 py-0.5 text-[11px] font-semibold text-[var(--color-ink-secondary)]">
          <Database className="w-3 h-3" />
          {storage === "d1"
            ? isEn
              ? "Live D1 + M365 SharePoint Ready"
              : "D1 動態驅動・M365 SharePoint 就緒"
            : isEn
              ? "Seed Preview Mode"
              : "種子預覽模式"}
        </span>
      </div>
      <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--color-trust-navy)]">
        {isEn
          ? "Anti-Fraud Swarm Volunteer Recruitment Hub"
          : "打詐蜂群義工招募中心與任務護照"}
      </h1>
      <p className="text-sm text-[var(--color-ink-secondary)] max-w-3xl leading-relaxed">
        {isEn
          ? "All squad roles and mission templates are metadata-driven and extensible via M365 SharePoint. Sign in with Google or Microsoft OAuth (no M365 license required), claim a mission, submit deliverables online, and earn verified WP & governance Credit."
          : "所有蜂群職能分隊與任務樣板皆由 Metadata 動態驅動，支援透過 M365 SharePoint 後台隨時擴充。使用 Google 或 Microsoft OAuth 登入（不消耗 M365 授權），即可一鍵加入樣板、線上交件並於護照累積核實點數。"}
      </p>
    </div>
  );
}

export function VolunteerHub({ initialPayload }: { initialPayload: HomepageApiPayload }) {
  const { isEn } = useLocale();
  const { member, openAuthModal } = useMemberPortal();
  const [templates, setTemplates] = useState<TaskTemplateRecord[]>(initialPayload.task_templates);
  const swarmRoles: SwarmMetadataRecord[] = initialPayload.swarm_roles ?? [];

  const [activeRole, setActiveRole] = useState<string>("all");
  const [activeMode, setActiveMode] = useState<"all" | ParticipationMode>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [modalTemplate, setModalTemplate] = useState<TaskTemplateRecord | null>(null);
  const [memberClaims, setMemberClaims] = useState<MemberClaimItem[]>([]);
  const [claimsLoading, setClaimsLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const roleMap = useMemo(
    () => new Map(swarmRoles.map((r) => [r.code, r])),
    [swarmRoles]
  );

  const loadMemberClaims = useCallback(async () => {
    if (!member) {
      setMemberClaims([]);
      return;
    }
    setClaimsLoading(true);
    try {
      const resp = await fetch("/api/v1/members/me/claims", { cache: "no-store" });
      if (resp.ok) {
        const data = (await resp.json()) as { claims?: MemberClaimItem[] };
        setMemberClaims(data.claims ?? []);
      }
    } catch {
      // ignore offline
    } finally {
      setClaimsLoading(false);
    }
  }, [member]);

  useEffect(() => {
    void loadMemberClaims();
  }, [loadMemberClaims]);

  // Resume pending claim modal after OAuth callback redirect
  useEffect(() => {
    if (typeof window === "undefined" || !member) return;
    try {
      const pendingId = window.sessionStorage.getItem(PENDING_CLAIM_TEMPLATE_KEY);
      if (!pendingId) return;
      const target = templates.find((t) => t.id === pendingId);
      if (target) {
        window.sessionStorage.removeItem(PENDING_CLAIM_TEMPLATE_KEY);
        setModalTemplate(target);
      }
    } catch {
      // ignore storage errors
    }
  }, [member, templates]);

  const claimedTemplateIds = useMemo(
    () => new Set(memberClaims.filter((c) => c.status !== "cancelled").map((c) => c.template_id)),
    [memberClaims]
  );

  const filteredTemplates = useMemo(() => {
    const kw = searchQuery.trim().toLowerCase();
    return templates.filter((tpl) => {
      if (activeRole !== "all" && tpl.extra_metadata?.swarm_role !== activeRole) return false;
      if (activeMode !== "all" && tpl.participation_mode !== activeMode) return false;
      if (kw) {
        const en = tpl.extra_metadata?.i18n?.en;
        const hay = [
          tpl.title,
          tpl.summary,
          tpl.extra_metadata?.swarm_role ?? "",
          ...tpl.skills_required,
          en?.title ?? "",
          en?.summary ?? "",
          ...(en?.skills_required ?? []),
        ]
          .join(" ")
          .toLowerCase();
        return hay.includes(kw);
      }
      return true;
    });
  }, [templates, activeRole, activeMode, searchQuery]);

  async function handleClaimed(claim: TaskClaimRecord, updatedTemplate: TaskTemplateRecord) {
    setTemplates((prev) =>
      prev.map((t) => (t.id === updatedTemplate.id ? updatedTemplate : t))
    );
    setSuccessMsg(
      isEn
        ? `Joined swarm mission (Ref: ${claim.claim_id}). View status and submit deliverables in your Passport below.`
        : `已成功加入打詐蜂群任務（編號 ${claim.claim_id}），紀錄已同步保存至下方蜂群護照！`
    );
    await loadMemberClaims();
  }

  return (
    <div className="space-y-8">
      {/* Extensible Anti-Fraud Swarm Squad Selector (driven by swarm_metadata) */}
      <section className="ngo-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-extrabold text-[var(--color-trust-navy)]">
              {isEn ? "1. Choose a Swarm Squad Role (Extensible)" : "1. 選擇打詐蜂群職能分隊（可由 Metadata 擴充）"}
            </h2>
            <p className="text-xs text-[var(--color-ink-muted)] mt-0.5">
              {activeRole === "all"
                ? isEn
                  ? `${swarmRoles.length} active squad roles loaded from metadata tier.`
                  : `目前載入 ${swarmRoles.length} 個啟用中的蜂群職能分隊，未來可於 SharePoint 隨時新增。`
                : isEn
                  ? roleMap.get(activeRole)?.description_en ?? ""
                  : roleMap.get(activeRole)?.description_zh ?? ""}
            </p>
          </div>
          <span className="tabular-nums-strict text-xs font-bold text-[var(--color-eco-teal-deep)]">
            {isEn
              ? `${filteredTemplates.length} missions shown`
              : `符合條件 ${filteredTemplates.length} 個樣板`}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveRole("all")}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
              activeRole === "all"
                ? "bg-[var(--color-trust-navy)] border-[var(--color-trust-navy)] text-white"
                : "bg-white border-[var(--color-border-subtle)] text-[var(--color-ink-secondary)] hover:bg-slate-50"
            }`}
          >
            {isEn ? "All Squads" : "全部蜂群分隊"}
          </button>
          {swarmRoles.map((role) => {
            const active = activeRole === role.code;
            const count = templates.filter((t) => t.extra_metadata?.swarm_role === role.code).length;
            return (
              <button
                key={role.code}
                type="button"
                onClick={() => setActiveRole(role.code)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                  active
                    ? "bg-[var(--color-action-coral)] border-[var(--color-action-coral)] text-white"
                    : "bg-white border-[var(--color-border-subtle)] text-[var(--color-ink-secondary)] hover:bg-slate-50"
                }`}
              >
                <SwarmRoleIcon iconKey={role.icon_key} className="w-3.5 h-3.5 shrink-0" />
                <span>{isEn ? role.label_en : role.label_zh}</span>
                <span className="tabular-nums-strict opacity-75">({count})</span>
              </button>
            );
          })}
        </div>

        {/* Mode & Search bar */}
        <div className="pt-3 border-t border-[var(--color-border-subtle)] flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
          <div className="flex flex-wrap gap-1.5">
            {(["all", "microtask", "ngo", "forum", "group"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setActiveMode(m)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                  activeMode === m
                    ? "bg-[var(--color-trust-navy-soft)] text-[var(--color-trust-navy)]"
                    : "text-[var(--color-ink-muted)] hover:bg-slate-100"
                }`}
              >
                {m === "all"
                  ? isEn
                    ? "All Modes"
                    : "全部模式"
                  : isEn
                    ? MODE_LABELS[m].en
                    : MODE_LABELS[m].zh}
              </button>
            ))}
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isEn ? "Search missions or skills..." : "搜尋任務或技能關鍵字..."}
              className="w-full rounded-lg border border-[var(--color-border-subtle)] bg-white pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:border-[var(--color-trust-navy)]"
            />
          </div>
        </div>
      </section>

      {successMsg && (
        <div className="rounded-xl bg-[var(--color-eco-teal-soft)] border border-teal-300 px-4 py-3 text-sm font-bold text-[var(--color-eco-teal-deep)] flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Dynamic D1 Task Templates Grid */}
      {filteredTemplates.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredTemplates.map((tpl) => {
            const en = tpl.extra_metadata?.i18n?.en;
            const title = isEn && en ? en.title : tpl.title;
            const summary = isEn && en ? en.summary : tpl.summary;
            const timeLabel = isEn && en ? en.time_label : tpl.effort.time_label;
            const rewardLabel = isEn && en ? en.reward_label : tpl.incentive.reward_label;
            const skills = isEn && en?.skills_required ? en.skills_required : tpl.skills_required;
            const roleMeta = tpl.extra_metadata?.swarm_role
              ? roleMap.get(tpl.extra_metadata.swarm_role)
              : undefined;
            const remaining = Math.max(0, tpl.capacity.slots_total - tpl.capacity.slots_claimed);
            const isClaimed = claimedTemplateIds.has(tpl.id);

            return (
              <article
                key={tpl.id}
                className="ngo-card p-6 flex flex-col justify-between gap-5 hover:border-[var(--color-action-coral)]/50 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {roleMeta ? (
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold ${
                            TONE_BADGE[roleMeta.badge_tone]
                          }`}
                        >
                          <SwarmRoleIcon iconKey={roleMeta.icon_key} className="w-3 h-3" />
                          {isEn ? roleMeta.label_en : roleMeta.label_zh}
                        </span>
                      ) : tpl.extra_metadata?.swarm_role ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700">
                          {tpl.extra_metadata.swarm_role}
                        </span>
                      ) : null}
                      <span className="rounded-full bg-[var(--color-trust-navy-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--color-trust-navy)]">
                        {isEn
                          ? MODE_LABELS[tpl.participation_mode].en
                          : MODE_LABELS[tpl.participation_mode].zh}
                      </span>
                    </div>

                    <span className="tabular-nums-strict inline-flex items-center gap-1 rounded-full bg-[var(--color-eco-teal-soft)] text-[var(--color-eco-teal-deep)] px-2.5 py-0.5 text-xs font-bold">
                      <Coins className="w-3.5 h-3.5" />
                      {rewardLabel}
                    </span>
                  </div>

                  <h2 className="text-base font-bold text-[var(--color-ink-primary)] leading-snug">
                    {title}
                  </h2>

                  <p className="text-sm text-[var(--color-ink-secondary)] leading-relaxed line-clamp-3">
                    {summary}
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
                      <span>{timeLabel}</span>
                    </div>
                    <div className="tabular-nums-strict">
                      {isEn
                        ? `${remaining} / ${tpl.capacity.slots_total} open`
                        : `開放名額 ${remaining} / ${tpl.capacity.slots_total}`}
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={remaining === 0 && !isClaimed}
                    onClick={() => setModalTemplate(tpl)}
                    className={`rounded-lg px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer disabled:opacity-45 ${
                      isClaimed
                        ? "bg-[var(--color-eco-teal-soft)] text-[var(--color-eco-teal-deep)]"
                        : "bg-[var(--color-action-coral)] hover:bg-[var(--color-action-coral-hover)] text-white"
                    }`}
                  >
                    {isClaimed
                      ? isEn
                        ? "✓ Joined — View"
                        : "✓ 已加入護照"
                      : isEn
                        ? "Join Mission"
                        : "申請加入"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="ngo-card p-8 text-center text-sm text-[var(--color-ink-muted)]">
          {isEn
            ? "No missions match the selected squad or filters. Try broadening your criteria."
            : "目前篩選條件無符合樣板，請切換蜂群分隊或放寬關鍵字再試。"}
        </div>
      )}

      <VolunteerPassport
        claims={memberClaims}
        member={member}
        loading={claimsLoading}
        onOpenAuth={openAuthModal}
        onSubmitted={loadMemberClaims}
      />

      <DynamicClaimModal
        template={modalTemplate}
        onClose={() => setModalTemplate(null)}
        onClaimed={handleClaimed}
      />
    </div>
  );
}
