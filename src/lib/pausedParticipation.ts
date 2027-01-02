/** DEC-08：暫停志工、論壇與會員參與期間的伺服端回應。不讀取請求內容，也不寫入資料。 */
export async function rejectPausedWrite(): Promise<Response> {
  return Response.json(
    {
      ok: false,
      code: "PARTICIPATION_PAUSED",
      error: "Volunteer registration, member sign-in, and community participation are currently paused.",
    },
    { status: 403, headers: { "Cache-Control": "no-store" } }
  );
}
