import { NextResponse } from "next/server";
import { getHomepagePayload } from "@/lib/templates/templateService";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const issue = url.searchParams.get("issue");
  const mode = url.searchParams.get("mode");
  const q = url.searchParams.get("q");

  const payload = await getHomepagePayload({ issue, mode, q });
  return NextResponse.json(payload, {
    headers: {
      "Cache-Control": "no-store",
    },
  });
}
