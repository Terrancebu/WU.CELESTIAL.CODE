import "server-only";
import { DEMO } from "@/lib/demo";

/**
 * Cloudflare Turnstile 伺服器驗證。
 * 本機開發可設 TURNSTILE_DISABLED=1 跳過；正式環境（NODE_ENV=production）一律驗證。
 */
export async function verifyTurnstile(token: string | undefined, ip: string | null): Promise<boolean> {
  if (DEMO) return true;
  if (process.env.TURNSTILE_DISABLED === "1" && process.env.NODE_ENV !== "production") return true;
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret || !token) return false;
  const body = new URLSearchParams({ secret, response: token });
  if (ip) body.set("remoteip", ip);
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body, signal: AbortSignal.timeout(5000) });
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    return false;
  }
}
