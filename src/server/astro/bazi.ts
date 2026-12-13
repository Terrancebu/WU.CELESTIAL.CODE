import { Lunar, LunarMonth, LunarYear, Solar } from "lunar-typescript";
import { offsetMinutes, wallTimeIn, wallTimeToInstant, type WallTime } from "@/lib/kl-time";
import { findBirthplace } from "./birthplace";
import { trueSolarWallClock } from "./true-solar";
import { toHant } from "./zh-hant";

export type ZiRule = "23" | "00";

export interface BirthInput {
  calendar: "solar" | "lunar";
  year: number;
  month: number;
  day: number;
  isLeapMonth: boolean;
  /** "HH:MM"；時辰不詳時為 null */
  time: string | null;
  timeUnknown: boolean;
  gender: "male" | "female";
  birthplace: string;
  trueSolar: boolean;
  ziRule: ZiRule;
}

export interface Pillar {
  gan: string;
  zhi: string;
  ganWuXing: string;
  zhiWuXing: string;
  hideGan: string[];
  shiShenGan: string;
  shiShenZhi: string[];
  naYin: string;
}

export interface BaziChart {
  pillars: { year: Pillar; month: Pillar; day: Pillar; hour: Pillar | null };
  dayMaster: { gan: string; wuXing: string };
  wuXingCount: Record<WuXing, number>;
  solarDate: string;
  lunarDate: string;
  timeUnknown: boolean;
  notes: string[];
}

export type WuXing = "金" | "木" | "水" | "火" | "土";

export class BirthInputError extends Error {
  constructor(
    public field: string,
    message: string,
  ) {
    super(message);
  }
}

const BEIJING_FRAME = "Etc/GMT-8"; // lunar-typescript 的節氣時刻以東八區計算

function parseTime(t: string | null): { hour: number; minute: number } | null {
  if (!t) return null;
  const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(t);
  if (!m) throw new BirthInputError("time", "時間格式不對，請用 24 小時制，例如 14:30。");
  return { hour: Number(m[1]), minute: Number(m[2]) };
}

/** 把用戶填的日期換成陽曆年月日（農曆時檢查閏月與日數） */
export function toSolarDate(input: BirthInput): { year: number; month: number; day: number } {
  const { year, month, day } = input;
  if (year < 1900 || year > 2100) throw new BirthInputError("year", "年份請填 1900 到 2100 之間。");
  if (input.calendar === "solar") {
    const d = new Date(Date.UTC(year, month - 1, day));
    if (d.getUTCMonth() !== month - 1 || d.getUTCDate() !== day)
      throw new BirthInputError("day", `陽曆 ${year} 年 ${month} 月沒有 ${day} 號，請再確認。`);
    return { year, month, day };
  }
  if (month < 1 || month > 12) throw new BirthInputError("month", "農曆月份請填 1 到 12。");
  if (input.isLeapMonth && LunarYear.fromYear(year).getLeapMonth() !== month)
    throw new BirthInputError("isLeapMonth", `農曆 ${year} 年沒有閏${month}月，請取消「閏月」或改月份。`);
  const lm = LunarMonth.fromYm(year, input.isLeapMonth ? -month : month);
  if (!lm || day < 1 || day > lm.getDayCount())
    throw new BirthInputError("day", `農曆這個月只有 ${lm?.getDayCount() ?? 29} 天，請再確認日子。`);
  const s = Lunar.fromYmd(year, input.isLeapMonth ? -month : month, day).getSolar();
  return { year: s.getYear(), month: s.getMonth(), day: s.getDay() };
}

function wallToSolar(w: WallTime) {
  return Solar.fromYmdHms(w.year, w.month, w.day, w.hour, w.minute, w.second);
}

function utcFieldsAsWall(d: Date): WallTime {
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
    hour: d.getUTCHours(),
    minute: d.getUTCMinutes(),
    second: d.getUTCSeconds(),
  };
}

const ELEMENTS: WuXing[] = ["金", "木", "水", "火", "土"];

/** 解析出生資料：換算時區、真太陽時，取得排盤用的兩個 Lunar（日時柱用、年月柱與起運用） */
export function resolveBirth(input: BirthInput) {
  const place = findBirthplace(input.birthplace);
  if (!place) throw new BirthInputError("birthplace", "請選出生地。");
  const solar = toSolarDate(input);
  const t = input.timeUnknown ? null : parseTime(input.time);
  if (!input.timeUnknown && !t) throw new BirthInputError("time", "請填出生時間，或勾選「時辰不詳」。");
  const notes: string[] = [];

  const civil: WallTime = { ...solar, hour: t?.hour ?? 12, minute: t?.minute ?? 0, second: 0 };
  const instant = wallTimeToInstant(civil, place.tz);
  const offMin = offsetMinutes(instant, place.tz);
  if (offMin !== 480) {
    const sign = offMin >= 0 ? "+" : "-";
    const a = Math.abs(offMin);
    notes.push(`出生當時${place.name}的標準時間是 UTC${sign}${Math.floor(a / 60)}:${String(a % 60).padStart(2, "0")}，已按當年規則換算。`);
  }

  // 日柱、時柱用的時間：民用時間或真太陽時
  let chartWall = civil;
  if (t && input.trueSolar) {
    chartWall = utcFieldsAsWall(trueSolarWallClock(instant, place.longitude));
    const diff = Math.round(
      (Date.UTC(chartWall.year, chartWall.month - 1, chartWall.day, chartWall.hour, chartWall.minute) -
        Date.UTC(civil.year, civil.month - 1, civil.day, civil.hour, civil.minute)) / 60000,
    );
    notes.push(`真太陽時比鐘錶時間${diff < 0 ? "慢" : "快"} ${Math.abs(diff)} 分鐘，換算後是 ${String(chartWall.hour).padStart(2, "0")}:${String(chartWall.minute).padStart(2, "0")}。`);
  }

  const dayLunar = wallToSolar(chartWall).getLunar();
  // 年柱、月柱與起運看節氣：用出生瞬間換到東八區比對
  const frameLunar = wallToSolar(wallTimeIn(instant, BEIJING_FRAME)).getLunar();
  return { place, solar, t, chartWall, dayLunar, frameLunar, notes };
}

