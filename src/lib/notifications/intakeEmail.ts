import { readEnvValue } from "@/lib/auth/sessionToken";
import { getCloudflareEnv } from "@/lib/db/cfEnv";
import type { IntakeFormDefinition, MemberProfile } from "@/types/governance";

export interface EmailDispatchOutcome {
  status: "sent" | "skipped" | "failed";
  messageId?: string;
  reason?: string;
}

export interface IntakeNotificationReport {
  admin: EmailDispatchOutcome;
  applicant: EmailDispatchOutcome;
}

const DEFAULT_SENDER_NAME_ZH = "水月道場・希望之園";
const DEFAULT_SENDER_NAME_EN = "Haven of Hope · wonderland.ngo";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function isValidEmail(value: string | undefined | null): value is string {
  if (!value) return false;
  const trimmed = value.trim();
  return trimmed.length >= 5 && trimmed.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

function parseRecipientList(raw: string): string[] {
  return raw
    .split(/[,;\s]+/)
    .map((s) => s.trim())
    .filter((s) => isValidEmail(s));
}

function extractMessageId(result: unknown): string | undefined {
  if (result && typeof result === "object" && "messageId" in result) {
    const id = (result as { messageId?: unknown }).messageId;
    if (typeof id === "string" && id.trim()) return id;
  }
  return undefined;
}

function formatSummaryPairs(
  form: IntakeFormDefinition,
  sanitizedPayload: Record<string, unknown>
): Array<{ label: string; value: string }> {
  const rows: Array<{ label: string; value: string }> = [];
  for (const field of form.fields) {
    const raw = sanitizedPayload[field.key];
    if (raw === undefined || raw === null || raw === "") continue;
    // Never leak pii_sensitive raw field values into outbound admin emails
    if (field.pii_sensitive) {
      rows.push({
        label: field.label_zh,
        value: "[已去識別化・請於後台審核介面查閱]",
      });
      continue;
    }
    let display = "";
    if (Array.isArray(raw)) {
      display = raw.map(String).join("、");
    } else if (typeof raw === "boolean") {
      display = raw ? "是（已確認）" : "否";
    } else {
      display = String(raw).slice(0, 400);
    }
    rows.push({ label: field.label_zh, value: display });
  }
  return rows;
}

function buildApplicantConfirmationContent(input: {
  form: IntakeFormDefinition;
  trackingCode: string;
  locale: "zh-TW" | "en";
  approvalStatus: "pending" | "in_forum_review";
  memberName?: string;
}): { subject: string; html: string; text: string } {
  const isEn = input.locale === "en";
  const formTitle = isEn ? input.form.title_en : input.form.title_zh;
  const greeting = input.memberName
    ? isEn
      ? `Hello ${input.memberName},`
      : `${input.memberName} 您好，`
    : isEn
      ? "Hello,"
      : "您好，";
  const statusLabel =
    input.approvalStatus === "in_forum_review"
      ? isEn
        ? "In Forum Deliberation"
        : "已進入論壇加權連署審議"
      : isEn
        ? "Pending Secretariat Review"
        : "待秘書處審核";
  const nextUrl =
    input.form.form_key === "issue_proposal"
      ? "https://wonderland.ngo/forum"
      : "https://wonderland.ngo/";
  const nextLabel =
    input.form.form_key === "issue_proposal"
      ? isEn
        ? "View Proposal on Forum"
        : "前往聯盟論壇查看提案進度"
      : isEn
        ? "Return to Haven of Hope"
        : "返回水月道場・希望之園";

  const subject = isEn
    ? `[Haven of Hope] Application Received · ${input.trackingCode}`
    : `【水月道場・希望之園】申請已受理｜追蹤碼 ${input.trackingCode}`;

  const text = [
    greeting,
    "",
    isEn
      ? `We have received your submission for "${formTitle}".`
      : `我們已收到您送出的「${formTitle}」申請。`,
    `${isEn ? "Tracking Code" : "案件追蹤編號"}: ${input.trackingCode}`,
    `${isEn ? "Current Status" : "目前狀態"}: ${statusLabel}`,
    "",
    isEn
      ? `Next step: ${nextUrl}`
      : `相關頁面：${nextUrl}`,
    isEn
      ? "If you have questions, reply to this email or write to service.contact@wonderland.ngo with your tracking code."
      : "若有任何補充或疑問，請保留追蹤編號並來信 service.contact@wonderland.ngo。",
    "",
    isEn ? DEFAULT_SENDER_NAME_EN : `${DEFAULT_SENDER_NAME_ZH} / Haven of Hope`,
  ].join("\n");

  const html = `<!doctype html>
<html lang="${isEn ? "en" : "zh-Hant"}">
  <body style="margin:0;padding:24px;background:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Noto Sans TC','Segoe UI',sans-serif;color:#0f172a;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
      <tr>
        <td style="background:#0d3b56;padding:20px 24px;color:#f5f2eb;">
          <div style="font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:#c8b182;">${escapeHtml(isEn ? DEFAULT_SENDER_NAME_EN : DEFAULT_SENDER_NAME_ZH)}</div>
          <div style="font-size:18px;font-weight:700;margin-top:4px;">${escapeHtml(formTitle)}</div>
        </td>
      </tr>
      <tr>
        <td style="padding:24px;font-size:14px;line-height:1.7;">
          <p style="margin:0 0 12px;">${escapeHtml(greeting)}</p>
          <p style="margin:0 0 16px;">${escapeHtml(isEn ? `Your submission has been recorded and assigned a tracking code below.` : `您的申請已寫入聯盟資料庫，請保留以下追蹤編號供後續查詢：`)}</p>
          <div style="background:#f1f5f9;border:1px solid #cbd5e1;border-radius:10px;padding:14px 18px;text-align:center;margin:0 0 18px;">
            <div style="font-size:11px;color:#475569;margin-bottom:4px;">${escapeHtml(isEn ? "Tracking Code" : "案件追蹤編號")}</div>
            <div style="font-size:20px;font-weight:800;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;color:#0d3b56;">${escapeHtml(input.trackingCode)}</div>
            <div style="font-size:12px;color:#0f766e;font-weight:600;margin-top:6px;">${escapeHtml(statusLabel)}</div>
          </div>
          <p style="margin:0 0 18px;text-align:center;">
            <a href="${escapeHtml(nextUrl)}" style="display:inline-block;background:#d97736;color:#ffffff;text-decoration:none;font-weight:700;font-size:13px;padding:10px 20px;border-radius:8px;">${escapeHtml(nextLabel)}</a>
          </p>
          <p style="margin:0;font-size:12px;color:#64748b;border-top:1px solid #e2e8f0;padding-top:14px;">
            ${escapeHtml(isEn ? "Questions? Quote your tracking code when emailing service.contact@wonderland.ngo." : "如需補充資料，請註明追蹤編號來信 service.contact@wonderland.ngo。")}
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return { subject, html, text };
}

function buildAdminNotificationContent(input: {
  form: IntakeFormDefinition;
  trackingCode: string;
  submissionId: string;
  member: MemberProfile | null;
  approvalStatus: "pending" | "in_forum_review";
  sanitizedPayload: Record<string, unknown>;
}): { subject: string; html: string; text: string } {
  const rows = formatSummaryPairs(input.form, input.sanitizedPayload);
  const applicantLine = input.member
    ? `${input.member.display_name} (${input.member.email} · ${input.member.oauth_provider} · ${input.member.actor_type})`
    : "未登入提交";

  const subject = `[WL Intake] ${input.form.form_key} · ${input.trackingCode}`;

  const text = [
    `新申請進件：${input.form.title_zh} (${input.form.form_key})`,
    `追蹤碼：${input.trackingCode}`,
    `案件 ID：${input.submissionId}`,
    `狀態：${input.approvalStatus}`,
    `申請會員：${applicantLine}`,
    "",
    ...rows.map((r) => `- ${r.label}：${r.value}`),
    "",
    "審核介面：GET/PATCH https://wonderland.ngo/api/v1/admin/intake（需 ADMIN_API_TOKEN）",
  ].join("\n");

  const tableRows = rows
    .map(
      (r) => `<tr>
        <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;color:#475569;font-weight:600;width:36%;vertical-align:top;">${escapeHtml(r.label)}</td>
        <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;color:#0f172a;vertical-align:top;white-space:pre-wrap;">${escapeHtml(r.value)}</td>
      </tr>`
    )
    .join("");

  const html = `<!doctype html>
<html lang="zh-Hant">
  <body style="margin:0;padding:20px;background:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Noto Sans TC','Segoe UI',sans-serif;color:#0f172a;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
      <tr>
        <td style="background:#0f3d5e;padding:16px 20px;color:#ffffff;">
          <div style="font-size:11px;color:#c8b182;font-weight:700;">Wonderland.ngo · Intake Notification</div>
          <div style="font-size:16px;font-weight:700;margin-top:2px;">${escapeHtml(input.form.title_zh)} · ${escapeHtml(input.trackingCode)}</div>
        </td>
      </tr>
      <tr>
        <td style="padding:18px 20px;font-size:13px;line-height:1.6;">
          <p style="margin:0 0 10px;"><strong>案件 ID：</strong><code>${escapeHtml(input.submissionId)}</code></p>
          <p style="margin:0 0 10px;"><strong>狀態：</strong>${escapeHtml(input.approvalStatus)}</p>
          <p style="margin:0 0 14px;"><strong>申請者：</strong>${escapeHtml(applicantLine)}</p>
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-top:1px solid #cbd5e1;font-size:13px;">
            ${tableRows}
          </table>
          <p style="margin:16px 0 0;font-size:12px;color:#64748b;">
            敏感欄位已自動去識別遮罩。請使用 Bearer <code>ADMIN_API_TOKEN</code> 呼叫 <code>/api/v1/admin/intake</code> 進行審核與狀態更新。
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return { subject, html, text };
}

export async function sendIntakeNotifications(input: {
  form: IntakeFormDefinition;
  trackingCode: string;
  submissionId: string;
  member: MemberProfile | null;
  sanitizedPayload: Record<string, unknown>;
  approvalStatus: "pending" | "in_forum_review";
  locale: "zh-TW" | "en";
}): Promise<IntakeNotificationReport> {
  const env = await getCloudflareEnv();
  const report: IntakeNotificationReport = {
    admin: { status: "skipped", reason: "email_binding_unavailable" },
    applicant: { status: "skipped", reason: "email_binding_unavailable" },
  };

  if (!env.EMAIL) {
    return report;
  }

  const fromEmail = readEnvValue(env, "NOTIFY_FROM") || "No_Reply@wonderland.ngo";
  if (!isValidEmail(fromEmail)) {
    return {
      admin: { status: "skipped", reason: "invalid_notify_from" },
      applicant: { status: "skipped", reason: "invalid_notify_from" },
    };
  }

  const fromObj = {
    email: fromEmail,
    name: input.locale === "en" ? DEFAULT_SENDER_NAME_EN : DEFAULT_SENDER_NAME_ZH,
  };

  const applicantEmailCandidate =
    input.member?.email ||
    (typeof input.sanitizedPayload.contact_email === "string"
      ? input.sanitizedPayload.contact_email
      : "");
  const applicantEmail = isValidEmail(applicantEmailCandidate) ? applicantEmailCandidate : null;

  // 1. Admin / Secretariat notification
  const notifyToRaw = readEnvValue(env, "NOTIFY_TO");
  const adminRecipients = parseRecipientList(notifyToRaw);
  if (adminRecipients.length > 0) {
    try {
      const msg = buildAdminNotificationContent(input);
      const res = await env.EMAIL.send({
        from: fromObj,
        to: adminRecipients.length === 1 ? adminRecipients[0] : adminRecipients,
        replyTo: applicantEmail ?? undefined,
        subject: msg.subject,
        html: msg.html,
        text: msg.text,
      });
      report.admin = { status: "sent", messageId: extractMessageId(res) };
      console.log(
        JSON.stringify({
          event: "intake_admin_email_sent",
          trackingCode: input.trackingCode,
          formKey: input.form.form_key,
          messageId: report.admin.messageId,
        })
      );
    } catch (err) {
      const reason = err instanceof Error ? err.message : "send_failed";
      report.admin = { status: "failed", reason };
      console.error(
        JSON.stringify({
          event: "intake_admin_email_failed",
          trackingCode: input.trackingCode,
          formKey: input.form.form_key,
          reason,
        })
      );
    }
  } else {
    report.admin = { status: "skipped", reason: "notify_to_unconfigured" };
  }

  // 2. Applicant confirmation email with tracking code
  if (applicantEmail) {
    try {
      const msg = buildApplicantConfirmationContent({
        form: input.form,
        trackingCode: input.trackingCode,
        locale: input.locale,
        approvalStatus: input.approvalStatus,
        memberName: input.member?.display_name,
      });
      const res = await env.EMAIL.send({
        from: fromObj,
        to: input.member
          ? { email: applicantEmail, name: input.member.display_name }
          : applicantEmail,
        replyTo: adminRecipients[0] ?? "service.contact@wonderland.ngo",
        subject: msg.subject,
        html: msg.html,
        text: msg.text,
      });
      report.applicant = { status: "sent", messageId: extractMessageId(res) };
      console.log(
        JSON.stringify({
          event: "intake_applicant_email_sent",
          trackingCode: input.trackingCode,
          formKey: input.form.form_key,
          messageId: report.applicant.messageId,
        })
      );
    } catch (err) {
      const reason = err instanceof Error ? err.message : "send_failed";
      report.applicant = { status: "failed", reason };
      console.error(
        JSON.stringify({
          event: "intake_applicant_email_failed",
          trackingCode: input.trackingCode,
          formKey: input.form.form_key,
          reason,
        })
      );
    }
  } else {
    report.applicant = { status: "skipped", reason: "no_applicant_email" };
  }

  return report;
}

export async function sendIntakeReviewEmail(input: {
  recipientEmail: string;
  recipientName?: string;
  trackingCode: string;
  formKey: string;
  newStatus: "approved" | "needs_info" | "rejected";
  reviewerNotes?: string;
}): Promise<EmailDispatchOutcome> {
  const env = await getCloudflareEnv();
  if (!env.EMAIL) return { status: "skipped", reason: "email_binding_unavailable" };
  if (!isValidEmail(input.recipientEmail)) return { status: "skipped", reason: "invalid_recipient" };

  const fromEmail = readEnvValue(env, "NOTIFY_FROM") || "No_Reply@wonderland.ngo";
  if (!isValidEmail(fromEmail)) return { status: "skipped", reason: "invalid_notify_from" };

  const statusZh =
    input.newStatus === "approved"
      ? "已核准通過"
      : input.newStatus === "needs_info"
        ? "需補充資料"
        : "未通過審核";
  const notesBlock = input.reviewerNotes?.trim() ? input.reviewerNotes.trim().slice(0, 800) : "";

  const subject = `【水月道場・希望之園】案件 ${input.trackingCode} 審核結果：${statusZh}`;
  const text = [
    `${input.recipientName ? `${input.recipientName} 您好，` : "您好，"}`,
    "",
    `您的申請案件（${input.formKey} / 追蹤碼 ${input.trackingCode}）已更新狀態為：${statusZh}。`,
    notesBlock ? `\n審核備註：\n${notesBlock}\n` : "",
    "如需回覆或補充資料，請保留追蹤碼來信 service.contact@wonderland.ngo。",
  ].join("\n");

  const html = `<!doctype html>
<html lang="zh-Hant">
  <body style="margin:0;padding:24px;background:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Noto Sans TC','Segoe UI',sans-serif;color:#0f172a;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
      <tr>
        <td style="background:#0d3b56;padding:18px 24px;color:#f5f2eb;">
          <div style="font-size:11px;color:#c8b182;">${escapeHtml(DEFAULT_SENDER_NAME_ZH)}</div>
          <div style="font-size:17px;font-weight:700;margin-top:4px;">案件 ${escapeHtml(input.trackingCode)} 審核通知</div>
        </td>
      </tr>
      <tr>
        <td style="padding:22px 24px;font-size:14px;line-height:1.7;">
          <p style="margin:0 0 12px;">案件類型：<code>${escapeHtml(input.formKey)}</code></p>
          <p style="margin:0 0 16px;">最新狀態：<strong style="color:#0f766e;">${escapeHtml(statusZh)}</strong></p>
          ${notesBlock ? `<div style="background:#f1f5f9;border-left:4px solid #0d3b56;padding:12px 14px;margin:0 0 16px;font-size:13px;white-space:pre-wrap;">${escapeHtml(notesBlock)}</div>` : ""}
          <p style="margin:0;font-size:12px;color:#64748b;">如需補充說明，請引用追蹤碼來信 service.contact@wonderland.ngo。</p>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  try {
    const res = await env.EMAIL.send({
      from: { email: fromEmail, name: DEFAULT_SENDER_NAME_ZH },
      to: input.recipientName
        ? { email: input.recipientEmail, name: input.recipientName }
        : input.recipientEmail,
      replyTo: "service.contact@wonderland.ngo",
      subject,
      html,
      text,
    });
    return { status: "sent", messageId: extractMessageId(res) };
  } catch (err) {
    const reason = err instanceof Error ? err.message : "send_failed";
    console.error(JSON.stringify({ event: "intake_review_email_failed", trackingCode: input.trackingCode, reason }));
    return { status: "failed", reason };
  }
}

export async function sendClaimConfirmationEmails(input: {
  claim: {
    claim_id: string;
    template_id: string;
    actor_display_name: string;
    org_name?: string | null;
    actor_type: string;
  };
  template: {
    id: string;
    title: string;
    extra_metadata?: {
      swarm_role?: string;
      i18n?: { en?: { title?: string } };
    };
  };
  member: Pick<MemberProfile, "member_id" | "email" | "display_name" | "oauth_provider">;
  locale: "zh-TW" | "en";
}): Promise<IntakeNotificationReport> {
  const report: IntakeNotificationReport = {
    admin: { status: "skipped", reason: "not_attempted" },
    applicant: { status: "skipped", reason: "not_attempted" },
  };
  const env = await getCloudflareEnv();
  if (!env.EMAIL) {
    return {
      admin: { status: "skipped", reason: "email_binding_unavailable" },
      applicant: { status: "skipped", reason: "email_binding_unavailable" },
    };
  }
  const fromEmail = readEnvValue(env, "NOTIFY_FROM") || "No_Reply@wonderland.ngo";
  if (!isValidEmail(fromEmail)) {
    return {
      admin: { status: "skipped", reason: "invalid_notify_from" },
      applicant: { status: "skipped", reason: "invalid_notify_from" },
    };
  }

  const isEn = input.locale === "en";
  const tplTitle = isEn && input.template.extra_metadata?.i18n?.en?.title
    ? input.template.extra_metadata.i18n.en.title
    : input.template.title;
  const swarmRole = input.template.extra_metadata?.swarm_role || "general";

  // 1. Admin notification (no raw pii_sensitive fields included)
  const adminRecipients = parseRecipientList(readEnvValue(env, "NOTIFY_TO"));
  if (adminRecipients.length > 0) {
    const adminSubject = `【打詐蜂群・新認領】${input.template.title}｜${input.claim.claim_id}`;
    const adminText = [
      "收到新的打詐蜂群任務樣板認領：",
      `認領編號：${input.claim.claim_id}`,
      `任務樣板：${input.template.title} (${input.template.id})`,
      `蜂群角色：${swarmRole}`,
      `參與者：${input.claim.actor_display_name}${input.claim.org_name ? ` (${input.claim.org_name})` : ""}`,
      `認證方式：${input.member.oauth_provider}`,
      "請於 /admin 或 M365 SharePoint Swarm_Volunteer_Claims 檢視完整內容與審核。",
    ].join("\n");
    const adminHtml = `<!doctype html>
<html lang="zh-Hant">
  <body style="margin:0;padding:24px;background:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Noto Sans TC','Segoe UI',sans-serif;color:#0f172a;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
      <tr>
        <td style="background:#0d3b56;padding:18px 24px;color:#f5f2eb;">
          <div style="font-size:11px;color:#c8b182;">${escapeHtml(DEFAULT_SENDER_NAME_ZH)} · 打詐蜂群招募</div>
          <div style="font-size:16px;font-weight:700;margin-top:4px;">新任務認領：${escapeHtml(input.claim.claim_id)}</div>
        </td>
      </tr>
      <tr>
        <td style="padding:20px 24px;font-size:14px;line-height:1.7;">
          <p style="margin:0 0 8px;"><strong>樣板：</strong>${escapeHtml(input.template.title)} (<code>${escapeHtml(input.template.id)}</code>)</p>
          <p style="margin:0 0 8px;"><strong>蜂群職能：</strong>${escapeHtml(swarmRole)}</p>
          <p style="margin:0 0 8px;"><strong>義工／團體：</strong>${escapeHtml(input.claim.actor_display_name)}${input.claim.org_name ? ` · ${escapeHtml(input.claim.org_name)}` : ""}</p>
          <p style="margin:0 0 12px;"><strong>驗證來源：</strong>${escapeHtml(input.member.oauth_provider)} OAuth</p>
          <p style="margin:0;font-size:12px;color:#64748b;">為保護隱私，私密聯絡欄位未夾帶於通知信中，請前往 /admin 或 SharePoint 審核列表檢視。</p>
        </td>
      </tr>
    </table>
  </body>
</html>`;
    try {
      const res = await env.EMAIL.send({
        from: { email: fromEmail, name: DEFAULT_SENDER_NAME_ZH },
        to: adminRecipients,
        subject: adminSubject,
        html: adminHtml,
        text: adminText,
      });
      report.admin = { status: "sent", messageId: extractMessageId(res) };
    } catch (err) {
      report.admin = {
        status: "failed",
        reason: err instanceof Error ? err.message : "send_failed",
      };
    }
  } else {
    report.admin = { status: "skipped", reason: "no_notify_to" };
  }

  // 2. Volunteer confirmation
  if (isValidEmail(input.member.email)) {
    const userSubject = isEn
      ? `[Haven of Hope Swarm] Mission Claimed · ${input.claim.claim_id}`
      : `【打詐蜂群・認領成功】${input.claim.claim_id}｜${input.template.title}`;
    const userText = isEn
      ? [
          `Hello ${input.claim.actor_display_name},`,
          "",
          `You have joined the Anti-Fraud Swarm mission: ${tplTitle}`,
          `Claim ID: ${input.claim.claim_id}`,
          `Squad Role: ${swarmRole}`,
          "",
          "Open your Swarm Passport to track status and submit deliverables online:",
          "https://wonderland.ngo/volunteer#passport",
        ].join("\n")
      : [
          `${input.claim.actor_display_name} 您好，`,
          "",
          `感謝您加入水月道場・打詐蜂群任務：${tplTitle}`,
          `認領編號：${input.claim.claim_id}`,
          `蜂群職能：${swarmRole}`,
          "",
          "您可隨時前往義工護照追蹤審核狀態並線上提交成果：",
          "https://wonderland.ngo/volunteer#passport",
        ].join("\n");
    const userHtml = `<!doctype html>
<html lang="${isEn ? "en" : "zh-Hant"}">
  <body style="margin:0;padding:24px;background:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Noto Sans TC','Segoe UI',sans-serif;color:#0f172a;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
      <tr>
        <td style="background:#0d3b56;padding:18px 24px;color:#f5f2eb;">
          <div style="font-size:11px;color:#c8b182;">${escapeHtml(isEn ? DEFAULT_SENDER_NAME_EN : DEFAULT_SENDER_NAME_ZH)}</div>
          <div style="font-size:17px;font-weight:700;margin-top:4px;">${escapeHtml(isEn ? "Swarm Mission Claimed" : "打詐蜂群任務認領成功")} · ${escapeHtml(input.claim.claim_id)}</div>
        </td>
      </tr>
      <tr>
        <td style="padding:22px 24px;font-size:14px;line-height:1.7;">
          <p style="margin:0 0 12px;">${escapeHtml(isEn ? `Hello ${input.claim.actor_display_name},` : `${input.claim.actor_display_name} 您好，`)}</p>
          <p style="margin:0 0 10px;"><strong>${escapeHtml(isEn ? "Mission:" : "認領樣板：")}</strong>${escapeHtml(tplTitle)}</p>
          <p style="margin:0 0 16px;"><strong>${escapeHtml(isEn ? "Claim ID:" : "追蹤編號：")}</strong><code>${escapeHtml(input.claim.claim_id)}</code></p>
          <a href="https://wonderland.ngo/volunteer#passport" style="display:inline-block;padding:10px 18px;background:#d97736;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:700;font-size:13px;">${escapeHtml(isEn ? "Open Swarm Passport" : "開啟我的蜂群護照")}</a>
        </td>
      </tr>
    </table>
  </body>
</html>`;
    try {
      const res = await env.EMAIL.send({
        from: { email: fromEmail, name: isEn ? DEFAULT_SENDER_NAME_EN : DEFAULT_SENDER_NAME_ZH },
        to: { email: input.member.email, name: input.claim.actor_display_name },
        replyTo: "service.contact@wonderland.ngo",
        subject: userSubject,
        html: userHtml,
        text: userText,
      });
      report.applicant = { status: "sent", messageId: extractMessageId(res) };
    } catch (err) {
      report.applicant = {
        status: "failed",
        reason: err instanceof Error ? err.message : "send_failed",
      };
    }
  } else {
    report.applicant = { status: "skipped", reason: "invalid_member_email" };
  }

  return report;
}
