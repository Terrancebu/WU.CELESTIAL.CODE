import "server-only";
import type { Pool } from "pg";
import { QIAN_SET } from "@/content/qian/guandi100";
import { QuotaExceededError, type Subject } from "@/server/quota/store";
import { drawStick, rollJiao, type Jiao } from "./random";

export interface Attempt {
  number: number;
  jiao: Jiao;
}

export class QianSessionError extends Error {
  constructor(public code: "NOT_FOUND" | "TOO_MANY") {
    super(code);
  }
}

export async function startSession(pool: Pool, s: Subject): Promise<string> {
  const { rows } = await pool.query("insert into public.qian_sessions (subject_key) values ($1) returning id", [`d:${s.deviceHash}`]);
  return rows[0].id;
}

/**
 * 搖一次籤並擲茭。籤號與茭杯都由伺服器決定。
 * 擲到聖茭才扣次（同一交易內呼叫 consume_quota）；非聖茭不扣，可以再搖。
 */
export async function drawOnce(pool: Pool, s: Subject, sessionId: string, now?: Date) {
  const client = await pool.connect();
  try {
    await client.query("begin");
    const { rows } = await client.query(
      "select id, attempts, status, reading_id from public.qian_sessions where id = $1 and subject_key = $2 for update",
      [sessionId, `d:${s.deviceHash}`],
    );
    if (!rows.length) throw new QianSessionError("NOT_FOUND");
    const session = rows[0];
    const attempts: Attempt[] = session.attempts;
    if (session.status === "done") {
      await client.query("commit");
      const last = attempts[attempts.length - 1];
      return { ...last, done: true, readingId: session.reading_id as string, charged: false, attemptNo: attempts.length };
    }
    const max = (await client.query("select public.setting_int('qian.max_attempts') as m")).rows[0].m as number;
    if (attempts.length >= max) {
      await client.query("update public.qian_sessions set status = 'abandoned' where id = $1", [sessionId]);
      await client.query("commit");
      throw new QianSessionError("TOO_MANY");
    }

    const attempt: Attempt = { number: drawStick(QIAN_SET.count), jiao: rollJiao() };
    const all = [...attempts, attempt];
    let readingId: string | null = null;
    let charged = false;
    if (attempt.jiao === "sheng") {
      await client.query("savepoint consume");
      try {
        const r = await client.query(
          "select reading_id, charged from public.consume_quota('qian', $1, $2, $3, $4, coalesce($5::timestamptz, now()))",
          [s.deviceHash, s.ipHash, `session:${sessionId}`, JSON.stringify({ set: QIAN_SET.code, number: attempt.number, attempts: all.length }), now ?? null],
        );
        readingId = r.rows[0].reading_id;
        charged = r.rows[0].charged;
      } catch (e) {
        await client.query("rollback");
        const msg = (e as Error).message;
        if (msg.includes("QUOTA_DEVICE")) throw new QuotaExceededError("device");
        if (msg.includes("QUOTA_IP")) throw new QuotaExceededError("ip");
        throw e;
      }
      await client.query("update public.qian_sessions set attempts = $2, status = 'done', reading_id = $3 where id = $1", [sessionId, JSON.stringify(all), readingId]);
    } else {
      await client.query("update public.qian_sessions set attempts = $2 where id = $1", [sessionId, JSON.stringify(all)]);
    }
    await client.query("commit");
    return { ...attempt, done: attempt.jiao === "sheng", readingId, charged, attemptNo: all.length };
  } catch (e) {
    await client.query("rollback").catch(() => {});
    throw e;
  } finally {
    client.release();
  }
}
