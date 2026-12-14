import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { db } from "@/server/db/pool";
import { apiError, getSubject, withSubjectCookie } from "@/server/http/subject";
import { verifyTurnstile } from "@/server/http/turnstile";
import { clientIpFromHeaders } from "@/server/quota/identity";
import { getRemaining } from "@/server/quota/store";
import { startSession } from "@/server/ritual/qian";
import { randomUUID } from "node:crypto";
import { DEMO, DEMO_REMAINING } from "@/lib/demo";

/** 開始求籤：只建立流程，不收問題文字 */
export async function POST(req: Request) {
  const s = await getSubject();
  const body = await req.json().catch(() => ({}));
  if (!(await verifyTurnstile(body?.turnstileToken, clientIpFromHeaders(await headers()))))
    return withSubjectCookie(apiError(403, "TURNSTILE", "安全驗證沒有通過，請重新勾選驗證再開始。"), s);
  if (DEMO) return withSubjectCookie(NextResponse.json({ sessionId: randomUUID(), remaining: DEMO_REMAINING, demo: true }), s);
  try {
    const pool = db();
    const { remaining } = await getRemaining(pool, "qian", s);
    if (remaining <= 0) return withSubjectCookie(apiError(429, "QUOTA_DEVICE", "今天問得夠多了。這項免費，但每天有次數上限，明天再來吧。"), s);
    const sessionId = await startSession(pool, s);
    return withSubjectCookie(NextResponse.json({ sessionId, remaining }), s);
  } catch {
    return withSubjectCookie(apiError(503, "DB_UNAVAILABLE", "系統打了個盹，等一下再試。"), s);
  }
}
