import type { BaziChart, Pillar, WuXing } from "@/server/astro/bazi";

/** 八字報告用的補充計算：十二長生、旬空、五行力量、日主強弱。純函式，不依賴資料庫。 */

const GAN = "甲乙丙丁戊己庚辛壬癸";
const ZHI = "子丑寅卯辰巳午未申酉戌亥";
const STAGES = ["長生", "沐浴", "冠帶", "臨官", "帝旺", "衰", "病", "死", "墓", "絕", "胎", "養"];
/** 各天干長生所在地支（陽干順行、陰干逆行） */
const CHANGSHENG_AT: Record<string, string> = { 甲: "亥", 乙: "午", 丙: "寅", 丁: "酉", 戊: "寅", 己: "酉", 庚: "巳", 辛: "子", 壬: "申", 癸: "卯" };
const GAN_EL: WuXing[] = ["木", "木", "火", "火", "土", "土", "金", "金", "水", "水"];

export function changSheng(gan: string, zhi: string): string {
  const start = ZHI.indexOf(CHANGSHENG_AT[gan]);
  const z = ZHI.indexOf(zhi);
  const yang = GAN.indexOf(gan) % 2 === 0;
  const step = yang ? (z - start + 12) % 12 : (start - z + 12) % 12;
  return STAGES[step];
}

/** 旬空（空亡）：以某柱干支所在的旬計算 */
export function xunKong(gan: string, zhi: string): [string, string] {
  const g = GAN.indexOf(gan);
  const z = ZHI.indexOf(zhi);
  const head = (z - g + 12) % 12; // 該旬甲所配的地支
  return [ZHI[(head + 10) % 12], ZHI[(head + 11) % 12]];
}

export const ganWuXing = (g: string) => GAN_EL[GAN.indexOf(g)];

/**
 * 五行力量（簡化權重，報告裡會寫明算法）：
 * 天干每個 1 分；地支藏干本氣 1、中氣 0.5、餘氣 0.3；月支（月令）整體乘 1.5。
 */
export function wuXingStrength(chart: BaziChart): Record<WuXing, number> {
  const out: Record<WuXing, number> = { 木: 0, 火: 0, 土: 0, 金: 0, 水: 0 };
  const ps: [Pillar | null, number][] = [
    [chart.pillars.year, 1],
    [chart.pillars.month, 1.5],
    [chart.pillars.day, 1],
    [chart.pillars.hour, 1],
  ];
  const w = [1, 0.5, 0.3];
  for (const [p, mul] of ps) {
    if (!p) continue;
    out[ganWuXing(p.gan)] += 1;
    p.hideGan.forEach((g, i) => (out[ganWuXing(g)] += w[i] * mul));
  }
  for (const k of Object.keys(out) as WuXing[]) out[k] = Math.round(out[k] * 100) / 100;
  return out;
}

const SHENG: Record<WuXing, WuXing> = { 木: "火", 火: "土", 土: "金", 金: "水", 水: "木" };
const motherOf = (e: WuXing) => (Object.keys(SHENG) as WuXing[]).find((k) => SHENG[k] === e)!;

/** 月令旺相休囚死：月支本氣五行對日主五行的關係 */
export function seasonState(dayEl: WuXing, monthMainEl: WuXing): "旺" | "相" | "休" | "囚" | "死" {
  if (monthMainEl === dayEl) return "旺";
  if (SHENG[monthMainEl] === dayEl) return "相";
  if (SHENG[dayEl] === monthMainEl) return "休";
  if (SHENG[SHENG[dayEl]] === monthMainEl) return "囚"; // 我剋者當令
  return "死";
}

export interface StrengthVerdict {
  strength: Record<WuXing, number>;
  total: number;
  /** 同類（日主五行＋生我者）佔比 0–1 */
  supportRatio: number;
  season: ReturnType<typeof seasonState>;
  level: "偏強" | "中和" | "偏弱";
  /** 喜用、忌神（五行） */
  favorable: WuXing[];
  unfavorable: WuXing[];
  neutral: WuXing[];
}

export function judgeStrength(chart: BaziChart): StrengthVerdict {
  const strength = wuXingStrength(chart);
  const total = Object.values(strength).reduce((a, b) => a + b, 0);
  const dayEl = chart.dayMaster.wuXing as WuXing;
  const mother = motherOf(dayEl);
  const supportRatio = (strength[dayEl] + strength[mother]) / total;
  const season = seasonState(dayEl, ganWuXing(chart.pillars.month.hideGan[0]));
  const seasonal = season === "旺" || season === "相" ? 0.05 : -0.05;
  const s = supportRatio + seasonal;
  const level = s >= 0.52 ? "偏強" : s <= 0.42 ? "偏弱" : "中和";
  const child = SHENG[dayEl];
  const wealth = SHENG[child];
  const officer = SHENG[wealth];
  if (level === "偏弱") return { strength, total, supportRatio, season, level, favorable: [mother, dayEl], unfavorable: [officer, wealth], neutral: [child] };
  if (level === "偏強") return { strength, total, supportRatio, season, level, favorable: [child, wealth], unfavorable: [mother, dayEl], neutral: [officer] };
  return { strength, total, supportRatio, season, level, favorable: [mother, child], unfavorable: [], neutral: [dayEl, wealth, officer] };
}
