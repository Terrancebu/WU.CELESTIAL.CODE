import { createHash } from "node:crypto";
import { computeBazi, resolveBirth, __test as baziTest, type BirthInput } from "@/server/astro/bazi";
import { computeLiunian } from "@/server/astro/liunian";
import { toHant } from "@/server/astro/zh-hant";
import { FLAG_LABEL } from "@/content/liunian-text";
import { changSheng, judgeStrength, xunKong } from "./bazi-extra";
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
  return {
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
