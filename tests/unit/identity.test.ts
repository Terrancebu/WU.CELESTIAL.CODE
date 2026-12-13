import { beforeAll, expect, test } from "vitest";
import { hashIp, newDeviceCookie, normalizeIp, verifyDeviceCookie } from "@/server/quota/identity";
import { klDateKey, klMonthKey } from "@/lib/kl-time";

beforeAll(() => {
  process.env.DEVICE_COOKIE_SECRET = "x".repeat(40);
  process.env.IP_HASH_SECRET = "y".repeat(40);
});

test("裝置 cookie 簽名可驗證，竄改會失敗", () => {
  const { id, cookie } = newDeviceCookie();
  expect(verifyDeviceCookie(cookie)).toBe(id);
  expect(verifyDeviceCookie(cookie.replace(/.$/, (c) => (c === "A" ? "B" : "A")))).toBeNull();
  expect(verifyDeviceCookie(`${crypto.randomUUID()}.${cookie.split(".")[1]}`)).toBeNull();
  expect(verifyDeviceCookie(undefined)).toBeNull();
});

test("IPv6 按 /64 合併", () => {
  expect(normalizeIp("2001:db8:abcd:12:1::5")).toBe("2001:db8:abcd:12::/64");
  expect(normalizeIp("2001:0db8:abcd:0012:ffff:0:0:1")).toBe("2001:db8:abcd:12::/64");
  expect(hashIp(normalizeIp("2001:db8:abcd:12::1")!)).toBe(hashIp(normalizeIp("2001:db8:abcd:12:9::9")!));
  expect(normalizeIp("::ffff:203.0.113.9")).toBe("203.0.113.9");
  expect(normalizeIp("not-an-ip")).toBeNull();
});

test("IP 雜湊後不含原始位址", () => {
  expect(hashIp("203.0.113.9")).not.toContain("203");
  expect(hashIp("203.0.113.9")).toHaveLength(64);
});

test("吉隆坡換日換月", () => {
  expect(klDateKey(new Date("2026-12-31T15:59:00Z"))).toBe("2026-12-31");
  expect(klDateKey(new Date("2026-12-31T16:00:00Z"))).toBe("2027-01-01");
  expect(klMonthKey(new Date("2026-12-31T16:00:00Z"))).toBe("2027-01");
});
