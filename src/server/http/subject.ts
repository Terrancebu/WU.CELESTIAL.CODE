import "server-only";
import { cookies, headers } from "next/headers";
import { NextResponse } from "next/server";
import { clientIpFromHeaders, DEVICE_COOKIE, hashDevice, hashIp, newDeviceCookie, verifyDeviceCookie } from "@/server/quota/identity";
import type { Subject } from "@/server/quota/store";

export interface RequestSubject extends Subject {
  /** 新發的 cookie，回應時要寫回 */
  newCookie: string | null;
}

/** 讀取（或建立）匿名裝置身分，並取得平台提供的客戶端 IP 雜湊 */
export async function getSubject(): Promise<RequestSubject> {
  const jar = await cookies();
  let id = verifyDeviceCookie(jar.get(DEVICE_COOKIE)?.value);
  let newCookie: string | null = null;
  if (!id) {
    const c = newDeviceCookie();
    id = c.id;
    newCookie = c.cookie;
  }
  const ip = clientIpFromHeaders(await headers());
  return { deviceHash: hashDevice(id), ipHash: ip ? hashIp(ip) : null, newCookie };
}

export function withSubjectCookie<T extends NextResponse>(res: T, s: RequestSubject): T {
  if (s.newCookie) {
    res.cookies.set(DEVICE_COOKIE, s.newCookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 400,
    });
  }
  return res;
}

export type ApiError = { error: string; code: string; field?: string };

export function apiError(status: number, code: string, error: string, field?: string) {
  return NextResponse.json<ApiError>({ error, code, field }, { status });
}
