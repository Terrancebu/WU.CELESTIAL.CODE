import "server-only";
import { Pool } from "pg";

declare global {
  var __wuPool: Pool | undefined;
}

/** 伺服器端資料庫連線（Supabase 的 Postgres 連線字串，只放伺服器環境變數） */
export function db(): Pool {
  if (!globalThis.__wuPool) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL 未設定");
    globalThis.__wuPool = new Pool({ connectionString: url, max: 5 });
  }
  return globalThis.__wuPool;
}
