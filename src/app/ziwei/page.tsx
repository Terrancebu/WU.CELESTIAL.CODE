import type { Metadata } from "next";
import { ComingSoon, PageHead, PREVIEW, PreviewNote } from "@/components/page/page-head";

export const metadata: Metadata = {
  title: "紫微斗數",
  description: "用出生時辰排十二宮命盤，看各方面的走勢。時辰不詳時會先提醒排不準。",
};

// 命盤十二宮在 4×4 外圈的位置（地支固定：巳午未申在上排）
const RING: [string, number, number][] = [
  ["巳", 1, 1], ["午", 1, 2], ["未", 1, 3], ["申", 1, 4],
  ["辰", 2, 1], ["酉", 2, 4],
  ["卯", 3, 1], ["戌", 3, 4],
  ["寅", 4, 1], ["丑", 4, 2], ["子", 4, 3], ["亥", 4, 4],
];
const PALACES = ["命宮", "兄弟", "夫妻", "子女", "財帛", "疾厄", "遷移", "交友", "官祿", "田宅", "福德", "父母"];

export default function ZiweiPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 pt-8 md:pt-14">
      <PageHead eyebrow="排盤" title="紫微斗數">
        用出生年月日時排出十二宮命盤。紫微很看重時辰，不知道出生時辰的話排不準，我們會先跟你講清楚。
      </PageHead>
      {PREVIEW ? <ZiweiPreview /> : <ComingSoon title="紫微斗數準備中">流派設定確定後就開放。現在可以先用八字排盤。</ComingSoon>}
    </div>
  );
}

function ZiweiPreview() {
  return (
    <>
      <PreviewNote>出生資料表單會和八字共用；下面的命盤只排了宮位名稱，星曜位置用灰條代替。</PreviewNote>
      <section aria-label="命盤示意" className="mt-6 overflow-x-auto">
        <div className="grid min-w-[340px] grid-cols-4 grid-rows-4 gap-1 rounded-2xl border border-line bg-paper-2 p-1 shadow-[var(--shadow-soft)]">
          {RING.map(([zhi, r, c], i) => (
            <div key={zhi} style={{ gridRow: r, gridColumn: c }} className={`min-h-[96px] rounded-lg p-2 md:min-h-[130px] md:p-3 ${i === 0 ? "bg-[#f6e7e4]" : "bg-paper"}`}>
              <div className="flex items-start justify-between gap-1">
                <span className="space-y-1">
                  <span className="block h-2 w-10 rounded bg-sand md:w-14" />
                  <span className="block h-2 w-7 rounded bg-sand/70 md:w-10" />
                </span>
                <span className="font-serif text-xs text-sepia">{zhi}</span>
              </div>
              <p className={`mt-6 mb-0 font-serif text-sm font-semibold md:mt-12 md:text-base ${i === 0 ? "text-cinnabar" : ""}`}>{PALACES[i]}</p>
            </div>
          ))}
          <div style={{ gridRow: "2 / 4", gridColumn: "2 / 4" }} className="grid place-items-center rounded-lg bg-ink p-3 text-center text-[#f3ecdf]">
            <div>
              <p className="m-0 font-serif text-lg tracking-[4px] md:text-2xl">命盤</p>
              <p className="mt-1 mb-0 text-[11px] text-[#cfc5b3] md:text-xs">陽曆、農曆、五行局<br />會顯示在這裡</p>
            </div>
          </div>
        </div>
      </section>
      <section className="mt-8 grid gap-4 md:grid-cols-2">
        {["命宮怎樣看", "事業與財帛", "感情與家人", "要注意的地方"].map((t) => (
          <div key={t} className="rounded-2xl border border-line bg-paper-2 p-5">
            <h2 className="m-0 font-serif text-lg font-semibold">{t}</h2>
            <div className="mt-3 space-y-2" aria-hidden="true">
              <span className="block h-2.5 w-full rounded bg-sand/70" />
              <span className="block h-2.5 w-11/12 rounded bg-sand/70" />
              <span className="block h-2.5 w-2/3 rounded bg-sand/70" />
            </div>
          </div>
        ))}
      </section>
      <p className="mt-4 text-sm text-muted">時辰不詳時：命盤不排，只顯示「時辰不詳，紫微斗數排不準」的說明，並建議改用八字。</p>
    </>
  );
}
