/** 馬來西亞（吉隆坡）時間工具。所有「換日、換月」一律以 Asia/Kuala_Lumpur 計算，不寫死 UTC+8。 */
export const SITE_TZ = "Asia/Kuala_Lumpur";

export interface WallTime {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

const fmtCache = new Map<string, Intl.DateTimeFormat>();
function fmt(tz: string) {
  let f = fmtCache.get(tz);
  if (!f) {
    f = new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      hourCycle: "h23",
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
    });
    fmtCache.set(tz, f);
  }
  return f;
}

/** 某個瞬間在指定時區的牆上時間 */
export function wallTimeIn(instant: Date, tz: string): WallTime {
  const parts = fmt(tz).formatToParts(instant);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  return {
    year: get("year"),
    month: get("month"),
    day: get("day"),
    hour: get("hour"),
    minute: get("minute"),
    second: get("second"),
  };
}

/** 指定時區在某瞬間的 UTC 偏移（分鐘） */
export function offsetMinutes(instant: Date, tz: string): number {
  const w = wallTimeIn(instant, tz);
  const asUtc = Date.UTC(w.year, w.month - 1, w.day, w.hour, w.minute, w.second);
  return Math.round((asUtc - Math.floor(instant.getTime() / 1000) * 1000) / 60000);
}

/**
 * 牆上時間 → UTC 瞬間。用兩次迭代處理歷史偏移（例如 1982 年前 +7:30）。
 * 夏令時間重疊不在馬來西亞歷史中出現，取第一個解即可。
 */
export function wallTimeToInstant(w: WallTime, tz: string): Date {
  const guess = Date.UTC(w.year, w.month - 1, w.day, w.hour, w.minute, w.second);
  let instant = new Date(guess - offsetMinutes(new Date(guess), tz) * 60000);
  instant = new Date(guess - offsetMinutes(instant, tz) * 60000);
  return instant;
}

/** 吉隆坡今天日期鍵，例如 2026-12-13 */
export function klDateKey(now: Date = new Date()): string {
  const w = wallTimeIn(now, SITE_TZ);
  return `${w.year}-${String(w.month).padStart(2, "0")}-${String(w.day).padStart(2, "0")}`;
}

/** 吉隆坡本月鍵，例如 2026-12（每月 1 日吉隆坡午夜換期） */
export function klMonthKey(now: Date = new Date()): string {
  return klDateKey(now).slice(0, 7);
}

/** 下一次重置日（下個月 1 號）的中文說法 */
export function nextResetLabel(now: Date = new Date()): string {
  const w = wallTimeIn(now, SITE_TZ);
  const m = w.month === 12 ? 1 : w.month + 1;
  return `${m} 月 1 號`;
}
