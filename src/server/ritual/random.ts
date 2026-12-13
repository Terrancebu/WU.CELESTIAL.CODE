import "server-only";
import { randomInt } from "node:crypto";

export type Jiao = "sheng" | "xiao" | "yin";

/** 茭杯：聖茭 50%、笑茭 25%、陰茭 25%，用 crypto 安全亂數 */
export function rollJiao(): Jiao {
  const n = randomInt(4);
  return n < 2 ? "sheng" : n === 2 ? "xiao" : "yin";
}

/** 抽籤號 1–count */
export function drawStick(count: number): number {
  return randomInt(1, count + 1);
}
