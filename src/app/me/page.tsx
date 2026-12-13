import type { Metadata } from "next";
import Link from "next/link";
import { ComingSoon, PageHead, PREVIEW, PreviewNote } from "@/components/page/page-head";

export const metadata: Metadata = { title: "我的紀錄", description: "登入後可以回看和刪除自己的排盤、求籤和擲茭紀錄。", robots: { index: false } };

const TABS = ["全部", "八字", "求籤", "擲茭", "紫微", "求字", "借庫"];
const SAMPLE: [string, string, string][] = [
  ["12月13日", "求籤", "關帝靈籤 第二十七籤"],
  ["12月11日", "擲茭", "聖茭"],
  ["12月02日", "八字", "日主 甲木"],
];

export default function MePage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-8 md:pt-14">
      <PageHead eyebrow="紀錄" title="我的紀錄">只有你看得到。每一筆都可以刪除，出生資料也可以一鍵清掉。</PageHead>
      {!PREVIEW ? (
        <ComingSoon title="紀錄功能準備中"><Link href="/pricing" className="underline underline-offset-4">看收費說明</Link></ComingSoon>
      ) : (
        <>
          <PreviewNote>下面三筆是假的紀錄。</PreviewNote>
          <nav aria-label="紀錄分類" className="mt-6 -mx-4 overflow-x-auto px-4">
            <ul className="m-0 flex list-none gap-2 p-0">
              {TABS.map((t, i) => (
                <li key={t}><button type="button" aria-pressed={i === 0} className={`chip whitespace-nowrap ${i === 0 ? "border-ink bg-ink text-paper" : ""}`}>{t}</button></li>
              ))}
            </ul>
          </nav>
          <ul className="mt-5 mb-0 list-none rounded-2xl border border-line bg-paper-2 p-0">
            {SAMPLE.map(([d, k, t]) => (
              <li key={t} className="flex min-h-16 items-center gap-4 border-b border-line px-4 last:border-0">
                <span className="w-16 shrink-0 text-xs text-sepia">{d}</span>
                <span className="flex-1"><span className="mr-2 rounded-full bg-paper-3 px-2 py-0.5 text-xs">{k}</span><span className="font-serif">{t}</span></span>
                <button type="button" className="min-h-11 text-sm text-muted underline underline-offset-4">刪除</button>
              </li>
            ))}
          </ul>
          <section className="mt-8 rounded-2xl border border-cinnabar/30 bg-[#fbefec] p-5">
            <h2 className="m-0 font-serif text-lg font-semibold">刪除出生資料</h2>
            <p className="mt-1 mb-3 text-sm text-ink-soft">會清掉你存過的所有出生日期和時間，排過的盤也一起刪除。刪了不能復原。</p>
            <button type="button" className="btn-ghost border-cinnabar/50 text-cinnabar">全部刪除</button>
          </section>
          <p className="mt-6 text-center text-sm text-muted">還沒有紀錄的時候會顯示：「這裡還空空的。去<Link href="/qian" className="underline underline-offset-4">求一支籤</Link>吧。」</p>
        </>
      )}
    </div>
  );
}
