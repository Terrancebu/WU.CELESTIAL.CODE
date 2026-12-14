import { readFileSync } from "node:fs";
import { Pool } from "pg";
import { afterAll, beforeAll, beforeEach, describe, expect, test } from "vitest";
import { consume, getRemaining, QuotaExceededError } from "@/server/quota/store";

const url = process.env.TEST_DATABASE_URL ?? "postgresql://wu:wu@localhost/wu_test";
const pool = new Pool({ connectionString: url, max: 30 });

beforeAll(async () => {
  await pool.query("drop schema if exists public cascade; create schema public;");
  await pool.query(readFileSync("tests/integration/auth-stub.sql", "utf8"));
  await pool.query(readFileSync("supabase/migrations/20261213000000_init.sql", "utf8"));
});
afterAll(() => pool.end());
beforeEach(async () => {
  await pool.query("truncate public.usage_counters, public.readings, public.paid_credits, public.orders cascade");
});

const dec = new Date("2026-12-15T04:00:00Z");
const s = (d: string, ip: string | null = "ip-a") => ({ deviceHash: d, ipHash: ip });

describe("扣次", () => {
  test("每裝置每月 2 次，第 3 次超限", async () => {
    await consume(pool, "bazi", s("d1"), "f1", {}, dec);
    await consume(pool, "bazi", s("d1"), "f2", {}, dec);
    await expect(consume(pool, "bazi", s("d1"), "f3", {}, dec)).rejects.toBeInstanceOf(QuotaExceededError);
    expect((await getRemaining(pool, "bazi", s("d1"), dec)).remaining).toBe(0);
  });

  test("重開同一結果不扣", async () => {
    const a = await consume(pool, "bazi", s("d1"), "same", { x: 1 }, dec);
    const b = await consume(pool, "bazi", s("d1"), "same", { x: 1 }, dec);
    expect(b).toEqual({ readingId: a.readingId, charged: false });
    expect((await getRemaining(pool, "bazi", s("d1"), dec)).remaining).toBe(1);
  });

  test("八字和紫微共用免費次數，其他功能分開", async () => {
    await consume(pool, "bazi", s("d1"), "f1", {}, dec);
    await consume(pool, "ziwei", s("d1"), "f2", {}, dec);
    await expect(consume(pool, "bazi", s("d1"), "f3", {}, dec)).rejects.toBeInstanceOf(QuotaExceededError);
    await expect(consume(pool, "ziwei", s("d1"), "f4", {}, dec)).rejects.toBeInstanceOf(QuotaExceededError);
    expect((await getRemaining(pool, "ziwei", s("d1"), dec))).toMatchObject({ remaining: 0, priceSen: 880, bucket: "chart" });
    expect((await getRemaining(pool, "jiaobei", s("d1"), dec)).remaining).toBe(30);
  });

  test("流年大運沒有免費次數，要先付款", async () => {
    expect((await getRemaining(pool, "liunian", s("d1"), dec))).toMatchObject({ remaining: 0, credits: 0, priceSen: 880 });
    await expect(consume(pool, "liunian", s("d1"), "y", {}, dec)).rejects.toBeInstanceOf(QuotaExceededError);
  });

  test("免費用完後用單次券，一張只能用一次，並發也不會多用", async () => {
    await consume(pool, "bazi", s("d-pay"), "a", {}, dec);
    await consume(pool, "bazi", s("d-pay"), "b", {}, dec);
    const o = await pool.query("insert into public.orders (subject_key, bucket, amount_sen, status, gateway) values ('d:d-pay','chart',880,'paid','test') returning id");
    await pool.query("insert into public.paid_credits (subject_key, bucket, order_id) values ('d:d-pay','chart',$1)", [o.rows[0].id]);
    expect((await getRemaining(pool, "ziwei", s("d-pay"), dec)).credits).toBe(1);
    const rs = await Promise.allSettled(Array.from({ length: 5 }, (_, i) => consume(pool, "ziwei", s("d-pay"), `z${i}`, {}, dec)));
    expect(rs.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    const { rows } = await pool.query("select used_at is not null as used, used_reading_id is not null as linked from public.paid_credits");
    expect(rows[0]).toEqual({ used: true, linked: true });
    expect((await getRemaining(pool, "bazi", s("d-pay"), dec)).credits).toBe(0);
  });

  test("求籤、擲茭按日重置（吉隆坡時間）", async () => {
    expect((await getRemaining(pool, "qian", s("d-day"), dec))).toMatchObject({ remaining: 10, period: "day", priceSen: null });
    for (let i = 0; i < 10; i++) await consume(pool, "qian", s("d-day"), `q${i}`, {}, dec);
    await expect(consume(pool, "qian", s("d-day"), "q10", {}, dec)).rejects.toBeInstanceOf(QuotaExceededError);
    expect((await getRemaining(pool, "qian", s("d-day"), new Date("2026-12-15T16:05:00Z"))).remaining).toBe(10);
  });

  test("並發 20 個請求只成功 2 個", async () => {
    const results = await Promise.allSettled(
      Array.from({ length: 20 }, (_, i) => consume(pool, "bazi", s("d-par"), `p${i}`, {}, dec)),
    );
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(2);
    const { rows } = await pool.query("select count from public.usage_counters where subject_hash = 'd-par'");
    expect(rows[0].count).toBe(2);
  });

  test("並發送出同一結果只扣 1 次", async () => {
    const results = await Promise.all(
      Array.from({ length: 8 }, () => consume(pool, "jiaobei", s("d-dup"), "same", {}, dec)),
    );
    expect(results.filter((r) => r.charged)).toHaveLength(1);
    expect(new Set(results.map((r) => r.readingId)).size).toBe(1);
  });

  test("清 cookie 換新裝置，同一 IP 每月最多 20 次", async () => {
    for (let i = 0; i < 10; i++) {
      await consume(pool, "bazi", s(`fresh-${i}`, "ip-x"), "a", {}, dec);
      await consume(pool, "bazi", s(`fresh-${i}`, "ip-x"), "b", {}, dec);
    }
    await expect(consume(pool, "bazi", s("fresh-11", "ip-x"), "a", {}, dec)).rejects.toMatchObject({ scope: "ip" });
    // IP 超限時，新裝置的計數也要回滾
    const { rows } = await pool.query("select 1 from public.usage_counters where subject_hash = 'fresh-11'");
    expect(rows).toHaveLength(0);
    expect((await getRemaining(pool, "bazi", s("fresh-12", "ip-x"), dec)).remaining).toBe(0);
  });

  test("跨月按吉隆坡時間重置", async () => {
    // 2026-12-31 23:30 吉隆坡 = 15:30 UTC，仍是 12 月
    const lastNight = new Date("2026-12-31T15:30:00Z");
    // 2027-01-01 00:10 吉隆坡 = 2026-12-31 16:10 UTC，已是 1 月
    const newMonth = new Date("2026-12-31T16:10:00Z");
    await consume(pool, "bazi", s("d-m"), "a", {}, lastNight);
    await consume(pool, "bazi", s("d-m"), "b", {}, lastNight);
    await expect(consume(pool, "bazi", s("d-m"), "c", {}, lastNight)).rejects.toBeInstanceOf(QuotaExceededError);
    expect((await getRemaining(pool, "bazi", s("d-m"), newMonth)).remaining).toBe(2);
    await consume(pool, "bazi", s("d-m"), "c", {}, newMonth);
  });

  test("後台改次數設定立即生效", async () => {
    await pool.query("update public.quota_rules set device_limit = 5 where bucket = 'chart'");
    try {
      expect((await getRemaining(pool, "bazi", s("d-set"), dec)).remaining).toBe(5);
    } finally {
      await pool.query("update public.quota_rules set device_limit = 2 where bucket = 'chart'");
    }
  });
});
