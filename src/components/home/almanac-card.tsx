import { io } from "next/cache";
import { almanacFor } from "@/server/almanac";

/** 今日黃曆：按吉隆坡日期計算，每次請求即時產生 */
export async function AlmanacCard() {
  await io();
  const a = almanacFor(new Date());
  return (
    <section aria-labelledby="almanac-h" className="self-start border-2 border-ink">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 bg-ink px-2.5 py-1.5 text-paper">
        <h2 id="almanac-h" className="m-0 font-serif text-[15px] tracking-[4px]">今日黃曆</h2>
        <span className="text-[13px]">{a.solarLabel} {a.weekday}</span>
      </div>
      <div className="grid grid-cols-[72px_minmax(0,1fr)] md:grid-cols-[96px_minmax(0,1fr)]">
        <div className="flex justify-center border-r border-ink py-3">
          <p className="m-0 font-serif text-[40px] leading-none font-black tracking-[6px] text-cinnabar [writing-mode:vertical-rl] md:text-[52px]">
            {a.lunarMonthDay}
          </p>
        </div>
        <div>
          <p className="m-0 border-b border-rule px-3 py-2 font-serif text-[17px] font-bold">{a.ganzhi}</p>
          <dl className="m-0 grid grid-cols-[auto_minmax(0,1fr)] gap-x-2.5 border-b border-rule px-3 py-2 text-sm">
            <dt className="text-muted">生肖</dt>
            <dd className="m-0">{a.zodiac}年，今日{a.chong}，煞{a.sha}</dd>
            <dt className="text-muted">節氣</dt>
            <dd className="m-0">{a.jieqiLine}</dd>
          </dl>
          <div className="grid grid-cols-2">
            <div className="border-r border-rule px-2.5 py-2">
              <p className="m-0 mb-1"><span className="inline-flex size-[26px] items-center justify-center bg-cinnabar font-serif font-black text-paper">宜</span></p>
              <YiJi items={a.yi} />
            </div>
            <div className="px-2.5 py-2">
              <p className="m-0 mb-1"><span className="inline-flex size-[26px] items-center justify-center border-[1.5px] border-ink font-serif font-black">忌</span></p>
              <YiJi items={a.ji} />
            </div>
          </div>
        </div>
      </div>
      <p className="m-0 border-t border-ink px-3 py-2 text-[15px]">{a.advice}</p>
    </section>
  );
}

function YiJi({ items }: { items: string[] }) {
  if (!items.length) return <p className="m-0 text-sm text-muted">諸事不宜</p>;
  const shown = items.slice(0, 6);
  return (
    <>
      <ul className="m-0 flex list-none flex-wrap gap-x-3 p-0 text-sm leading-[1.9]" aria-label={`共 ${items.length} 項`}>
        {shown.map((x) => <li key={x}>{x}</li>)}
      </ul>
      {items.length > shown.length && (
        <details className="text-sm">
          <summary className="min-h-11 content-center text-muted underline underline-offset-4">還有 {items.length - shown.length} 項</summary>
          <p className="m-0">{items.slice(6).join("、")}</p>
        </details>
      )}
    </>
  );
}

export function AlmanacSkeleton() {
  return (
    <section aria-label="今日黃曆載入中" className="border-2 border-ink">
      <div className="bg-ink px-2.5 py-1.5 font-serif text-[15px] tracking-[4px] text-paper">今日黃曆</div>
      <p className="m-0 px-3 py-16 text-center text-muted">翻黃曆中……</p>
    </section>
  );
}
