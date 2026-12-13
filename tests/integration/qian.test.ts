import { readFileSync } from "node:fs";
import { Pool } from "pg";
import { afterAll, beforeAll, beforeEach, expect, test, vi } from "vitest";

const seq: { n: number; j: "sheng" | "xiao" | "yin" }[] = [];
vi.mock("@/server/ritual/random", () => ({
  drawStick: () => seq[0]?.n ?? 1,
  rollJiao: () => seq.shift()?.j ?? "sheng",
}));

const { drawOnce, startSession, QianSessionError } = await import("@/server/ritual/qian");
const { getRemaining, QuotaExceededError } = await import("@/server/quota/store");

const pool = new Pool({ connectionString: process.env.TEST_DATABASE_URL ?? "postgresql://wu:wu@localhost/wu_test", max: 20 });
beforeAll(async () => {
  await pool.query("drop schema if exists public cascade; create schema public;");
  await pool.query(readFileSync("tests/integration/auth-stub.sql", "utf8"));
  await pool.query(readFileSync("supabase/migrations/20261213000000_init.sql", "utf8"));
});
afterAll(() => pool.end());
beforeEach(async () => {
  seq.length = 0;
  await pool.query("truncate public.usage_counters, public.readings, public.qian_sessions cascade");
});
const s = { deviceHash: "dq", ipHash: "iq" };

test("非聖茭重抽，整個流程只扣 1 次", async () => {
  seq.push({ n: 7, j: "yin" }, { n: 33, j: "xiao" }, { n: 51, j: "sheng" });
  const id = await startSession(pool, s);
  const a = await drawOnce(pool, s, id);
  const b = await drawOnce(pool, s, id);
  expect([a.done, b.done, a.charged, b.charged]).toEqual([false, false, false, false]);
  expect((await getRemaining(pool, "qian", s)).remaining).toBe(10);
  const c = await drawOnce(pool, s, id);
  expect(c).toMatchObject({ number: 51, jiao: "sheng", done: true, charged: true, attemptNo: 3 });
  expect((await getRemaining(pool, "qian", s)).remaining).toBe(9);
  // 重開同一流程不再扣
  const again = await drawOnce(pool, s, id);
  expect(again).toMatchObject({ number: 51, done: true, charged: false, readingId: c.readingId });
  expect((await getRemaining(pool, "qian", s)).remaining).toBe(9);
});

test("同一流程並發搖籤只會成功一次聖茭、扣一次", async () => {
  const id = await startSession(pool, s);
  const rs = await Promise.all(Array.from({ length: 6 }, () => drawOnce(pool, s, id)));
  expect(rs.filter((r) => r.charged)).toHaveLength(1);
  expect(new Set(rs.map((r) => r.readingId)).size).toBe(1);
});

test("別的裝置不能用這個流程", async () => {
  const id = await startSession(pool, s);
  await expect(drawOnce(pool, { deviceHash: "other", ipHash: "iq" }, id)).rejects.toBeInstanceOf(QianSessionError);
});

test("每日防濫用上限用完時聖茭不給結果，流程保持未完成", async () => {
  await pool.query("insert into public.usage_counters values ('device','dq','qian',public.kl_period('day', now()),10,now())");
  const id = await startSession(pool, s);
  await expect(drawOnce(pool, s, id)).rejects.toBeInstanceOf(QuotaExceededError);
  const { rows } = await pool.query("select status, attempts from public.qian_sessions where id = $1", [id]);
  expect(rows[0]).toEqual({ status: "open", attempts: [] });
});

test("搖太多次會結束流程", async () => {
  for (let i = 0; i < 12; i++) seq.push({ n: 1, j: "yin" });
  const id = await startSession(pool, s);
  for (let i = 0; i < 12; i++) await drawOnce(pool, s, id);
  await expect(drawOnce(pool, s, id)).rejects.toMatchObject({ code: "TOO_MANY" });
});
