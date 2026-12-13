import { NextResponse } from "next/server";
import { db } from "@/server/db/pool";
import { getSubject, withSubjectCookie, apiError } from "@/server/http/subject";
import { FEATURES, getRemaining } from "@/server/quota/store";
import { nextResetLabel } from "@/lib/kl-time";

/** 各功能本月剩餘次數 */
export async function GET() {
  const s = await getSubject();
  try {
    const pool = db();
    const entries = await Promise.all(FEATURES.map(async (f) => [f, await getRemaining(pool, f, s)] as const));
    const res = NextResponse.json({ features: Object.fromEntries(entries), resetLabel: nextResetLabel() }, { headers: { "Cache-Control": "no-store" } });
    return withSubjectCookie(res, s);
  } catch {
    return withSubjectCookie(apiError(503, "DB_UNAVAILABLE", "系統暫時連不上，等一下再試。"), s);
  }
}
