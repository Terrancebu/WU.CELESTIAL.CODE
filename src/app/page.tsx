import { Hero } from "@/components/home/hero";
import { FeatureList } from "@/components/home/feature-list";
import { Steps } from "@/components/home/steps";
import { Plans } from "@/components/home/plans";
import { Faq } from "@/components/home/faq";
import { XiangYun } from "@/components/ink/xiangyun";

export default function Home() {
  return (
    <>
      <Hero />
      <div className="relative mx-auto mt-16 grid max-w-6xl gap-16 px-4 md:mt-24 md:gap-24 md:px-8 lg:px-12">
        <XiangYun className="pointer-events-none absolute -top-10 right-0 w-[160px] opacity-50 md:w-[240px]" />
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
