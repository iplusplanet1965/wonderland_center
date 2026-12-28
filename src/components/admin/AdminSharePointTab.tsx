"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  CloudCog,
  Layers,
  Plus,
  RefreshCw,
  Tag,
} from "lucide-react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import type {
  IssueTagTone,
  SwarmMetadataRecord,
  TaskTemplateRecord,
  TemplateStatus,
} from "@/types/template";

interface SyncConfigStatus {
  authConfigured: boolean;
  siteConfigured: boolean;
  metadataListConfigured: boolean;
  templatesListConfigured: boolean;
  claimsListConfigured: boolean;
  readyForFullSync: boolean;
}

interface SyncRunItem {
  run_id: string;
  direction: string;
  status: "ok" | "partial" | "failed";
  processed: number;
  succeeded: number;
  failed: number;
  summary: { skipped?: boolean; reason?: string; errors?: string[] };
  triggered_by: string;
  created_at: string;
}

export function AdminSharePointTab({
  token,
  onUnauthorized,
}: {
  token: string;
  onUnauthorized: () => void;
}) {
  const { isEn } = useLocale();
  const [config, setConfig] = useState<SyncConfigStatus | null>(null);
  const [failedLinksCount, setFailedLinksCount] = useState(0);
  const [recentRuns, setRecentRuns] = useState<SyncRunItem[]>([]);
  const [metadataItems, setMetadataItems] = useState<SwarmMetadataRecord[]>([]);
  const [templates, setTemplates] = useState<TaskTemplateRecord[]>([]);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ ok: boolean; msg: string } | null>(null);

  // New extensible Swarm Role form state
  const [roleCode, setRoleCode] = useState("");
  const [roleLabelZh, setRoleLabelZh] = useState("");
  const [roleLabelEn, setRoleLabelEn] = useState("");
  const [roleDescZh, setRoleDescZh] = useState("");
  const [roleDescEn, setRoleDescEn] = useState("");
  const [roleTone, setRoleTone] = useState<IssueTagTone>("gold");
  const [roleIcon, setRoleIcon] = useState("shield-check");
  const [roleSort, setRoleSort] = useState(70);

  const loadAll = useCallback(async () => {
    const headers = { Authorization: `Bearer ${token}` };
    try {
      const [syncRes, metaRes, tplRes] = await Promise.all([
        fetch("/api/v1/admin/sync/sharepoint", { headers, cache: "no-store" }),
        fetch("/api/v1/admin/metadata?category=swarm_role", { headers, cache: "no-store" }),
        fetch("/api/v1/admin/templates", { headers, cache: "no-store" }),
      ]);
      if (syncRes.status === 401 || metaRes.status === 401 || tplRes.status === 401) {
        onUnauthorized();
        return;
      }
      if (syncRes.ok) {
        const s = (await syncRes.json()) as {
          config?: SyncConfigStatus;
          failedLinksCount?: number;
          recentRuns?: SyncRunItem[];
        };
        if (s.config) setConfig(s.config);
        setFailedLinksCount(s.failedLinksCount ?? 0);
        setRecentRuns(s.recentRuns ?? []);
      }
      if (metaRes.ok) {
        const m = (await metaRes.json()) as { items?: SwarmMetadataRecord[] };
        setMetadataItems(m.items ?? []);
      }
      if (tplRes.ok) {
        const t = (await tplRes.json()) as { templates?: TaskTemplateRecord[] };
        setTemplates(t.templates ?? []);
      }
    } catch {
      setNotice({
        ok: false,
        msg: isEn ? "Failed to load sync data." : "載入同步與樣板資料失敗。",
      });
    }
  }, [token, onUnauthorized, isEn]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  async function triggerSync(
    action: "full" | "pull_metadata" | "pull_templates" | "push_pending_claims" | "pull_reviews"
  ) {
    setBusyAction(action);
    setNotice(null);
    try {
      const resp = await fetch("/api/v1/admin/sync/sharepoint", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ action }),
      });
      if (resp.status === 401) {
        onUnauthorized();
        return;
      }
      const data = (await resp.json()) as {
        ok?: boolean;
        status?: string;
        error?: string;
        run?: SyncRunItem;
      };
      if (!resp.ok || !data.ok) {
        setNotice({
          ok: false,
          msg: data.error || (isEn ? "Sync request failed." : "同步請求失敗。"),
        });
      } else if (data.run?.summary?.skipped) {
        setNotice({
          ok: true,
          msg: isEn
            ? `Sync skipped (${data.run.summary.reason ?? "not configured"}). Complete M365 Worker secrets first.`
            : `尚未設定 M365 SharePoint Worker Secrets，已安全略過同步（${data.run.summary.reason ?? "not_configured"}）。`,
        });
      } else {
        setNotice({
          ok: true,
          msg: isEn
            ? `Sync completed (${action}). Reloading latest status.`
            : `同步完成（${action}），已重新載入最新狀態。`,
        });
      }
      await loadAll();
    } catch {
      setNotice({ ok: false, msg: isEn ? "Network error." : "網路連線錯誤。" });
    } finally {
      setBusyAction(null);
    }
  }

  async function handleSaveRole(e: React.FormEvent) {
    e.preventDefault();
    setBusyAction("save_role");
    setNotice(null);
    try {
      const resp = await fetch("/api/v1/admin/metadata", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          category: "swarm_role",
          code: roleCode.trim().toLowerCase(),
          label_zh: roleLabelZh.trim(),
          label_en: roleLabelEn.trim(),
          description_zh: roleDescZh.trim(),
          description_en: roleDescEn.trim(),
          badge_tone: roleTone,
          icon_key: roleIcon,
          sort_order: Number(roleSort) || 100,
          is_active: true,
        }),
      });
      if (resp.status === 401) {
        onUnauthorized();
        return;
      }
      const data = (await resp.json()) as { ok?: boolean; errors?: string[]; error?: string };
      if (!resp.ok || !data.ok) {
        setNotice({
          ok: false,
          msg: (data.errors ?? [data.error ?? "Validation failed"]).join(" · "),
        });
        return;
      }
      setRoleCode("");
      setRoleLabelZh("");
      setRoleLabelEn("");
      setRoleDescZh("");
      setRoleDescEn("");
      setNotice({
        ok: true,
        msg: isEn ? "Swarm role metadata saved." : "已新增／更新蜂群角色 Metadata！",
      });
      await loadAll();
    } finally {
      setBusyAction(null);
    }
  }

  async function handleToggleTemplateStatus(tpl: TaskTemplateRecord, nextStatus: TemplateStatus) {
    setBusyAction(`tpl:${tpl.id}`);
    setNotice(null);
    try {
      const resp = await fetch("/api/v1/admin/templates", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ ...tpl, status: nextStatus }),
      });
      if (resp.status === 401) {
        onUnauthorized();
        return;
      }
      if (!resp.ok) {
        const d = (await resp.json()) as { errors?: string[]; error?: string };
        setNotice({ ok: false, msg: (d.errors ?? [d.error ?? "Failed"]).join(" · ") });
        return;
      }
      setNotice({
        ok: true,
        msg: isEn
          ? `Template "${tpl.id}" updated to ${nextStatus}.`
          : `已將樣板「${tpl.id}」狀態更新為 ${nextStatus}。`,
      });
      await loadAll();
    } finally {
      setBusyAction(null);
    }
  }

  return (
    <div className="space-y-6">
      {notice && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs font-bold flex items-center gap-2 ${
            notice.ok
              ? "bg-[var(--color-eco-teal-soft)] border-teal-300 text-[var(--color-eco-teal-deep)]"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          {notice.ok ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{notice.msg}</span>
        </div>
      )}

      {/* A. SharePoint Sync Control Plane */}
      <section className="ngo-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border-subtle)] pb-3">
          <div className="flex items-center gap-2">
            <CloudCog className="w-5 h-5 text-[var(--color-trust-navy)]" />
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-[var(--color-trust-navy)]">
                {isEn
                  ? "M365 SharePoint Bi-Directional Sync"
                  : "M365 SharePoint 雙向同步控制面"}
              </h2>
              <p className="text-xs text-[var(--color-ink-muted)]">
                {isEn
                  ? "Sites.Selected isolated site: /sites/wonderland-ngo-swarm (Secrets stay on Cloudflare Workers)"
                  : "隔離站點：/sites/wonderland-ngo-swarm（Sites.Selected 最小權限，Secrets 僅存於 Cloudflare Workers）"}
              </p>
            </div>
          </div>
          {failedLinksCount > 0 && (
            <span className="rounded-full bg-red-50 border border-red-200 px-2.5 py-0.5 text-xs font-bold text-red-700">
              {isEn ? `${failedLinksCount} failed sync items` : `待重試失敗項目：${failedLinksCount}`}
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 text-xs">
          {[
            { labelZh: "Graph 認證", labelEn: "Graph Auth", ok: config?.authConfigured },
            { labelZh: "站點 ID", labelEn: "Site ID", ok: config?.siteConfigured },
            { labelZh: "Metadata 清單", labelEn: "Metadata List", ok: config?.metadataListConfigured },
            { labelZh: "樣板清單", labelEn: "Templates List", ok: config?.templatesListConfigured },
            { labelZh: "認領清單", labelEn: "Claims List", ok: config?.claimsListConfigured },
          ].map((item) => (
            <div
              key={item.labelEn}
              className="rounded-lg border border-[var(--color-border-subtle)] bg-slate-50 px-3 py-2 flex items-center justify-between gap-2"
            >
              <span className="font-semibold text-[var(--color-ink-secondary)]">
                {isEn ? item.labelEn : item.labelZh}
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  item.ok
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {item.ok ? (isEn ? "Ready" : "已就緒") : isEn ? "Pending" : "待設定"}
              </span>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              { action: "full", zh: "執行完整雙向同步", en: "Run Full Sync" },
              { action: "pull_metadata", zh: "拉取蜂群 Metadata", en: "Pull Metadata" },
              { action: "pull_templates", zh: "拉取任務樣板", en: "Pull Templates" },
              { action: "pull_reviews", zh: "拉取審核並入帳", en: "Pull Reviews" },
              { action: "push_pending_claims", zh: "補送待同步認領", en: "Retry Push Claims" },
            ] as const
          ).map((btn) => (
            <button
              key={btn.action}
              type="button"
              disabled={busyAction !== null}
              onClick={() => void triggerSync(btn.action)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold cursor-pointer disabled:opacity-60 ${
                btn.action === "full"
                  ? "bg-[var(--color-trust-navy)] text-white"
                  : "border border-[var(--color-border-strong)] bg-white text-[var(--color-ink-primary)] hover:bg-slate-50"
              }`}
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${busyAction === btn.action ? "animate-spin" : ""}`}
              />
              <span>{isEn ? btn.en : btn.zh}</span>
            </button>
          ))}
        </div>

        {recentRuns.length > 0 && (
          <div className="overflow-x-auto pt-2">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-[var(--color-border-subtle)] text-left text-[var(--color-ink-muted)]">
                  <th className="py-1.5 pr-3">{isEn ? "Time" : "時間"}</th>
                  <th className="py-1.5 pr-3">{isEn ? "Direction" : "方向"}</th>
                  <th className="py-1.5 pr-3">{isEn ? "Status" : "狀態"}</th>
                  <th className="py-1.5 pr-3">{isEn ? "Processed / OK / Fail" : "處理／成功／失敗"}</th>
                </tr>
              </thead>
              <tbody>
                {recentRuns.slice(0, 6).map((r) => (
                  <tr key={r.run_id} className="border-b border-slate-100">
                    <td className="py-1.5 pr-3 tabular-nums-strict">{r.created_at.slice(0, 19).replace("T", " ")}</td>
                    <td className="py-1.5 pr-3 font-mono">{r.direction}</td>
                    <td className="py-1.5 pr-3 font-bold">{r.status}{r.summary?.skipped ? " (skipped)" : ""}</td>
                    <td className="py-1.5 pr-3 tabular-nums-strict">{r.processed} / {r.succeeded} / {r.failed}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* B. Extensible Swarm Roles Metadata */}
      <section className="ngo-card p-5 space-y-4">
        <div className="flex items-center gap-2 border-b border-[var(--color-border-subtle)] pb-3">
          <Tag className="w-5 h-5 text-[var(--color-action-coral)]" />
          <div>
            <h2 className="text-sm sm:text-base font-extrabold text-[var(--color-trust-navy)]">
              {isEn
                ? `Extensible Swarm Roles Metadata (${metadataItems.length})`
                : `可擴充蜂群職能 Metadata（${metadataItems.length}）`}
            </h2>
            <p className="text-xs text-[var(--color-ink-muted)]">
              {isEn
                ? "Add or update squad role slugs directly here or in SharePoint Swarm_Metadata (no code deploy or DB migration needed)."
                : "可直接於此或 SharePoint Swarm_Metadata 清單新增／修改蜂群角色，免改程式、免跑 DB Migration。"}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {metadataItems.map((m) => (
            <div
              key={`${m.category}:${m.code}`}
              className="rounded-xl border border-[var(--color-border-subtle)] bg-slate-50/70 p-3.5 space-y-1"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-[var(--color-trust-navy)]">
                  {m.code}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white border border-[var(--color-border-subtle)]">
                  #{m.sort_order} · {m.badge_tone}
                </span>
              </div>
              <div className="text-sm font-bold text-[var(--color-ink-primary)]">
                {isEn ? m.label_en : m.label_zh}
              </div>
              <div className="text-xs text-[var(--color-ink-secondary)] leading-relaxed">
                {isEn ? m.description_en : m.description_zh}
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={handleSaveRole}
          className="rounded-xl border border-dashed border-[var(--color-border-strong)] bg-white p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs"
        >
          <input
            type="text"
            required
            placeholder="code (e.g. legal-shield)"
            value={roleCode}
            onChange={(e) => setRoleCode(e.target.value)}
            className="rounded-lg border border-[var(--color-border-subtle)] px-3 py-2 font-mono"
          />
          <input
            type="text"
            required
            placeholder={isEn ? "Chinese Label" : "中文職能名稱（如：法務盾蜂）"}
            value={roleLabelZh}
            onChange={(e) => setRoleLabelZh(e.target.value)}
            className="rounded-lg border border-[var(--color-border-subtle)] px-3 py-2"
          />
          <input
            type="text"
            required
            placeholder="English Label (e.g. Legal Shield)"
            value={roleLabelEn}
            onChange={(e) => setRoleLabelEn(e.target.value)}
            className="rounded-lg border border-[var(--color-border-subtle)] px-3 py-2"
          />
          <div className="flex gap-2">
            <select
              value={roleTone}
              onChange={(e) => setRoleTone(e.target.value as IssueTagTone)}
              className="flex-1 rounded-lg border border-[var(--color-border-subtle)] bg-white px-2 py-2"
            >
              <option value="gold">gold</option>
              <option value="alert">alert</option>
              <option value="orange">orange</option>
              <option value="sky">sky</option>
              <option value="emerald">emerald</option>
            </select>
            <input
              type="number"
              value={roleSort}
              onChange={(e) => setRoleSort(Number(e.target.value))}
              className="w-16 rounded-lg border border-[var(--color-border-subtle)] px-2 py-2 tabular-nums-strict"
            />
          </div>
          <input
            type="text"
            placeholder={isEn ? "Description (ZH)" : "中文職能說明（選填）"}
            value={roleDescZh}
            onChange={(e) => setRoleDescZh(e.target.value)}
            className="rounded-lg border border-[var(--color-border-subtle)] px-3 py-2 sm:col-span-2"
          />
          <input
            type="text"
            placeholder="Description (EN)"
            value={roleDescEn}
            onChange={(e) => setRoleDescEn(e.target.value)}
            className="rounded-lg border border-[var(--color-border-subtle)] px-3 py-2"
          />
          <div className="flex gap-2">
            <select
              value={roleIcon}
              onChange={(e) => setRoleIcon(e.target.value)}
              className="flex-1 rounded-lg border border-[var(--color-border-subtle)] bg-white px-2 py-2"
            >
              <option value="shield-check">shield-check</option>
              <option value="radar">radar</option>
              <option value="microscope">microscope</option>
              <option value="sparkles">sparkles</option>
              <option value="wrench">wrench</option>
              <option value="compass">compass</option>
              <option value="scale">scale</option>
              <option value="users">users</option>
              <option value="globe">globe</option>
              <option value="megaphone">megaphone</option>
              <option value="book-open">book-open</option>
              <option value="lock">lock</option>
            </select>
            <button
              type="submit"
              disabled={busyAction !== null}
              className="inline-flex items-center gap-1 rounded-lg bg-[var(--color-action-coral)] px-3 py-2 font-bold text-white cursor-pointer disabled:opacity-60"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isEn ? "Save" : "儲存"}</span>
            </button>
          </div>
        </form>
      </section>

      {/* C. Task Templates Quick Control */}
      <section className="ngo-card p-5 space-y-4">
        <div className="flex items-center gap-2 border-b border-[var(--color-border-subtle)] pb-3">
          <Layers className="w-5 h-5 text-[var(--color-eco-teal-deep)]" />
          <h2 className="text-sm sm:text-base font-extrabold text-[var(--color-trust-navy)]">
            {isEn
              ? `Task Templates Status (${templates.length})`
              : `D1 任務樣板狀態管理（${templates.length}）`}
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="border-b border-[var(--color-border-subtle)] text-left text-[var(--color-ink-muted)]">
                <th className="py-2 pr-3">{isEn ? "Template" : "樣板 ID / 名稱"}</th>
                <th className="py-2 pr-3">{isEn ? "Swarm Role" : "蜂群角色"}</th>
                <th className="py-2 pr-3">{isEn ? "Slots" : "名額"}</th>
                <th className="py-2 pr-3">{isEn ? "Status" : "狀態"}</th>
                <th className="py-2">{isEn ? "Action" : "切換"}</th>
              </tr>
            </thead>
            <tbody>
              {templates.map((tpl) => (
                <tr key={tpl.id} className="border-b border-slate-100">
                  <td className="py-2 pr-3">
                    <div className="font-mono font-bold text-[var(--color-trust-navy)]">{tpl.id}</div>
                    <div className="text-[var(--color-ink-secondary)] line-clamp-1">{tpl.title}</div>
                  </td>
                  <td className="py-2 pr-3 font-mono">{tpl.extra_metadata?.swarm_role ?? "—"}</td>
                  <td className="py-2 pr-3 tabular-nums-strict">
                    {tpl.capacity.slots_claimed} / {tpl.capacity.slots_total}
                  </td>
                  <td className="py-2 pr-3 font-bold">{tpl.status}</td>
                  <td className="py-2">
                    <div className="flex flex-wrap gap-1.5">
                      {(["published", "paused", "draft"] as const).map((st) => (
                        <button
                          key={st}
                          type="button"
                          disabled={tpl.status === st || busyAction === `tpl:${tpl.id}`}
                          onClick={() => void handleToggleTemplateStatus(tpl, st)}
                          className={`rounded px-2 py-1 text-[11px] font-bold cursor-pointer disabled:opacity-40 ${
                            tpl.status === st
                              ? "bg-[var(--color-trust-navy)] text-white"
                              : "border border-[var(--color-border-subtle)] bg-white hover:bg-slate-50"
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
