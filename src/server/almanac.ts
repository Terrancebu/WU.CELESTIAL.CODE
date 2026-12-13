import { Solar } from "lunar-typescript";
import { wallTimeIn, SITE_TZ } from "@/lib/kl-time";
import { toHant } from "./astro/zh-hant";

export interface Almanac {
  solarLabel: string;
  weekday: string;
  lunarMonthDay: string;
  lunarMonth: string;
  lunarDay: string;
  ganzhi: string;
  zodiac: string;
  chong: string;
  sha: string;
  jieqiLine: string;
  yi: string[];
  ji: string[];
  advice: string;
}

/** 宜忌術語的白話說法，用來組成「阿姨的一句話」 */
const PLAIN: Record<string, string> = {
  祭祀: "拜拜", 祈福: "上香祈福", 理髮: "剪頭髮", 掃舍: "打掃屋子", 安床: "換床位",
  出行: "出門", 會親友: "探朋友", 沐浴: "好好洗個澡", 納財: "收數", 開市: "開張",
  交易: "談生意", 嫁娶: "辦喜事", 入宅: "搬家", 移徙: "搬家", 動土: "動土裝修",
  修造: "修屋子", 求醫: "看醫生", 裁衣: "做新衣", 作灶: "整理廚房", 栽種: "種花種菜",
  訂盟: "訂婚", 納采: "提親", 立券: "簽約", 求嗣: "求子", 入學: "報名上課",
};
const BIG = ["嫁娶", "開市", "動土", "入宅", "移徙", "立券", "交易"];

export function almanacFor(now: Date): Almanac {
  const w = wallTimeIn(now, SITE_TZ);
  const solar = Solar.fromYmd(w.year, w.month, w.day);
  const l = solar.getLunar();
  const yi = l.getDayYi().map(toHant);
  const ji = l.getDayJi().map(toHant);

  const good = [...new Set(yi.map((x) => PLAIN[x]).filter(Boolean))].slice(0, 2);
  const avoid = ji.filter((x) => BIG.includes(x)).map((x) => PLAIN[x] ?? x);
  const avoidUniq = [...new Set(avoid)].slice(0, 2);
  let advice = good.length ? `今天適合${good.join("、")}。` : "今天平平穩穩，做平常的事就好。";
  if (avoidUniq.length) advice += `${avoidUniq.join("、")}這類大事不急，可以另挑日子。`;

  const prev = l.getPrevJieQi(true);
  const next = l.getNextJieQi(true);
  const ns = next.getSolar();
  const todayJq = l.getJieQi();
  const jieqiLine = todayJq
    ? `今天${toHant(todayJq)}`
    : `${toHant(prev.getName())}已過，${ns.getMonth()}月${ns.getDay()}日${toHant(next.getName())}`;

  return {
    solarLabel: `${w.year}年${w.month}月${w.day}日`,
    weekday: `星期${solar.getWeekInChinese() === "日" ? "日" : toHant(solar.getWeekInChinese())}`,
    lunarMonthDay: toHant(`${l.getMonthInChinese()}月${l.getDayInChinese()}`),
    lunarMonth: toHant(`${l.getMonthInChinese()}月`),
    lunarDay: toHant(l.getDayInChinese()),
    ganzhi: `${toHant(l.getYearInGanZhi())}年　${toHant(l.getMonthInGanZhi())}月　${toHant(l.getDayInGanZhi())}日`,
    zodiac: toHant(l.getYearShengXiao()),
    chong: `沖${toHant(l.getDayChongShengXiao())}（${toHant(l.getDayChongGan())}${toHant(l.getDayChong())}）`,
    sha: toHant(l.getDaySha()),
    jieqiLine,
    yi,
    ji,
    advice,
  };
}
