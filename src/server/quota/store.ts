import type { Pool, PoolClient } from "pg";

export type Feature = "bazi" | "ziwei" | "daily" | "qian" | "jiaobei" | "qiuzi" | "jieku";
export const FEATURES: Feature[] = ["bazi", "ziwei", "daily", "qian", "jiaobei", "qiuzi", "jieku"];

export class QuotaExceededError extends Error {
  constructor(public scope: "device" | "ip") {
    super(scope === "device" ? "QUOTA_DEVICE" : "QUOTA_IP");
  }
}

export interface Subject {
  deviceHash: string;
  ipHash: string | null;
}

export async function getRemaining(pool: Pool | PoolClient, feature: Feature, s: Subject, now?: Date) {
  const { rows } = await pool.query(
    "select remaining, device_limit from public.get_quota($1, $2, $3, coalesce($4::timestamptz, now()))",
    [feature, s.deviceHash, s.ipHash, now ?? null],
  );
  return { remaining: rows[0].remaining as number, limit: rows[0].device_limit as number };
}

/** 扣次並寫入結果；同一 fingerprint 重開不扣 */
export async function consume(
  pool: Pool | PoolClient,
  feature: Feature,
  s: Subject,
  fingerprint: string,
  result: unknown,
  now?: Date,
): Promise<{ readingId: string; charged: boolean }> {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const { rows } = await pool.query(
        "select reading_id, charged from public.consume_quota($1, $2, $3, $4, $5, coalesce($6::timestamptz, now()))",
        [feature, s.deviceHash, s.ipHash, fingerprint, JSON.stringify(result), now ?? null],
      );
      return { readingId: rows[0].reading_id, charged: rows[0].charged };
    } catch (e) {
      const msg = (e as Error).message;
      if (msg.includes("QUOTA_DEVICE")) throw new QuotaExceededError("device");
      if (msg.includes("QUOTA_IP")) throw new QuotaExceededError("ip");
      if (msg.includes("DUPLICATE_RESULT") && attempt === 0) continue; // 另一請求剛寫入：重試會取到既有結果
      throw e;
    }
  }
  throw new Error("consume failed");
}
