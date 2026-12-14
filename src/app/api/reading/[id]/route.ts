import { NextResponse } from "next/server";
import { db } from "@/server/db/pool";
import { apiError, getSubject, withSubjectCookie } from "@/server/http/subject";
import { DEMO } from "@/lib/demo";

/** 用戶刪除自己這部手機產生的結果 */
export async function DELETE(_req: Request, ctx: RouteContext<"/api/reading/[id]">) {
  const { id } = await ctx.params;
  const s = await getSubject();
  if (!/^[0-9a-f-]{36}$/.test(id)) return apiError(404, "NOT_FOUND", "找不到這個結果。");
  if (DEMO) return withSubjectCookie(NextResponse.json({ ok: true, demo: true }), s); // 預覽模式本來就沒存
  try {
    const { rowCount } = await db().query("delete from public.readings where id = $1 and subject_key = $2", [id, `d:${s.deviceHash}`]);
    if (!rowCount) return withSubjectCookie(apiError(404, "NOT_FOUND", "找不到這個結果，可能已經刪除了。"), s);
    return withSubjectCookie(NextResponse.json({ ok: true }), s);
  } catch {
    return withSubjectCookie(apiError(503, "DB_UNAVAILABLE", "暫時刪不了，等一下再試。"), s);
  }
}
