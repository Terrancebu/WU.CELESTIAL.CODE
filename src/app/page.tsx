import { Suspense } from "react";
import { AlmanacCard, AlmanacSkeleton } from "@/components/home/almanac-card";
import { AskBox } from "@/components/home/ask-box";
import { FeatureList } from "@/components/home/feature-list";
import { Plans } from "@/components/home/plans";
import { Faq } from "@/components/home/faq";

export default function Home() {
  return (
    <div className="mx-auto max-w-5xl px-4">
      <h1 className="sr-only">巫·天機序：今日黃曆與民俗命理</h1>
      <div className="mt-4 grid gap-8 lg:mt-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-10">
        <Suspense fallback={<AlmanacSkeleton />}>
          <AlmanacCard />
        </Suspense>
        <AskBox />
      </div>
      <div className="mt-10 grid gap-10">
        <FeatureList />
        <div className="grid gap-10 lg:grid-cols-2">
          <Plans />
          <Faq />
        </div>
      </div>
    </div>
  );
}
