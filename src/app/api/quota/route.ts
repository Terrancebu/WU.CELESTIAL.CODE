import { NextResponse } from "next/server";
import { db } from "@/server/db/pool";
import { getSubject, withSubjectCookie, apiError } from "@/server/http/subject";
import { FEATURES, getRemaining, type Feature, type QuotaInfo } from "@/server/quota/store";
import { nextResetLabel } from "@/lib/kl-time";
import { DEMO, DEMO_REMAINING } from "@/lib/demo";
import { PRICE_SEN } from "@/lib/pricing";

/** 預覽模式顯示用：照正式規則的樣子，但次數不會減少 */
function demoInfo(f: Feature): QuotaInfo {
  const bucket = f === "bazi" || f === "ziwei" ? "chart" : f;
  const daily = !(bucket === "chart" || bucket === "liunian");
  const priced = bucket === "chart" || bucket === "liunian";
  return { remaining: DEMO_REMAINING, limit: DEMO_REMAINING, credits: 0, priceSen: priced ? PRICE_SEN : null, period: daily ? "day" : "month", bucket };
}

/** 各功能剩餘次數（八字與紫微共用一個數字） */
export async function GET() {
  const s = await getSubject();
  const headers = { "Cache-Control": "no-store" };
  if (DEMO) {
    const features = Object.fromEntries(FEATURES.map((f) => [f, demoInfo(f)]));
    return withSubjectCookie(NextResponse.json({ features, resetLabel: nextResetLabel(), demo: true }, { headers }), s);
  }
  try {
    const pool = db();
    const entries = await Promise.all(FEATURES.map(async (f) => [f, await getRemaining(pool, f, s)] as const));
    return withSubjectCookie(NextResponse.json({ features: Object.fromEntries(entries), resetLabel: nextResetLabel() }, { headers }), s);
  } catch {
    return withSubjectCookie(apiError(503, "DB_UNAVAILABLE", "系統暫時連不上，等一下再試。"), s);
  }
}
