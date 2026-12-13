import { NextResponse } from "next/server";
import { z } from "zod";
import { getPoem, QIAN_SET, SOURCE } from "@/content/qian/guandi100";
import { JIAO_TEXT } from "@/content/jiao";
import { db } from "@/server/db/pool";
import { apiError, getSubject, withSubjectCookie } from "@/server/http/subject";
import { getRemaining, QuotaExceededError } from "@/server/quota/store";
import { drawOnce, QianSessionError } from "@/server/ritual/qian";

const Body = z.object({ sessionId: z.uuid() });

export async function POST(req: Request) {
  const s = await getSubject();
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return withSubjectCookie(apiError(400, "BAD_INPUT", "流程資料不對，請重新開始求籤。"), s);
  try {
    const pool = db();
    const r = await drawOnce(pool, s, parsed.data.sessionId);
    const remaining = (await getRemaining(pool, "qian", s)).remaining;
    return withSubjectCookie(
      NextResponse.json({
        number: r.number,
        jiao: r.jiao,
        jiaoText: JIAO_TEXT[r.jiao],
        done: r.done,
        attemptNo: r.attemptNo,
        charged: r.charged,
        remaining,
        poem: r.done ? getPoem(r.number) : null,
        set: QIAN_SET.name,
        source: SOURCE,
      }),
      s,
    );
  } catch (e) {
    if (e instanceof QuotaExceededError) return withSubjectCookie(apiError(429, "QUOTA_DEVICE", "本月的免費次數用完了。"), s);
    if (e instanceof QianSessionError)
      return withSubjectCookie(
        e.code === "TOO_MANY"
          ? apiError(409, "TOO_MANY", "今天搖了很多次都沒有聖茭。可能時候未到，先休息一下，改天再來問。這次沒有扣次數。")
          : apiError(404, "NOT_FOUND", "找不到這次求籤，請重新開始。"),
        s,
      );
    return withSubjectCookie(apiError(503, "DB_UNAVAILABLE", "系統打了個盹，你的次數沒有被扣。等一下再試。"), s);
  }
}
