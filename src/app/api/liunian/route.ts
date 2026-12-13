import { NextResponse } from "next/server";
import { z } from "zod";
import { headers } from "next/headers";
import { BirthInputError } from "@/server/astro/bazi";
import { computeLiunian } from "@/server/astro/liunian";
import { wallTimeIn, SITE_TZ } from "@/lib/kl-time";
import { db } from "@/server/db/pool";
import { fingerprint } from "@/server/http/fingerprint";
import { apiError, getSubject, withSubjectCookie } from "@/server/http/subject";
import { verifyTurnstile } from "@/server/http/turnstile";
import { clientIpFromHeaders } from "@/server/quota/identity";
import { consume, getRemaining, QuotaExceededError } from "@/server/quota/store";
import { randomUUID } from "node:crypto";
import { DEMO, DEMO_REMAINING } from "@/lib/demo";
import { PRICE_SEN, rm } from "@/lib/pricing";

const Body = z.object({
  input: z.object({
    calendar: z.enum(["solar", "lunar"]),
    year: z.coerce.number().int(),
    month: z.coerce.number().int().min(1).max(12),
    day: z.coerce.number().int().min(1).max(31),
    isLeapMonth: z.boolean(),
    time: z.string().nullable(),
    timeUnknown: z.boolean(),
    gender: z.enum(["male", "female"]),
    birthplace: z.string().min(1),
    trueSolar: z.boolean(),
    ziRule: z.enum(["23", "00"]),
  }),
  turnstileToken: z.string().nullable().optional(),
});

export async function POST(req: Request) {
  const s = await getSubject();
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return withSubjectCookie(apiError(400, "BAD_INPUT", "資料不完整，請檢查每一欄。"), s);
  const { input, turnstileToken } = parsed.data;
  if (input.timeUnknown) input.time = null;

  if (!(await verifyTurnstile(turnstileToken ?? undefined, clientIpFromHeaders(await headers()))))
    return withSubjectCookie(apiError(403, "TURNSTILE", "安全驗證沒有通過，請重新勾選驗證再送出。"), s);

  let result;
  try {
    result = computeLiunian(input, wallTimeIn(new Date(), SITE_TZ).year);
  } catch (e) {
    if (e instanceof BirthInputError) return withSubjectCookie(apiError(422, "BIRTH_INPUT", e.message, e.field), s);
    throw e;
  }
  if (DEMO) return withSubjectCookie(NextResponse.json({ readingId: randomUUID(), charged: false, remaining: DEMO_REMAINING, result, demo: true }), s);

  try {
    const pool = db();
    // 同一份出生資料在同一年內重開不再收費（流年起點跟著年份走）
    const r = await consume(pool, "liunian", s, fingerprint("liunian", { ...input, from: result.nextTen[0].year }), { result });
    const q = await getRemaining(pool, "liunian", s);
    return withSubjectCookie(NextResponse.json({ readingId: r.readingId, charged: r.charged, remaining: q.remaining, credits: q.credits, result }), s);
  } catch (e) {
    if (e instanceof QuotaExceededError)
      return withSubjectCookie(apiError(402, "PAY_REQUIRED", `流年大運每次 ${rm(PRICE_SEN)}，付款後才能看。`), s);
    return withSubjectCookie(apiError(503, "DB_UNAVAILABLE", "系統打了個盹，沒有扣費。等一下再試。"), s);
  }
}
