import { SectionHead } from "@/components/section-head";

const STEPS: [string, string][] = [
  ["說出心事", "一句話就夠，不用寫名字。"],
  ["照著儀式走", "搖籤、擲茭，或者填生辰。"],
  ["看結果，慢慢想", "結果是一個參考，怎樣做還是你決定。"],
];
const NUM = ["一", "二", "三"];

export function Steps() {
  return (
    <section aria-labelledby="steps-h">
      <SectionHead id="steps-h" eyebrow="三步">怎樣進行</SectionHead>
      <ol className="relative mt-6 mb-0 grid list-none gap-6 p-0 md:grid-cols-3 md:gap-10">
        <span aria-hidden="true" className="absolute top-4 bottom-4 left-[17px] border-l border-dashed border-gold-soft md:top-[17px] md:right-[calc(33%-17px)] md:bottom-auto md:left-[17px] md:border-t md:border-l-0" />
        {STEPS.map(([t, d], i) => (
          <li key={t} className="reveal relative flex gap-4 md:block" style={{ transitionDelay: `${i * 100}ms` }}>
            <span aria-hidden="true" className={`relative grid size-[34px] shrink-0 place-items-center rounded-full font-serif ${i === 2 ? "bg-cinnabar text-[#fff8ec]" : "border border-gold bg-paper text-gold"}`}>{NUM[i]}</span>
            <div className="md:mt-3">
              <p className="m-0 font-medium">{t}</p>
              <p className="m-0 text-sm text-muted">{d}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
