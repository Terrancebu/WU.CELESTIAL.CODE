"use client";

import { useState } from "react";
import type { LiunianResult } from "@/server/astro/liunian";
import { FLAG_ADVICE, FLAG_LABEL, type FlagCode } from "@/content/liunian-text";
import { SectionHead } from "@/components/section-head";
import { Notice } from "@/components/states/notice";

export interface LiunianResponse {
  readingId: string;
  charged: boolean;
  remaining: number;
  result: LiunianResult;
}

const LEVEL = {
  high: { label: "重點留意", dot: "bg-cinnabar", text: "text-cinnabar", ring: "border-cinnabar/50 bg-[#fbefec]" },
  mid: { label: "留意", dot: "bg-gold", text: "text-sepia", ring: "border-gold/50 bg-[#f8f1e2]" },
  calm: { label: "平穩", dot: "bg-sand", text: "text-muted", ring: "border-line bg-paper-2" },
} as const;

function Flags({ flags }: { flags: FlagCode[] }) {
  return (
    <span className="flex flex-wrap gap-1">
      {flags.map((f) => (
        <span key={f} className="rounded-full border border-line bg-paper px-2 py-0.5 text-xs text-ink-soft">{FLAG_LABEL[f]}</span>
      ))}
    </span>
  );
}

