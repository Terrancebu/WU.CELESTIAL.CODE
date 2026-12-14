import { createHash } from "node:crypto";
import { computeBazi, resolveBirth, __test as baziTest, type BirthInput } from "@/server/astro/bazi";
import { computeLiunian, monthGanZhi } from "@/server/astro/liunian";
import { toHant } from "@/server/astro/zh-hant";
import { FLAG_LABEL } from "@/content/liunian-text";
import { changSheng, ganWuXing, judgeStrength, xunKong } from "./bazi-extra";
import type { WuXing } from "@/server/astro/bazi";
import { computeZiwei } from "./ziwei";

/** 把八字、流年大運、紫微三份排盤整理成報告要用的一份資料 */
export function buildReportData(input: BirthInput, opts: { name: string; placeLabel: string; issuedAt: Date; focusYear: number }) {
  const birth = resolveBirth(input);
  const bazi = computeBazi(input);
  const clock = computeBazi({ ...input, trueSolar: false });
  const liunian = computeLiunian(input, opts.focusYear);
  const verdict = judgeStrength(bazi);
  const dg = bazi.dayMaster.gan;
  const ss = (g: string) => toHant(baziTest.shiShen(dg, g));
  const ps = [bazi.pillars.year, bazi.pillars.month, bazi.pillars.day, bazi.pillars.hour];
  const zw = computeZiwei(birth.chartWall, input.gender, opts.focusYear);
  const pad = (n: number) => String(n).padStart(2, "0");
  const w = birth.chartWall;
  const id = createHash("sha1").update(`${opts.name}|${bazi.solarDate}|${input.birthplace}`).digest("hex").slice(0, 6).toUpperCase();
  const d = opts.issuedAt;
  const civil = Date.UTC(birth.solar.year, birth.solar.month - 1, birth.solar.day, birth.t?.hour ?? 12, birth.t?.minute ?? 0);
  const solarDiffMin = (Date.UTC(w.year, w.month - 1, w.day, w.hour, w.minute, w.second) - civil) / 60000;
  const lonDiffMin = (birth.place.longitude - 120) * 4;
  // 十神分佈：天干 1 分；藏干本氣 1、中氣 0.5、餘氣 0.3
  const ssw: Record<string, { weight: number; at: string[] }> = {};
  const addSs = (name: string, wgt: number, at: string) => {
    ssw[name] ??= { weight: 0, at: [] };
    ssw[name].weight += wgt;
    if (!ssw[name].at.includes(at)) ssw[name].at.push(at);
  };
  ps.forEach((p, i) => {
    if (!p) return;
    const lab = ["年", "月", "日", "時"][i];
    if (i !== 2) addSs(p.shiShenGan, 1, lab + "干");
    p.hideGan.forEach((g, j) => addSs(ss(g), [1, 0.5, 0.3][j], lab + "支"));
  });
  const ALL_SS = ["比肩", "劫財", "食神", "傷官", "偏財", "正財", "七殺", "正官", "偏印", "正印"];
  const shiShenStats = ALL_SS.map((n) => ({ name: n, weight: Math.round((ssw[n]?.weight ?? 0) * 10) / 10, at: ssw[n]?.at ?? [] }));

  // 流月（節令月）：按喜忌五行粗評，並標出沖日支、沖年支
  const verdict0 = judgeStrength(bazi);
  const elScore = (e: WuXing) => (verdict0.favorable.includes(e) ? 1 : verdict0.unfavorable.includes(e) ? -1 : 0);
  const ZHI = "子丑寅卯辰巳午未申酉戌亥";
  const ZHI_EL: WuXing[] = ["水", "土", "木", "木", "土", "火", "火", "土", "金", "金", "土", "水"];
  const chong = (a: string, b: string) => Math.abs(ZHI.indexOf(a) - ZHI.indexOf(b)) === 6;
  const focusGz = liunian.nextTen[0].ganZhi;
  const MONTH_NAME = ["正月", "二月", "三月", "四月", "五月", "六月", "七月", "八月", "九月", "十月", "十一月", "十二月"];
  const SPAN = ["2/4–3/5", "3/6–4/4", "4/5–5/5", "5/6–6/5", "6/6–7/6", "7/7–8/7", "8/8–9/7", "9/8–10/7", "10/8–11/7", "11/8–12/6", "12/7–1/5", "1/6–2/3"];
  const baziMonths = Array.from({ length: 12 }, (_, i) => {
    const m = monthGanZhi(focusGz[0], i + 1);
    const flags: string[] = [];
    if (chong(m[1], bazi.pillars.day.zhi)) flags.push("沖日支");
    if (chong(m[1], bazi.pillars.year.zhi)) flags.push("沖生肖");
    const score = elScore(ganWuXing(m[0])) + elScore(ZHI_EL[ZHI.indexOf(m[1])]) - (flags.length ? 1 : 0);
    return { name: MONTH_NAME[i], span: SPAN[i], ganZhi: m, ganShiShen: ss(m[0]), flags, tone: score >= 1 ? "順" : score <= -1 ? "慎" : "平" };
  });

  return {
    shiShenStats,
    baziMonths,
    solarCorrection: birth.t && input.trueSolar ? { totalMin: solarDiffMin, lonMin: lonDiffMin, eotMin: solarDiffMin - lonDiffMin } : null,
    reportNo: `WTJ-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${id}`,
    issued: `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`,
    name: opts.name,
    gender: input.gender === "male" ? "男" : "女",
    place: { label: opts.placeLabel, longitude: birth.place.longitude, tz: birth.place.tz },
    clockTime: bazi.solarDate,
    trueSolarTime: `${w.year}年${w.month}月${w.day}日 ${pad(w.hour)}:${pad(w.minute)}`,
    lunarDate: bazi.lunarDate,
    notes: bazi.notes,
    clockPillars: Object.values(clock.pillars).map((p) => (p ? p.gan + p.zhi : "—")),
    pillars: ps.map((p, i) =>
      p
        ? {
            label: ["年柱", "月柱", "日柱", "時柱"][i],
            ...p,
            changSheng: changSheng(dg, p.zhi),
            selfSeat: changSheng(p.gan, p.zhi),
          }
        : null,
    ),
    kong: xunKong(bazi.pillars.day.gan, bazi.pillars.day.zhi),
    dayMaster: bazi.dayMaster,
    wuXingCount: bazi.wuXingCount,
    verdict,
    liunian: {
      ...liunian,
      daYun: liunian.daYun.map((y) => ({ ...y, ganShiShen: ss(y.ganZhi[0]), zhiShiShen: ss(MAIN_QI[y.ganZhi[1]]) })),
      nextTen: liunian.nextTen.map((y) => ({ ...y, labels: y.flags.map((f) => FLAG_LABEL[f]), ganShiShen: ss(y.ganZhi[0]) })),
    },
    ziwei: zw,
  };
}

/** 地支本氣 */
const MAIN_QI: Record<string, string> = { 子: "癸", 丑: "己", 寅: "甲", 卯: "乙", 辰: "戊", 巳: "丙", 午: "丁", 未: "己", 申: "庚", 酉: "辛", 戌: "戊", 亥: "壬" };

export type ReportData = ReturnType<typeof buildReportData>;
