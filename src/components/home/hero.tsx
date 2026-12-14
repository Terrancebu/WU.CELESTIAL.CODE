import { Suspense } from "react";
import { AlmanacCard, AlmanacSkeleton } from "@/components/home/almanac-card";
import { AskBox } from "@/components/home/ask-box";
import { QianSlips } from "@/components/home/qian-slips";
import { CharReveal, InkLandscape } from "@/components/ink/ink-landscape";
import { TempleRoof, XiangYun } from "@/components/ink/xiangyun";

export function Hero() {
  return (
    <section className="relative overflow-hidden pb-6">
      {/* 墨跡字用的濾鏡 */}
      <svg aria-hidden="true" width="0" height="0" className="absolute">
        <filter id="ink-rough">
          <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="1.4" />
        </filter>
      </svg>

      {/* 背景：遠山、廟頂、祥雲 */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <InkLandscape className="absolute inset-x-0 top-[40px] h-[340px] w-full md:hidden" />
        <InkLandscape wide className="absolute inset-x-0 top-0 hidden h-[760px] w-full md:block" />
        <TempleRoof className="ink-layer absolute top-[160px] left-[10px] w-[54px] md:top-[150px] md:right-[9%] md:left-auto md:w-[110px]" />
        <XiangYun className="drift absolute top-[300px] -left-10 w-[170px] opacity-70 md:top-[420px] md:-left-6 md:w-[300px]" style={{ ["--drift" as string]: "30px" }} />
        <XiangYun className="drift absolute top-[560px] -right-12 hidden w-[260px] opacity-60 md:block" style={{ ["--drift" as string]: "-26px", animationDuration: "24s" }} />
      </div>

      <div className="relative mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] gap-8 px-4 pt-8 md:px-8 md:pt-16 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-12 lg:px-12">
        <div className="text-center">
          <p className="rise m-0 text-xs tracking-[8px] text-gold md:text-sm">求籤 · 擲茭 · 排八字</p>
          <h1 className="mt-3 mb-0 font-serif text-[34px] leading-[1.3] font-black tracking-[3px] md:text-[56px] md:tracking-[6px]">
            <CharReveal text={"心裡有事，"} />
            <span className="text-gold"><CharReveal text={"問天機"} delay={520} /></span>
          </h1>
          <p className="rise mt-3 mb-0 flex items-center justify-center gap-3 font-serif text-[15px] font-semibold tracking-[6px] text-cinnabar md:text-lg" style={{ animationDelay: "400ms" }}>
            <span aria-hidden="true" className="h-px w-8 bg-cinnabar/50 md:w-16" />天機有跡 · 萬象有序<span aria-hidden="true" className="h-px w-8 bg-cinnabar/50 md:w-16" />
          </p>
          <p className="mx-auto mt-3 mb-0 max-w-[30em] text-[15px] text-muted">一句話說出你在煩的事，再決定要排八字、求一支籤，還是擲個茭。</p>
          <QianSlips />
          <AskBox variant="hero" />
        </div>

        <aside className="hidden lg:flex lg:flex-col lg:items-center lg:gap-6">
          <p aria-hidden="true" className="ink-text rise m-0 flex flex-row-reverse gap-5 font-serif text-[58px] leading-[1.12] font-black text-ink" style={{ animationDelay: "700ms" }}>
            <span className="[writing-mode:vertical-rl]">天機有跡</span>
            <span className="mt-16 [writing-mode:vertical-rl]">萬象有<span className="text-gold">序</span></span>
          </p>
        </aside>
      </div>

      <div className="relative mx-auto mt-10 max-w-6xl px-4 md:px-8 lg:px-12">
        <Suspense fallback={<AlmanacSkeleton />}>
          <AlmanacCard layout="wide" />
        </Suspense>
      </div>
    </section>
  );
}
