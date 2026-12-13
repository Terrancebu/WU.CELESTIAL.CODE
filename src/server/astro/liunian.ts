import { computeBazi, resolveBirth, type BirthInput } from "./bazi";
import { toHant } from "./zh-hant";
import type { FlagCode } from "@/content/liunian-text";

/**
 * 流年與人生大運。
 * - 大運：lunar-typescript 的起運演算法（按出生到前後節氣的距離算起運歲數，陽男陰女順行、陰男陽女逆行）。
 * - 流年：每年的干支，對照本命年支（生肖）與日柱，按民俗常用的沖、刑、害、破與天剋地沖判斷要留意的年份。
 * - 流月：對要留意的年份列出，與生肖或日支相沖、或與日柱天剋地沖的月份。
 * 規則是民俗說法，文案原創，語氣只講「留意」，不下定論。
 */

const GAN = "甲乙丙丁戊己庚辛壬癸";
const ZHI = "子丑寅卯辰巳午未申酉戌亥";
const SHENG_XIAO = "鼠牛虎兔龍蛇馬羊猴雞狗豬";
// 天干五行：甲乙木 丙丁火 戊己土 庚辛金 壬癸水（序 木0 火1 土2 金3 水4）
const ganEl = (g: string) => Math.floor(GAN.indexOf(g) / 2);
/** a 剋 b：木剋土、土剋水、水剋火、火剋金、金剋木 */
const ke = (a: string, b: string) => (ganEl(a) + 2) % 5 === ganEl(b);

const zi = (z: string) => ZHI.indexOf(z);
const chong = (a: string, b: string) => Math.abs(zi(a) - zi(b)) === 6;
const PAIRS = (s: string) => s.split(" ").map((p) => [p[0], p[1]] as const);
const HAI = PAIRS("子未 丑午 寅巳 卯辰 申亥 酉戌");
const PO = PAIRS("子酉 午卯 辰丑 戌未 寅亥 巳申");
const XING_GROUPS = ["寅巳申", "丑戌未"];
const isPair = (list: readonly (readonly [string, string])[], a: string, b: string) => list.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
function xing(a: string, b: string): boolean {
  if (a === b) return "辰午酉亥".includes(a); // 自刑
  if ((a === "子" && b === "卯") || (a === "卯" && b === "子")) return true;
  return XING_GROUPS.some((g) => g.includes(a) && g.includes(b));
}

export function yearGanZhi(year: number): string {
  return GAN[(((year - 4) % 10) + 10) % 10] + ZHI[(((year - 4) % 12) + 12) % 12];
}

/** 流月：寅月為正月，月干用五虎遁（甲己之年丙作首…） */
export function monthGanZhi(yearGan: string, n: number): string {
  const first = [2, 4, 6, 8, 0][GAN.indexOf(yearGan) % 5]; // 甲己→丙、乙庚→戊、丙辛→庚、丁壬→壬、戊癸→甲
  return GAN[(first + n - 1) % 10] + ZHI[(2 + n - 1) % 12];
}

/** 節令月的大約陽曆範圍（交節日每年差一兩天） */
const MONTH_SPAN = ["2月4日前後到3月5日前後", "3月6日前後到4月4日前後", "4月5日前後到5月5日前後", "5月6日前後到6月5日前後", "6月6日前後到7月6日前後", "7月7日前後到8月7日前後", "8月8日前後到9月7日前後", "9月8日前後到10月7日前後", "10月8日前後到11月7日前後", "11月8日前後到12月6日前後", "12月7日前後到翌年1月5日前後", "翌年1月6日前後到2月3日前後"];
const MONTH_NAME = ["正月", "二月", "三月", "四月", "五月", "六月", "七月", "八月", "九月", "十月", "十一月", "十二月"];

const WEIGHT: Record<FlagCode, number> = { chongTaiSui: 3, zhiTaiSui: 2, tianKeDiChong: 3, chongDay: 2, xingTaiSui: 1, haiTaiSui: 1, poTaiSui: 1, jiaoYun: 1 };

export interface DaYunInfo {
  ganZhi: string;
  startYear: number;
  endYear: number;
  startAge: number;
  endAge: number;
  /** 這段大運本身與日支相沖 */
  chongDay: boolean;
  caution: CautionYear[];
}

export interface CautionMonth {
  name: string;
  ganZhi: string;
  span: string;
  reasons: string[];
}

export interface CautionYear {
  year: number;
  age: number;
  ganZhi: string;
  shengXiao: string;
  level: "high" | "mid";
  flags: FlagCode[];
  months: CautionMonth[];
}

export interface LiunianResult {
  natal: { yearGanZhi: string; dayGanZhi: string; shengXiao: string };
  startAge: { years: number; months: number; days: number };
  forward: boolean;
  daYun: DaYunInfo[];
  /** 從今年起十年的每一年（含沒有特別要留意的年份） */
  nextTen: { year: number; age: number; ganZhi: string; level: "high" | "mid" | "calm"; flags: FlagCode[] }[];
  notes: string[];
}

