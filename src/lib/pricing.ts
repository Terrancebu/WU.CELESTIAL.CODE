/**
 * 收費（2026-12-13 用戶決定）：不設會員。
 * - 八字與紫微：合計每月 2 次免費，之後每次 RM8.8
 * - 流年大運：每次 RM8.8
 * - 求籤、擲茭：免費（每日有防濫用上限）
 * 實際數字以資料庫 quota_rules 為準；這裡是畫面文案與預覽模式用的預設值。
 */
export const PRICE_SEN = 880;
export const CHART_FREE_MONTHLY = 2;

export function rm(sen: number): string {
  const v = sen / 100;
  return `RM${Number.isInteger(v) ? v : v.toFixed(sen % 10 === 0 ? 1 : 2)}`;
}
