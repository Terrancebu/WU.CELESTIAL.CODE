import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { JIAO_TEXT } from "@/content/jiao";
import { db } from "@/server/db/pool";
import { apiError, getSubject, withSubjectCookie } from "@/server/http/subject";
import { verifyTurnstile } from "@/server/http/turnstile";
import { clientIpFromHeaders } from "@/server/quota/identity";
import { consume, getRemaining, QuotaExceededError } from "@/server/quota/store";
import { rollJiao } from "@/server/ritual/random";
import { DEMO, DEMO_REMAINING } from "@/lib/demo";

/** 擲茭：伺服器決定結果，成功才扣次 */
export async function POST(req: Request) {
  const s = await getSubject();
  const body = await req.json().catch(() => ({}));
  if (!(await verifyTurnstile(body?.turnstileToken, clientIpFromHeaders(await headers()))))
    return withSubjectCookie(apiError(403, "TURNSTILE", "安全驗證沒有通過，請重新勾選驗證再擲。"), s);
  const jiao = rollJiao();
  if (DEMO) return withSubjectCookie(NextResponse.json({ jiao, jiaoText: JIAO_TEXT[jiao], readingId: null, remaining: DEMO_REMAINING, demo: true }), s);
  try {
    const pool = db();
    const r = await consume(pool, "jiaobei", s, randomUUID(), { jiao });
    const { remaining } = await getRemaining(pool, "jiaobei", s);
    return withSubjectCookie(NextResponse.json({ jiao, jiaoText: JIAO_TEXT[jiao], readingId: r.readingId, remaining }), s);
  } catch (e) {
    if (e instanceof QuotaExceededError) return withSubjectCookie(apiError(429, "QUOTA_DEVICE", "今天問得夠多了。這項免費，但每天有次數上限，明天再來吧。"), s);
    return withSubjectCookie(apiError(503, "DB_UNAVAILABLE", "系統打了個盹，你的次數沒有被扣。等一下再試。"), s);
  }
}
