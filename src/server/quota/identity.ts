import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { DEMO } from "@/lib/demo";

/** 匿名裝置 ID：<uuid>.<hmac>，存在 HttpOnly 簽名 cookie */
export const DEVICE_COOKIE = "wu_did";

function secret(name: string): string {
  const v = process.env[name];
  // 預覽模式不存任何資料，用固定值即可；正式站沒設會直接報錯
  if (DEMO && (!v || v.length < 32)) return `demo-only-${name}-not-for-production`;
  if (!v || v.length < 32) throw new Error(`${name} 未設定或太短（至少 32 字元）`);
  return v;
}

function sign(value: string): string {
  return createHmac("sha256", secret("DEVICE_COOKIE_SECRET")).update(value).digest("base64url");
}

export function newDeviceCookie(): { id: string; cookie: string } {
  const id = randomUUID();
  return { id, cookie: `${id}.${sign(id)}` };
}

/** 驗證 cookie，回傳裝置 ID；被竄改或格式不對時回傳 null */
export function verifyDeviceCookie(cookie: string | undefined): string | null {
  if (!cookie) return null;
  const dot = cookie.lastIndexOf(".");
  if (dot < 0) return null;
  const id = cookie.slice(0, dot);
  const sig = cookie.slice(dot + 1);
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  const expected = Buffer.from(sign(id));
  const got = Buffer.from(sig);
  if (expected.length !== got.length || !timingSafeEqual(expected, got)) return null;
  return id;
}

/** 裝置 ID 入庫前再雜湊一次，資料庫裡看不到原始 cookie 值 */
export function hashDevice(id: string): string {
  return createHmac("sha256", secret("IP_HASH_SECRET")).update(`device:${id}`).digest("hex");
}

/** IPv4 原樣；IPv6 取前 64 位元（/64） */
export function normalizeIp(raw: string): string | null {
  let ip = raw.trim();
  if (!ip) return null;
  if (ip.startsWith("::ffff:") && ip.includes(".")) ip = ip.slice(7);
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(ip)) return ip;
  if (!ip.includes(":")) return null;
  ip = ip.split("%")[0];
  const [head, tail = ""] = ip.split("::");
  const h = head ? head.split(":") : [];
  const t = ip.includes("::") && tail ? tail.split(":") : [];
  const fill = ip.includes("::") ? Array(8 - h.length - t.length).fill("0") : [];
  const groups = [...h, ...fill, ...t];
  if (groups.length !== 8 || groups.some((g) => !/^[0-9a-f]{1,4}$/i.test(g))) return null;
  return groups.slice(0, 4).map((g) => parseInt(g, 16).toString(16)).join(":") + "::/64";
}

export function hashIp(normalized: string): string {
  return createHmac("sha256", secret("IP_HASH_SECRET")).update(`ip:${normalized}`).digest("hex");
}

/**
 * 只信任部署平台提供的客戶端 IP 標頭（由 CLIENT_IP_HEADER 指定，例如 Vercel 的
 * x-vercel-forwarded-for、Cloudflare 的 cf-connecting-ip）。未設定時不使用 IP 限制。
 */
export function clientIpFromHeaders(headers: Headers): string | null {
  const name = process.env.CLIENT_IP_HEADER;
  if (!name) return null;
  const raw = headers.get(name);
  if (!raw) return null;
  return normalizeIp(raw.split(",")[0]);
}
