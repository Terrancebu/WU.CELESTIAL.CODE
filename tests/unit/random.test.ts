import { expect, test } from "vitest";
import { drawStick, rollJiao } from "@/server/ritual/random";

test("茭杯機率約為 50/25/25", () => {
  const n = 40000;
  const c = { sheng: 0, xiao: 0, yin: 0 };
  for (let i = 0; i < n; i++) c[rollJiao()]++;
  expect(c.sheng / n).toBeCloseTo(0.5, 1);
  expect(c.xiao / n).toBeCloseTo(0.25, 1);
  expect(c.yin / n).toBeCloseTo(0.25, 1);
});

test("籤號在 1–100", () => {
  const seen = new Set<number>();
  for (let i = 0; i < 5000; i++) {
    const k = drawStick(100);
    expect(k).toBeGreaterThanOrEqual(1);
    expect(k).toBeLessThanOrEqual(100);
    seen.add(k);
  }
  expect(seen.size).toBe(100);
});
