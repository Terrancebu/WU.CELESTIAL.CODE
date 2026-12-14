import { astro } from "iztro";
import { Lunar } from "lunar-typescript";

/**
 * 紫微斗數排盤（iztro，繁體輸出）。
 * 時辰沿用八字的換日規則：23:00 後算晚子時（timeIndex 12），iztro 會把日子推到下一天。
 * 傳入的日期時間應是「已校正」的時間（例如真太陽時）。
 */
export interface ZwStar {
  name: string;
  brightness: string;
  mutagen: string;
}
export interface ZwPalace {
  index: number;
  name: string;
  stem: string;
  branch: string;
  isBody: boolean;
  major: ZwStar[];
  minor: ZwStar[];
  adjective: string[];
  changsheng12: string;
  boshi12: string;
  decadal: [number, number];
  ages: number[];
}
export interface ZwChart {
  lunarDate: string;
  chineseDate: string;
  timeLabel: string;
  timeRange: string;
  fiveElementsClass: string;
  soul: string;
  body: string;
  soulBranch: string;
  bodyBranch: string;
  zodiac: string;
  palaces: ZwPalace[];
  /** 十二個大限，各自的宮干四化（祿權科忌）與落宮 */
  decades: { index: number; range: [number, number]; palace: string; stemBranch: string; mutagen: { star: string; palace: string }[] }[];
  /** 指定年份的十二個農曆月：流月命宮與流月四化 */
  months: { month: number; solar: string; stemBranch: string; palace: string; mutagen: { star: string; palace: string }[] }[];
  /** 指定年份的運限 */
  horoscope: {
    year: number;
    nominalAge: number;
    decadal: { index: number; stemBranch: string; mutagen: string[] };
    yearly: { index: number; stemBranch: string; mutagen: string[] };
  };
}

const hourIndex = (hour: number) => (hour === 23 ? 12 : Math.floor((hour + 1) / 2));
const star = (s: { name: string; brightness?: string; mutagen?: string }): ZwStar => ({ name: s.name, brightness: s.brightness ?? "", mutagen: s.mutagen ?? "" });

const palaceName = (n: string) => (n === "命宮" ? "命宮" : n + "宮");

export function computeZiwei(
  wall: { year: number; month: number; day: number; hour: number },
  gender: "male" | "female",
  horoscopeYear: number,
): ZwChart {
  const a = astro.bySolar(`${wall.year}-${wall.month}-${wall.day}`, hourIndex(wall.hour), gender === "male" ? "男" : "女", true, "zh-TW");
  const h = a.horoscope(`${horoscopeYear}-7-1`);
  const whereIs = (star: string) => {
    const p = a.palaces.find((q) => [...q.majorStars, ...q.minorStars].some((s) => s.name === star));
    return p ? palaceName(p.name) : "—";
  };
  const decades = a.palaces
    .map((p) => {
      const y = wall.year + p.decadal.range[0];
      const hd = a.horoscope(`${y}-7-1`);
      return {
        index: p.index,
        range: p.decadal.range,
        palace: palaceName(p.name),
        stemBranch: p.heavenlyStem + p.earthlyBranch,
        mutagen: hd.decadal.mutagen.map((s) => ({ star: s, palace: whereIs(s) })),
      };
    })
    .sort((x, y) => x.range[0] - y.range[0]);
  const months = Array.from({ length: 12 }, (_, i) => {
    const s = Lunar.fromYmd(horoscopeYear, i + 1, 5).getSolar();
    const hm = a.horoscope(`${s.getYear()}-${s.getMonth()}-${s.getDay()}`);
    return {
      month: i + 1,
      solar: `${s.getMonth()}月`,
      stemBranch: hm.monthly.heavenlyStem + hm.monthly.earthlyBranch,
      palace: palaceName(a.palaces[hm.monthly.index].name),
      mutagen: hm.monthly.mutagen.map((st) => ({ star: st, palace: whereIs(st) })),
    };
  });
  return {
    decades,
    months,
    lunarDate: a.lunarDate,
    chineseDate: a.chineseDate,
    timeLabel: a.time,
    timeRange: a.timeRange,
    fiveElementsClass: a.fiveElementsClass,
    soul: a.soul,
    body: a.body,
    soulBranch: a.earthlyBranchOfSoulPalace,
    bodyBranch: a.earthlyBranchOfBodyPalace,
    zodiac: a.zodiac,
    palaces: a.palaces.map((p) => ({
      index: p.index,
      name: p.name,
      stem: p.heavenlyStem,
      branch: p.earthlyBranch,
      isBody: p.isBodyPalace,
      major: p.majorStars.map(star),
      minor: p.minorStars.map(star),
      adjective: p.adjectiveStars.map((s) => s.name),
      changsheng12: p.changsheng12,
      boshi12: p.boshi12,
      decadal: p.decadal.range,
      ages: p.ages,
    })),
    horoscope: {
      year: horoscopeYear,
      nominalAge: h.age.nominalAge,
      decadal: { index: h.decadal.index, stemBranch: h.decadal.heavenlyStem + h.decadal.earthlyBranch, mutagen: h.decadal.mutagen },
      yearly: { index: h.yearly.index, stemBranch: h.yearly.heavenlyStem + h.yearly.earthlyBranch, mutagen: h.yearly.mutagen },
    },
  };
}

/** 三方四正：本宮、對宮、財帛位（+8）、官祿位（+4），以 iztro 的宮位序（寅=0）計 */
export function sanFangSiZheng(index: number): number[] {
  return [index, (index + 6) % 12, (index + 8) % 12, (index + 4) % 12];
}
