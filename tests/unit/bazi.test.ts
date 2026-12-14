import { describe, expect, test } from "vitest";
import { BirthInputError, computeBazi, type BirthInput, __test } from "@/server/astro/bazi";
import { baziReading } from "@/server/astro/bazi-reading";

const base: BirthInput = {
  calendar: "solar", year: 1990, month: 5, day: 20, isLeapMonth: false, time: "10:00",
  timeUnknown: false, gender: "female", birthplace: "kul", trueSolar: false, ziRule: "23",
};
const gz = (p: { gan: string; zhi: string } | null) => (p ? p.gan + p.zhi : null);

describe("節氣交界", () => {
  test("2024 立春（16:27）前後，年柱月柱跟著換", () => {
    const before = computeBazi({ ...base, year: 2024, month: 2, day: 4, time: "16:20" });
    const after = computeBazi({ ...base, year: 2024, month: 2, day: 4, time: "16:35" });
    expect([gz(before.pillars.year), gz(before.pillars.month)]).toEqual(["癸卯", "乙丑"]);
    expect([gz(after.pillars.year), gz(after.pillars.month)]).toEqual(["甲辰", "丙寅"]);
  });
});

describe("1982 年前出生", () => {
  test("1975 年西馬是 UTC+7:30，換算後才比對節氣", () => {
    // 1975 立春 = 東八區 18:59。吉隆坡 18:40（+7:30）= 東八區 19:10，已過立春
    const c = computeBazi({ ...base, year: 1975, month: 2, day: 4, time: "18:40" });
    expect(gz(c.pillars.year)).toBe("乙卯");
    expect(gz(c.pillars.month)).toBe("戊寅");
    expect(c.notes.join()).toContain("UTC+7:30");
  });
  test("同一時間在東馬（+8:00）還沒過立春", () => {
    const c = computeBazi({ ...base, year: 1975, month: 2, day: 4, time: "18:40", birthplace: "swk" });
    expect(gz(c.pillars.year)).toBe("甲寅");
    expect(c.notes.join()).not.toContain("UTC+7:30");
  });
  test("1982 年起西馬是 +8:00，不加說明", () => {
    const c = computeBazi({ ...base, year: 1982, month: 1, day: 1, time: "12:00" });
    expect(c.notes.join()).not.toContain("UTC+");
  });
});

describe("子時換日", () => {
  test("23:30 出生：23:00 換日規則日柱算明天，00:00 規則算今天", () => {
    const next = computeBazi({ ...base, time: "23:30", ziRule: "23" });
    const same = computeBazi({ ...base, time: "23:30", ziRule: "00" });
    const nextDayNoon = computeBazi({ ...base, day: 21, time: "12:00" });
    const sameDayNoon = computeBazi({ ...base, time: "12:00" });
    expect(gz(next.pillars.day)).toBe(gz(nextDayNoon.pillars.day));
    expect(gz(same.pillars.day)).toBe(gz(sameDayNoon.pillars.day));
    expect(next.pillars.hour?.zhi).toBe("子");
    expect(next.notes.join()).toContain("23:00 換日");
  });
  test("00:30 出生兩種規則日柱相同", () => {
    const a = computeBazi({ ...base, time: "00:30", ziRule: "23" });
    const b = computeBazi({ ...base, time: "00:30", ziRule: "00" });
    expect(gz(a.pillars.day)).toBe(gz(b.pillars.day));
  });
});

describe("閏月", () => {
  test("農曆 2023 閏二月初十 = 陽曆 2023-03-31", () => {
    const c = computeBazi({ ...base, calendar: "lunar", year: 2023, month: 2, day: 10, isLeapMonth: true });
    expect(c.solarDate.startsWith("2023年3月31日")).toBe(true);
    expect(c.lunarDate).toContain("閏二月");
  });
  test("不存在的閏月給中文錯誤", () => {
    expect(() => computeBazi({ ...base, calendar: "lunar", year: 2023, month: 3, day: 1, isLeapMonth: true })).toThrow(/沒有閏3月/);
  });
  test("農曆小月沒有三十", () => {
    const err = (() => { try { computeBazi({ ...base, calendar: "lunar", year: 2023, month: 1, day: 30, isLeapMonth: false }); } catch (e) { return e; } })();
    if (!(err instanceof BirthInputError)) {
      // 2023 正月是大月，換一個小月測
      expect(() => computeBazi({ ...base, calendar: "lunar", year: 2023, month: 2, day: 30, isLeapMonth: false })).toThrow(BirthInputError);
    } else {
      expect(err.field).toBe("day");
    }
  });
  test("陽曆 2 月 30 日不存在", () => {
    expect(() => computeBazi({ ...base, month: 2, day: 30 })).toThrow(/沒有 30 號/);
  });
});

describe("時辰不詳與真太陽時", () => {
  test("時辰不詳：沒有時柱，解讀沒有後半生段落", () => {
    const c = computeBazi({ ...base, time: null, timeUnknown: true });
    expect(c.pillars.hour).toBeNull();
    expect(Object.values(c.wuXingCount).reduce((a, b) => a + b)).toBe(6);
    expect(baziReading(c).some((s) => s.title === "後半生")).toBe(false);
  });
  test("吉隆坡真太陽時約慢 70 分鐘，11:30 會退回巳時", () => {
    const civil = computeBazi({ ...base, time: "11:30" });
    const solar = computeBazi({ ...base, time: "11:30", trueSolar: true });
    expect(civil.pillars.hour?.zhi).toBe("午");
    expect(solar.pillars.hour?.zhi).toBe("巳");
    expect(solar.notes.join()).toMatch(/慢 7\d 分鐘/);
  });
});

test("十神對照", () => {
  expect(__test.shiShen("戊", "乙")).toBe("正官");
  expect(__test.shiShen("戊", "辛")).toBe("伤官");
  expect(__test.shiShen("甲", "庚")).toBe("七杀");
  expect(__test.shiShen("壬", "辛")).toBe("正印");
});

test("干支經過繁體轉換不變形", async () => {
  const { toHant } = await import("@/server/astro/zh-hant");
  expect(toHant("甲乙丙丁戊己庚辛壬癸")).toBe("甲乙丙丁戊己庚辛壬癸");
  expect(toHant("子丑寅卯辰巳午未申酉戌亥")).toBe("子丑寅卯辰巳午未申酉戌亥");
  expect(toHant("偏财 伤官 七杀 闰二月 腊月")).toBe("偏財 傷官 七殺 閏二月 臘月");
});