export function LiunianResultView({ data, onCleared }: { data: LiunianResponse; onCleared: () => void }) {
  const r = data.result;
  const [deleting, setDeleting] = useState<"idle" | "busy" | "error">("idle");
  const thisYear = r.nextTen[0]?.year;
  const used = new Set<FlagCode>([...r.daYun.flatMap((d) => d.caution.flatMap((c) => c.flags)), ...r.nextTen.flatMap((y) => y.flags)]);

  async function remove() {
    if (!confirm("確定刪除這次流年大運結果嗎？刪除後不能復原。")) return;
    setDeleting("busy");
    try {
      const res = await fetch(`/api/reading/${data.readingId}`, { method: "DELETE" });
      if (!res.ok && res.status !== 404) throw new Error();
      onCleared();
    } catch {
      setDeleting("error");
    }
  }

  return (
    <section aria-labelledby="ln-result-h" className="rise mt-12">
      <SectionHead id="ln-result-h">你的流年大運</SectionHead>
      <p className="mt-2 mb-0 text-sm text-muted">
        本命 {r.natal.yearGanZhi}（屬{r.natal.shengXiao}）・日柱 {r.natal.dayGanZhi}・{r.startAge.years} 歲 {r.startAge.months} 個月起運，大運{r.forward ? "順" : "逆"}行
        {!data.charged && "　（重開同一個結果，沒有再收費）"}
      </p>

      {/* 未來十年 */}
      <h3 className="mt-8 mb-3 font-serif text-lg font-semibold tracking-[2px]">未來十年</h3>
      <ol className="m-0 grid list-none grid-cols-2 gap-2 p-0 sm:grid-cols-5">
        {r.nextTen.map((y) => {
          const L = LEVEL[y.level];
          return (
            <li key={y.year} className={`rounded-xl border p-2.5 ${L.ring}`}>
              <span className="flex items-baseline justify-between">
                <strong className="font-serif text-lg">{y.year}</strong>
                <span className="text-xs text-muted">{y.age} 歲</span>
              </span>
              <span className="block font-serif text-sm text-ink-soft">{y.ganZhi}年</span>
              <span className={`mt-1 flex items-center gap-1.5 text-xs ${L.text}`}><span aria-hidden="true" className={`size-2 rounded-full ${L.dot}`} />{L.label}</span>
              {y.flags.length > 0 && <span className="mt-1 block text-[11px] leading-snug text-muted">{y.flags.map((f) => FLAG_LABEL[f]).join("、")}</span>}
            </li>
          );
        })}
      </ol>

      {/* 大運 */}
      <h3 className="mt-10 mb-1 font-serif text-lg font-semibold tracking-[2px]">一生的大運</h3>
      <p className="m-0 mb-4 text-sm text-muted">每十年換一步大運。點開每一段，看裡面要小心的年份和月份。</p>
      <ol className="m-0 grid list-none gap-3 p-0">
        {r.daYun.map((d) => {
          const now = thisYear >= d.startYear && thisYear <= d.endYear;
          const highs = d.caution.filter((c) => c.level === "high").length;
          return (
            <li key={d.startYear}>
              <details open={now} className={`group rounded-2xl border bg-paper-2 shadow-[var(--shadow-soft)] ${now ? "border-gold" : "border-line"}`}>
                <summary className="flex min-h-14 cursor-pointer items-center gap-4 px-4 py-3">
                  <span className="font-serif text-2xl font-semibold tracking-[2px]">{d.ganZhi}</span>
                  <span className="flex-1 text-sm">
                    <span className="block">{d.startAge}–{d.endAge} 歲</span>
                    <span className="block text-xs text-muted">{d.startYear}–{d.endYear}{now && <span className="ml-2 text-sepia">現在這一步</span>}</span>
                  </span>
                  <span className="text-right text-xs text-muted">
                    {d.caution.length ? <>{highs > 0 && <span className="block text-cinnabar">重點 {highs} 年</span>}留意 {d.caution.length} 年</> : "平穩"}
                  </span>
                  <span aria-hidden="true" className="text-gold transition-transform group-open:rotate-90">›</span>
                </summary>
                <div className="border-t border-line px-4 pt-3 pb-4">
                  {d.chongDay && <p className="m-0 mb-3 text-sm text-sepia">這步大運的地支沖到日支，十年裡感情、家庭的變化可能比較多，多花心思經營。</p>}
                  {d.caution.length === 0 ? (
                    <p className="m-0 text-sm text-muted">這十年沒有特別要小心的流年，按自己的節奏走就好。</p>
                  ) : (
                    <ul className="m-0 grid list-none gap-3 p-0">
                      {d.caution.map((c) => {
                        const L = LEVEL[c.level];
                        return (
                          <li key={c.year} className={`rounded-xl border p-3 ${L.ring}`}>
                            <p className="m-0 flex flex-wrap items-center gap-x-3 gap-y-1">
                              <strong className="font-serif text-base">{c.year} {c.ganZhi}年</strong>
                              <span className="text-xs text-muted">{c.age} 歲・{c.shengXiao}年</span>
                              <span className={`text-xs ${L.text}`}>{L.label}</span>
                            </p>
                            <div className="mt-1.5"><Flags flags={c.flags} /></div>
                            {c.months.length > 0 && (
                              <p className="m-0 mt-2 text-sm">
                                <span className="text-muted">要小心的月份：</span>
                                {c.months.map((m, i) => (
                                  <span key={m.name}>
                                    {i > 0 && "；"}
                                    農曆{m.name}（{m.ganZhi}，約陽曆{m.span}，{m.reasons.join("、")}）
                                  </span>
                                ))}
                              </p>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </details>
            </li>
          );
        })}
      </ol>

      {/* 注意事項 */}
      <h3 className="mt-10 mb-3 font-serif text-lg font-semibold tracking-[2px]">注意事項</h3>
      <dl className="m-0 grid gap-3 md:grid-cols-2">
        {(Object.keys(FLAG_ADVICE) as FlagCode[]).filter((f) => used.has(f)).map((f) => (
          <div key={f} className="panel p-4">
            <dt className="font-serif font-semibold">{FLAG_LABEL[f]}<span className="ml-2 text-xs font-normal text-muted">{FLAG_ADVICE[f].area}</span></dt>
            <dd className="m-0 mt-1 text-sm text-ink-soft">{FLAG_ADVICE[f].text}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 text-sm text-muted">
        {r.notes.map((n) => <p key={n} className="m-0">{n}</p>)}
        <p className="m-0 mt-2">以上是民俗命理的說法，僅供娛樂與參考。健康、法律、錢財的決定，請找醫生、律師或理財專業人士。</p>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" onClick={remove} disabled={deleting === "busy"} className="btn-ghost">{deleting === "busy" ? "刪除中……" : "刪除這次結果"}</button>
      </div>
      {deleting === "error" && <Notice tone="error" title="暫時刪不了，等一下再試。" />}
    </section>
  );
}
