/**
 * 出生地清單：按州屬，取州首府經度計算真太陽時。
 * 西馬用 Asia/Kuala_Lumpur；東馬（沙巴、砂拉越、納閩）用 Asia/Kuching——
 * 兩地在 1982 年前的標準時間不同（西馬 +7:30，東馬 +8:00）。
 * 待用戶決定：是否細分到城市。
 */
export interface Birthplace {
  code: string;
  name: string;
  tz: string;
  longitude: number;
}

export const BIRTHPLACES: Birthplace[] = [
  { code: "kul", name: "吉隆坡", tz: "Asia/Kuala_Lumpur", longitude: 101.69 },
  { code: "sgr", name: "雪蘭莪", tz: "Asia/Kuala_Lumpur", longitude: 101.52 },
  { code: "pjy", name: "布城", tz: "Asia/Kuala_Lumpur", longitude: 101.69 },
  { code: "png", name: "檳城", tz: "Asia/Kuala_Lumpur", longitude: 100.33 },
  { code: "prk", name: "霹靂", tz: "Asia/Kuala_Lumpur", longitude: 101.08 },
  { code: "jhr", name: "柔佛", tz: "Asia/Kuala_Lumpur", longitude: 103.76 },
  { code: "mlk", name: "馬六甲", tz: "Asia/Kuala_Lumpur", longitude: 102.25 },
  { code: "nsn", name: "森美蘭", tz: "Asia/Kuala_Lumpur", longitude: 101.94 },
  { code: "phg", name: "彭亨", tz: "Asia/Kuala_Lumpur", longitude: 103.33 },
  { code: "kdh", name: "吉打", tz: "Asia/Kuala_Lumpur", longitude: 100.37 },
  { code: "pls", name: "玻璃市", tz: "Asia/Kuala_Lumpur", longitude: 100.2 },
  { code: "kel", name: "吉蘭丹", tz: "Asia/Kuala_Lumpur", longitude: 102.24 },
  { code: "trg", name: "登嘉樓", tz: "Asia/Kuala_Lumpur", longitude: 103.14 },
  { code: "sbh", name: "沙巴", tz: "Asia/Kuching", longitude: 116.07 },
  { code: "swk", name: "砂拉越", tz: "Asia/Kuching", longitude: 110.35 },
  { code: "lbn", name: "納閩", tz: "Asia/Kuching", longitude: 115.24 },
];

export function findBirthplace(code: string): Birthplace | undefined {
  return BIRTHPLACES.find((b) => b.code === code);
}
