import { NextResponse } from "next/server";
import { z } from "zod";
import { headers } from "next/headers";
import { BirthInputError, computeBazi } from "@/server/astro/bazi";
import { baziReading } from "@/server/astro/bazi-reading";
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

  let chart;
  try {
    chart = computeBazi(input);
  } catch (e) {
    if (e instanceof BirthInputError) return withSubjectCookie(apiError(422, "BIRTH_INPUT", e.message, e.field), s);
    throw e;
  }
  const sections = baziReading(chart);
  // 資料庫只存盤面與解讀，不存出生日期時間
  const { solarDate, lunarDate, ...stored } = chart;
  if (DEMO)
    return withSubjectCookie(
      NextResponse.json({ readingId: randomUUID(), charged: false, remaining: DEMO_REMAINING, chart: { ...stored, solarDate, lunarDate }, sections, demo: true }),
      s,
    );

  try {
    const pool = db();
    const r = await consume(pool, "bazi", s, fingerprint("bazi", input), { chart: stored, sections });
    const { remaining } = await getRemaining(pool, "bazi", s);
    return withSubjectCookie(
      NextResponse.json({ readingId: r.readingId, charged: r.charged, remaining, chart: { ...stored, solarDate, lunarDate }, sections }),
      s,
    );
  } catch (e) {
    if (e instanceof QuotaExceededError)
      return withSubjectCookie(apiError(402, "PAY_REQUIRED", `八字和紫微本月的免費次數用完了。想再看可以單次付費 ${rm(PRICE_SEN)}。`), s);
    return withSubjectCookie(apiError(503, "DB_UNAVAILABLE", "系統打了個盹，你的次數沒有被扣。等一下再試。"), s);
  }
}
