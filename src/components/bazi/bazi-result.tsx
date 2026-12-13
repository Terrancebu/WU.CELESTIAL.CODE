"use client";

import { useState } from "react";
import type { BaziResponse } from "./bazi-form";
import type { Pillar, WuXing } from "@/server/astro/bazi";
import { SectionHead } from "@/components/section-head";
import { Notice } from "@/components/states/notice";

const ORDER = [
  ["year", "年柱"],
  ["month", "月柱"],
  ["day", "日柱"],
  ["hour", "時柱"],
] as const;
const ELEMENTS: WuXing[] = ["木", "火", "土", "金", "水"];

export function BaziResult({ data, onCleared }: { data: BaziResponse; onCleared: () => void }) {
  const { chart, sections } = data;
  const [deleting, setDeleting] = useState<"idle" | "busy" | "error">("idle");
  const max = Math.max(1, ...Object.values(chart.wuXingCount));

  async function remove() {
    if (!confirm("確定刪除這次排盤結果嗎？刪除後不能復原。")) return;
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
    <section aria-labelledby="bazi-result-h" className="rise mt-12">
      <SectionHead id="bazi-result-h">你的八字</SectionHead>
      <p className="mt-2 mb-0 text-sm text-muted">
        {chart.solarDate}　農曆{chart.lunarDate.replace(/^.+?年/, "")}
        {!data.charged && "　（重開同一個結果，沒有再扣次數）"}
      </p>

      <table className="mt-4 w-full table-fixed border-separate border-spacing-0 overflow-hidden rounded-2xl border border-line bg-paper-2 text-center shadow-[var(--shadow-soft)]">
        <caption className="sr-only">四柱：年、月、日、時</caption>
        <thead>
          <tr>
            {ORDER.map(([, label]) => (
              <th key={label} scope="col" className="bg-ink py-2 text-sm font-normal tracking-[4px] text-paper">{label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            {ORDER.map(([k]) => {
              const p = chart.pillars[k] as Pillar | null;
              return (
                <td key={k} className="border-l border-line py-3 align-top first:border-l-0">
                  {p ? (
                    <>
                      <span className="block text-xs text-muted">{k === "day" ? "日主" : p.shiShenGan}</span>
                      <span className={`block font-serif text-3xl font-semibold ${k === "day" ? "text-cinnabar" : ""}`}>{p.gan}</span>
                      <span className="block font-serif text-3xl font-semibold">{p.zhi}</span>
                      <span className="mt-1 block text-xs text-muted">{p.ganWuXing}{p.zhiWuXing}・{p.naYin}</span>
                    </>
                  ) : (
                    <span className="block py-6 text-muted" aria-label="時辰不詳，不排時柱">—</span>
                  )}
                </td>
              );
            })}
          </tr>
        </tbody>
      </table>

      <h3 className="mt-6 mb-2 font-serif text-lg font-semibold">五行分布</h3>
      <ul className="m-0 grid list-none gap-1.5 p-0">
        {ELEMENTS.map((e) => (
          <li key={e} className="grid grid-cols-[2em_minmax(0,1fr)_2em] items-center gap-2 text-sm">
            <span className="font-serif font-bold">{e}</span>
            <span className="h-2.5 overflow-hidden rounded-full bg-sand/60" aria-hidden="true">
              <span className="block h-full rounded-full bg-gradient-to-r from-ink-soft to-ink" style={{ width: `${(chart.wuXingCount[e] / max) * 100}%` }} />
            </span>
            <span>{chart.wuXingCount[e]}</span>
          </li>
        ))}
      </ul>

      {chart.notes.length > 0 && (
        <ul className="mt-4 mb-0 list-none border-l-2 border-gold p-0 pl-3 text-sm">
          {chart.notes.map((n) => <li key={n}>{n}</li>)}
        </ul>
      )}

      <div className="mt-6 grid gap-5">
        {sections.map((s) => (
          <div key={s.title}>
            <h3 className="m-0 font-serif text-lg font-semibold">{s.title}</h3>
            <p className="mt-1 mb-0 whitespace-pre-line">{s.body}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-2 sm:grid-cols-2">
        <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="btn-ghost">
          改資料再排
        </button>
        <button type="button" onClick={remove} disabled={deleting === "busy"} className="btn-ghost border-cinnabar/50 text-cinnabar disabled:opacity-60">
          {deleting === "busy" ? "刪除中……" : "刪除這次結果和出生資料"}
        </button>
      </div>
      {deleting === "error" && <Notice tone="error" title="暫時刪不了，等一下再試。" />}
    </section>
  );
}
