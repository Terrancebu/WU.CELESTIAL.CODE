import "server-only";
import { createHmac } from "node:crypto";

/** 把輸入變成不可逆的指紋，用來判斷「同一結果」，資料庫不存原始輸入 */
export function fingerprint(feature: string, input: unknown): string {
  const secret = process.env.IP_HASH_SECRET ?? "";
  return createHmac("sha256", secret).update(`${feature}:${JSON.stringify(input)}`).digest("hex");
}
