import { Suspense } from "react";
import { AlmanacCard, AlmanacSkeleton } from "@/components/home/almanac-card";
import { AskBox } from "@/components/home/ask-box";
import { FeatureList } from "@/components/home/feature-list";
import { Steps } from "@/components/home/steps";
import { Plans } from "@/components/home/plans";
import { Faq } from "@/components/home/faq";
import { CharReveal, InkLandscape } from "@/components/ink/ink-landscape";

export default function Home() {
  return (
    <>
      <section className="relative overflow-hidden">
        <InkLandscape className="absolute inset-x-0 top-0 h-[320px] w-full md:hidden" />
        <InkLandscape wide className="absolute inset-x-0 top-0 hidden h-[640px] w-full md:block" />
        <div className="relative mx-auto grid max-w-6xl gap-6 px-4 pt-7 pb-4 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-14 md:px-8 md:pt-20 lg:px-16">
          <div className="text-center md:text-left">
            <p className="rise m-0 font-serif text-[13px] tracking-[8px] text-sepia md:text-[15px] md:tracking-[12px]">天機有跡　萬象有序</p>
            <h1 className="mt-[112px] mb-0 font-serif text-[30px] leading-[1.35] font-semibold tracking-[2px] md:mt-5 md:text-[48px] md:tracking-[4px] lg:text-[52px]">
              <CharReveal text={"把心裡那件事，\n慢慢說出來"} />
            </h1>
            <p className="mx-auto mt-3 mb-6 max-w-[26em] text-[15px] text-muted md:mx-0 md:mb-9">
              先說你想問什麼，再幫你找合適的方法：排八字、求一支籤，或者擲個茭。
            </p>
            <AskBox />
          </div>
          <Suspense fallback={<AlmanacSkeleton />}>
            <div className="md:mx-auto md:w-full md:max-w-[560px] lg:mt-10 lg:max-w-none"><AlmanacCard /></div>
          </Suspense>
        </div>
      </section>
      <div className="mx-auto mt-14 grid max-w-6xl gap-16 px-4 md:mt-24 md:gap-24 md:px-8 lg:px-16">
        <FeatureList />
        <Steps />
        <div className="grid gap-16 lg:grid-cols-[1fr_1fr] lg:gap-12">
          <Plans />
          <Faq />
        </div>
      </div>
    </>
  );
}