export function computeBazi(input: BirthInput): BaziChart {
  const { solar, t, chartWall, dayLunar, frameLunar, notes } = resolveBirth(input);
  const dayEc = dayLunar.getEightChar();
  dayEc.setSect(input.ziRule === "23" ? 1 : 2);
  const frameEc = frameLunar.getEightChar();

  const pillar = (
    gan: string,
    zhi: string,
    ganWx: string,
    naYin: string,
    hide: string[],
    ssGan: string,
    ssZhi: string[],
  ): Pillar => ({
    gan: toHant(gan),
    zhi: toHant(zhi),
    ganWuXing: toHant(ganWx.charAt(0)),
    zhiWuXing: toHant(ganWx.charAt(1)),
    hideGan: hide.map(toHant),
    shiShenGan: toHant(ssGan),
    shiShenZhi: ssZhi.map(toHant),
    naYin: toHant(naYin),
  });

  // 十神要以日主為準，所以年柱月柱的十神另外對照日干計算
  const dayGan = dayEc.getDayGan();
  const yearP = pillar(frameEc.getYearGan(), frameEc.getYearZhi(), frameEc.getYearWuXing(), frameEc.getYearNaYin(), frameEc.getYearHideGan(), shiShen(dayGan, frameEc.getYearGan()), frameEc.getYearHideGan().map((g) => shiShen(dayGan, g)));
  const monthP = pillar(frameEc.getMonthGan(), frameEc.getMonthZhi(), frameEc.getMonthWuXing(), frameEc.getMonthNaYin(), frameEc.getMonthHideGan(), shiShen(dayGan, frameEc.getMonthGan()), frameEc.getMonthHideGan().map((g) => shiShen(dayGan, g)));
  const dayP = pillar(dayEc.getDayGan(), dayEc.getDayZhi(), dayEc.getDayWuXing(), dayEc.getDayNaYin(), dayEc.getDayHideGan(), "日主", dayEc.getDayShiShenZhi());
  const hourP = t
    ? pillar(dayEc.getTimeGan(), dayEc.getTimeZhi(), dayEc.getTimeWuXing(), dayEc.getTimeNaYin(), dayEc.getTimeHideGan(), dayEc.getTimeShiShenGan(), dayEc.getTimeShiShenZhi())
    : null;

  if (t && input.ziRule === "23" && chartWall.hour === 23) notes.push("出生在晚上 11 點後，按「23:00 換日」規則，日柱算下一天。");
  if (input.timeUnknown) notes.push("時辰不詳，時柱不排，和時柱有關的內容也不講。");

  const wuXingCount = Object.fromEntries(ELEMENTS.map((e) => [e, 0])) as Record<WuXing, number>;
  for (const p of [yearP, monthP, dayP, hourP]) {
    if (!p) continue;
    wuXingCount[p.ganWuXing as WuXing]++;
    wuXingCount[p.zhiWuXing as WuXing]++;
  }

  return {
    pillars: { year: yearP, month: monthP, day: dayP, hour: hourP },
    dayMaster: { gan: dayP.gan, wuXing: dayP.ganWuXing },
    wuXingCount,
    solarDate: `${solar.year}年${solar.month}月${solar.day}日${t ? ` ${String(t.hour).padStart(2, "0")}:${String(t.minute).padStart(2, "0")}` : ""}`,
    lunarDate: toHant(Solar.fromYmd(solar.year, solar.month, solar.day).getLunar().toString()),
    timeUnknown: !t,
    notes,
  };
}

// ---- 十神（以日干對照他干） ----
const GAN = "甲乙丙丁戊己庚辛壬癸";
function shiShen(dayGan: string, other: string): string {
  const a = GAN.indexOf(dayGan);
  const b = GAN.indexOf(other);
  const ea = Math.floor(a / 2);
  const eb = Math.floor(b / 2);
  const same = a % 2 === b % 2;
  // 五行序：木0 火1 土2 金3 水4；生：木→火→土→金→水→木
  const rel = (eb - ea + 5) % 5;
  const names = [
    ["比肩", "劫财"],
    ["食神", "伤官"],
    ["偏财", "正财"],
    ["七杀", "正官"],
    ["偏印", "正印"],
  ];
  return names[rel][same ? 0 : 1];
}
export const __test = { shiShen };
