import { io } from "next/cache";
import { almanacFor } from "@/server/almanac";

/** 今日黃曆：按吉隆坡日期計算，每次請求即時產生 */
export async function AlmanacCard({ layout = "card" }: { layout?: "card" | "wide" } = {}) {
  await io();
  const a = almanacFor(new Date());
  const [, month = "", day = ""] = a.solarLabel.match(/(\d+)月(\d+)日/) ?? [];
  const wide = layout === "wide";
  return (
    <section aria-labelledby="almanac-h" className={`reveal self-start rounded-2xl bg-ink p-5 text-[#f3ecdf] shadow-[var(--shadow-lift)] md:p-7 ${wide ? "md:grid md:grid-cols-[auto_minmax(0,1fr)_minmax(0,1.2fr)] md:items-center md:gap-10" : ""}`}>
      <div>
        <h2 id="almanac-h" className="m-0 text-xs font-normal tracking-[6px] text-gold-soft">今日黃曆 · 吉隆坡時間</h2>
        <div className="mt-3 flex items-center gap-4">
          <p className="m-0 font-serif text-[52px] leading-none font-black md:text-[64px]" aria-label={a.solarLabel}>{day || a.solarLabel}</p>
          <p className="m-0 text-sm leading-relaxed">
            {month && <>{month} 月 · </>}{a.weekday}
            <br />
            <span className="font-serif text-base">農曆{a.lunarMonthDay}</span>
          </p>
        </div>
      </div>
      <div className={wide ? "md:border-l md:border-white/10 md:pl-10" : ""}>
        <p className="mt-3 mb-0 text-[13px] text-[#cfc5b3] md:mt-0">{a.ganzhi} · {a.zodiac}年 · 今日{a.chong}，煞{a.sha}</p>
        <p className="m-0 text-[13px] text-[#cfc5b3]">{a.jieqiLine}</p>
        <div className="mt-3 grid gap-1 text-sm">
          <YiJi label="宜" items={a.yi} tone="text-[#ee9c8f]" />
          <YiJi label="忌" items={a.ji} tone="text-[#b3a99a]" />
        </div>
      </div>
      <p className={`mt-4 mb-0 border-t border-white/15 pt-3 text-[15px] ${wide ? "md:mt-0 md:border-t-0 md:border-l md:border-white/10 md:pt-0 md:pl-10 md:font-serif md:text-lg md:leading-relaxed" : ""}`}>{a.advice}</p>
    </section>
  );
}

function YiJi({ label, items, tone }: { label: string; items: string[]; tone: string }) {
  const shown = items.slice(0, 5);
  return (
    <div className="grid grid-cols-[1.6em_minmax(0,1fr)] items-baseline gap-x-2">
      <span className={`font-serif font-black ${tone}`}>{label}</span>
      {items.length ? (
        <div>
          <span>{shown.join("　")}</span>
          {items.length > shown.length && (
            <details className="inline">
              <summary className="ml-2 inline-flex min-h-11 items-center text-[#cfc5b3] underline underline-offset-4">還有 {items.length - shown.length} 項</summary>
              <span className="block">{items.slice(5).join("　")}</span>
            </details>
          )}
        </div>
      ) : (
        <span className="text-[#cfc5b3]">諸事不宜</span>
      )}
    </div>
  );
}

export function AlmanacSkeleton() {
  return (
    <section aria-label="今日黃曆載入中" className="self-start rounded-2xl bg-ink p-5 text-[#f3ecdf]">
      <p className="m-0 text-xs tracking-[6px] text-gold-soft">今日黃曆</p>
      <p className="m-0 py-12 text-center text-[#cfc5b3]">翻黃曆中……</p>
    </section>
  );
}
