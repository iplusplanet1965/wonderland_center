import { NextResponse } from "next/server";
import { getCloudflareEnv } from "@/lib/db/cfEnv";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "無效的請求格式" }, { status: 400 });
  }

  if (String(body.website ?? "").trim()) {
    return NextResponse.json({ ok: true, id: "VOL-SUBMITTED" }, { status: 201 });
  }

  const displayName = String(body.display_name ?? body.displayName ?? "").trim().slice(0, 60);
  const contact = String(body.contact ?? "").trim().slice(0, 120);
  const role = String(body.role ?? "volunteer").trim().slice(0, 32);
  const skillsNote = String(body.skills_note ?? body.skillsNote ?? "").trim().slice(0, 600);
  const taskId = String(body.task_id ?? body.taskId ?? "").trim().slice(0, 80);
  const consent = body.consent === true;

  if (!displayName) {
    return NextResponse.json({ ok: false, error: "請填寫稱呼或單位名稱" }, { status: 400 });
  }
  if (contact.length < 3) {
    return NextResponse.json({ ok: false, error: "請填寫有效的聯絡 Email 或方式" }, { status: 400 });
  }
  if (!["volunteer", "stipend_partner", "ngo_partner"].includes(role)) {
    return NextResponse.json({ ok: false, error: "請選擇期望參與身分" }, { status: 400 });
  }
  if (!skillsNote) {
    return NextResponse.json({ ok: false, error: "請簡述擅長領域、可投入時間或認領說明" }, { status: 400 });
  }
  if (!consent) {
    return NextResponse.json({ ok: false, error: "請先勾選隱私與聯繫授權確認" }, { status: 400 });
  }

  const id = `VOL-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
  const createdAt = new Date().toISOString();

  const env = await getCloudflareEnv();
  if (env.DB) {
    try {
      await env.DB.prepare(
        "INSERT INTO volunteers (id, display_name, contact, role, skills_note, consent, created_at) VALUES (?, ?, ?, ?, ?, 1, ?)"
      )
        .bind(id, displayName, contact, role, taskId ? `[${taskId}] ${skillsNote}` : skillsNote, createdAt)
        .run();
    } catch {
      // Continue cleanly if local D1 table isn't migrated yet
    }
  }

  return NextResponse.json(
    {
      ok: true,
      id,
      taskId: taskId || null,
      created_at: createdAt,
    },
    { status: 201, headers: { "cache-control": "no-store" } }
  );
}
