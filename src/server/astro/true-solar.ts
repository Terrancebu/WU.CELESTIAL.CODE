/**
 * 真太陽時 = UTC + 經度/15 小時 + 均時差（Equation of Time）。
 * 均時差用 NOAA 近似式，誤差約 ±30 秒，對時辰判斷足夠。
 */
export function equationOfTimeMinutes(instant: Date): number {
  const start = Date.UTC(instant.getUTCFullYear(), 0, 1);
  const dayOfYear = Math.floor((instant.getTime() - start) / 86400000) + 1;
  const hour = instant.getUTCHours() + instant.getUTCMinutes() / 60;
  const gamma = ((2 * Math.PI) / 365) * (dayOfYear - 1 + (hour - 12) / 24);
  return (
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma))
  );
}

/** 回傳一個 Date，其 UTC 欄位就是出生地的真太陽時牆上時間 */
export function trueSolarWallClock(instant: Date, longitude: number): Date {
  const offsetMin = longitude * 4 + equationOfTimeMinutes(instant);
  return new Date(instant.getTime() + offsetMin * 60000);
}