function yearFlags(gz: string, natalYearZhi: string, day: string, jiaoYun: boolean): FlagCode[] {
  const [g, z] = [gz[0], gz[1]];
  const out: FlagCode[] = [];
  if (z === natalYearZhi) out.push("zhiTaiSui");
  if (chong(z, natalYearZhi)) out.push("chongTaiSui");
  if (z !== natalYearZhi && xing(z, natalYearZhi)) out.push("xingTaiSui");
  if (isPair(HAI, z, natalYearZhi)) out.push("haiTaiSui");
  if (isPair(PO, z, natalYearZhi)) out.push("poTaiSui");
  if (chong(z, day[1])) {
    out.push("chongDay");
    if (ke(g, day[0]) || ke(day[0], g)) out.push("tianKeDiChong");
  }
  if (jiaoYun) out.push("jiaoYun");
  return out;
}

const score = (f: FlagCode[]) => f.reduce((n, c) => n + WEIGHT[c], 0);
const levelOf = (n: number): "high" | "mid" | "calm" => (n >= 4 ? "high" : n >= 2 ? "mid" : "calm");

function cautionMonths(yearGz: string, natalYearZhi: string, day: string): CautionMonth[] {
  const out: CautionMonth[] = [];
  for (let n = 1; n <= 12; n++) {
    const gz = monthGanZhi(yearGz[0], n);
    const reasons: string[] = [];
    if (chong(gz[1], natalYearZhi)) reasons.push("月支沖生肖");
    if (chong(gz[1], day[1])) reasons.push((ke(gz[0], day[0]) || ke(day[0], gz[0]) ? "與日柱天剋地沖" : "月支沖日支"));
    if (reasons.length) out.push({ name: MONTH_NAME[n - 1], ganZhi: gz, span: MONTH_SPAN[n - 1], reasons });
  }
  return out;
}

export function computeLiunian(input: BirthInput, currentYear: number): LiunianResult {
  const chart = computeBazi(input);
  const { frameLunar } = resolveBirth(input);
  const natalYear = chart.pillars.year.gan + chart.pillars.year.zhi;
  const day = chart.pillars.day.gan + chart.pillars.day.zhi;
  const natalZhi = chart.pillars.year.zhi;

  const yun = frameLunar.getEightChar().getYun(input.gender === "male" ? 1 : 0, 2);
  const list = yun.getDaYun(10).slice(1); // 第 0 段是起運前（小運），不列
  const birthYear = chart.solarDate ? Number(chart.solarDate.slice(0, 4)) : input.year;
  const switchYears = new Set(list.map((d) => d.getStartYear()));

  const daYun: DaYunInfo[] = list.map((d) => {
    const gz = toHant(d.getGanZhi());
    const caution: CautionYear[] = [];
    for (let y = d.getStartYear(); y <= d.getEndYear(); y++) {
      const ygz = yearGanZhi(y);
      const flags = yearFlags(ygz, natalZhi, day, switchYears.has(y));
      const lv = levelOf(score(flags));
      if (lv === "calm") continue;
      caution.push({
        year: y,
        age: y - birthYear + 1,
        ganZhi: ygz,
        shengXiao: SHENG_XIAO[zi(ygz[1])],
        level: lv,
        flags,
        months: cautionMonths(ygz, natalZhi, day),
      });
    }
    return { ganZhi: gz, startYear: d.getStartYear(), endYear: d.getEndYear(), startAge: d.getStartAge(), endAge: d.getEndAge(), chongDay: chong(gz[1], day[1]), caution };
  });

  const nextTen = Array.from({ length: 10 }, (_, i) => {
    const y = currentYear + i;
    const gz = yearGanZhi(y);
    const flags = yearFlags(gz, natalZhi, day, switchYears.has(y));
    return { year: y, age: y - birthYear + 1, ganZhi: gz, level: levelOf(score(flags)), flags };
  });

  const notes = [...chart.notes.filter((n) => !n.includes("時柱"))];
  if (chart.timeUnknown) notes.push("時辰不詳，用中午 12 點計算起運，起運年齡可能差幾天到一個多月；流年和流月不受影響。");
  notes.push("年齡用虛歲（出生那年算 1 歲）。流月按節令分，每年交節日差一兩天。");

  return {
    natal: { yearGanZhi: natalYear, dayGanZhi: day, shengXiao: SHENG_XIAO[zi(natalZhi)] },
    startAge: { years: yun.getStartYear(), months: yun.getStartMonth(), days: yun.getStartDay() },
    forward: yun.isForward(),
    daYun,
    nextTen,
    notes,
  };
}

export const __test = { xing, chong, ke, yearFlags, cautionMonths };
