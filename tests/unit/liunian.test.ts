import { describe, expect, test } from "vitest";
import { computeLiunian, monthGanZhi, yearGanZhi, __test } from "@/server/astro/liunian";
import type { BirthInput } from "@/server/astro/bazi";

const base: BirthInput = {
  calendar: "solar", year: 1990, month: 5, day: 20, isLeapMonth: false, time: "10:00",
  timeUnknown: false, gender: "female", birthplace: "kul", trueSolar: false, ziRule: "23",
};

describe("干支", () => {
  test("流年干支", () => {
    expect(yearGanZhi(1990)).toBe("庚午");
    expect(yearGanZhi(2026)).toBe("丙午");
    expect(yearGanZhi(2027)).toBe("丁未");
  });
  test("五虎遁：丙午年正月是庚寅、十二月是辛丑", () => {
    expect(monthGanZhi("丙", 1)).toBe("庚寅");
    expect(monthGanZhi("丙", 12)).toBe("辛丑");
    expect(monthGanZhi("甲", 1)).toBe("丙寅");
  });
  test("刑沖", () => {
    expect(__test.chong("子", "午")).toBe(true);
    expect(__test.xing("寅", "巳")).toBe(true);
    expect(__test.xing("午", "午")).toBe(true);
    expect(__test.xing("子", "子")).toBe(false);
    expect(__test.ke("庚", "甲")).toBe(true);
    expect(__test.ke("甲", "庚")).toBe(false);
  });
});

describe("流年大運", () => {
  const r = computeLiunian(base, 2026);
  test("本命與大運", () => {
    expect(r.natal.yearGanZhi).toBe("庚午");
    expect(r.natal.shengXiao).toBe("馬");
    expect(r.daYun).toHaveLength(9);
    // 陽年女命逆行：月柱辛巳往前是庚辰
    expect(r.forward).toBe(false);
    expect(r.daYun[0].ganZhi).toBe("庚辰");
    expect(r.daYun[1].startYear - r.daYun[0].startYear).toBe(10);
  });
  test("屬馬：2026 丙午本命年、2032 壬子沖太歲", () => {
    const y2026 = r.nextTen.find((y) => y.year === 2026)!;
    const y2032 = r.nextTen.find((y) => y.year === 2032)!;
    expect(y2026.flags).toContain("zhiTaiSui");
    expect(y2026.age).toBe(37);
    expect(y2032.flags).toContain("chongTaiSui");
  });
  test("要留意的年份列出月份", () => {
    const high = r.daYun.flatMap((d) => d.caution);
    expect(high.length).toBeGreaterThan(0);
    expect(high.every((c) => c.months.length > 0)).toBe(true);
  });
  test("時辰不詳也能算，並附說明", () => {
    const u = computeLiunian({ ...base, time: null, timeUnknown: true }, 2026);
    expect(u.daYun).toHaveLength(9);
    expect(u.notes.join()).toContain("起運年齡");
  });
});
