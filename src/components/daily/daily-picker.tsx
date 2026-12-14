"use client";

import { useState } from "react";

const ZODIAC = ["鼠", "牛", "虎", "兔", "龍", "蛇", "馬", "羊", "猴", "雞", "狗", "豬"];
const ASPECTS = ["事業", "財運", "感情", "身心"];

export function DailyPicker() {
  const [pick, setPick] = useState<number | null>(null);
  return (
    <>
      <fieldset className="mt-6 border-0 p-0">
        <legend className="mb-2 p-0 text-sm text-muted">你屬什麼？</legend>
        <div className="grid grid-cols-6 gap-2 md:grid-cols-12">
          {ZODIAC.map((z, i) => (
            <label key={z} className={`grid aspect-square min-h-11 cursor-pointer place-items-center rounded-xl border font-serif text-xl transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-gold ${pick === i ? "border-cinnabar bg-cinnabar text-[#fff8ec]" : "border-line bg-paper-2 hover:border-gold/60"}`}>
              <input type="radio" name="zodiac" className="sr-only" checked={pick === i} onChange={() => setPick(i)} />
              {z}
            </label>
          ))}
        </div>
      </fieldset>
      <div aria-live="polite">
        {pick === null ? (
          <p className="mt-6 text-center text-sm text-muted">選一個生肖，就會看到今天的運勢。</p>
        ) : (
          <section className="rise mt-6" aria-label={`屬${ZODIAC[pick]}的今日運勢`}>
            <div className="grid gap-3 md:grid-cols-2">
              {ASPECTS.map((a) => (
                <div key={a} className="rounded-2xl border border-line bg-paper-2 p-5">
                  <h2 className="m-0 font-serif text-lg font-semibold">{a}</h2>
                  <div className="mt-3 space-y-2" aria-hidden="true">
                    <span className="block h-2.5 w-full rounded bg-sand/70" />
                    <span className="block h-2.5 w-3/4 rounded bg-sand/70" />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-3 rounded-2xl bg-ink p-5 text-[#f3ecdf]">
              <p className="eyebrow m-0 text-gold-soft">今天做一件小事</p>
              <span aria-hidden="true" className="mt-3 block h-2.5 w-2/3 rounded bg-white/20" />
            </div>
          </section>
        )}
      </div>
    </>
  );
}
