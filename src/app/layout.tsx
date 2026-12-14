import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { RevealObserver } from "@/components/ink/reveal-observer";
import { DEMO } from "@/lib/demo";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "巫·天機序｜天機有跡，萬象有序", template: "%s｜巫·天機序" },
  description: "看今日黃曆、排八字、求籤、擲茭。給馬來西亞華人的民俗命理小站，內容僅供娛樂與參考。",
  openGraph: { siteName: "巫·天機序", locale: "zh_TW", type: "website" },
  ...(DEMO ? { robots: { index: false, follow: false } } : {}),
};

export const viewport: Viewport = { themeColor: "#A8271D", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="zh-Hant-MY">
      <body className="flex min-h-dvh flex-col">
        <a href="#main" className="sr-only-focusable fixed top-2 left-2 z-50 bg-ink px-3 py-2 text-paper">跳到主要內容</a>
        {DEMO && (
          <p className="m-0 bg-ink px-4 py-1.5 text-center text-[13px] text-paper">
            預覽版：還沒接資料庫，結果照樣隨機，但不計次、不存檔，部分頁面是版面示意。
          </p>
        )}
        <SiteHeader />
        <main id="main" className="flex-1">{children}</main>
        <SiteFooter />
        <RevealObserver />
      </body>
    </html>
  );
}
