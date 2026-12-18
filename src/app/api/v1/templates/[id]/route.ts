import { NextResponse } from "next/server";
import { getTemplateById } from "@/lib/templates/templateService";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const template = await getTemplateById(id);
  if (!template) {
    return NextResponse.json({ ok: false, error: `Template "${id}" not found` }, { status: 404 });
  }
  return NextResponse.json({ ok: true, template }, { headers: { "Cache-Control": "no-store" } });
}
