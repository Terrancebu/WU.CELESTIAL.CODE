"use client";

import Link from "next/link";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto max-w-2xl px-4 pt-10 text-center">
      <h1 className="font-serif text-3xl font-black">系統打了個盹</h1>
      <p>這一頁出了點問題。你的次數沒有被扣，等一下再試就好。</p>
      <div className="mt-6 grid gap-2 sm:grid-cols-2">
        <button type="button" onClick={reset} className="min-h-12 bg-cinnabar font-serif text-lg font-bold tracking-[4px] text-paper-2">再試一次</button>
        <Link href="/" className="inline-flex min-h-12 items-center justify-center border-[1.5px] border-ink no-underline">回首頁</Link>
      </div>
      {error.digest && <p className="mt-6 text-xs text-muted">聯絡我們時可以附上這個參考編號：{error.digest}</p>}
    </div>
  );
}
