import type { Metadata } from "next";
import { io } from "next/cache";
import { Suspense } from "react";
import { ComingSoon, PageHead, PREVIEW, PreviewNote } from "@/components/page/page-head";
import { JiekuGame } from "@/components/jieku/jieku-game";
import { klDateKey } from "@/lib/kl-time";

export const metadata: Metadata = {
  title: "財神爺借庫",
  description: "向財神爺借庫，寫一張借庫帖，給自己一個存錢或行善的小承諾。不保證發財，不收香油錢。",
};

async function Game() {
  await io();
  return <JiekuGame today={klDateKey(new Date())} />;
}

export default function JiekuPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 pt-8 md:pt-14">
      <PageHead eyebrow="問神" title="財神爺借庫">
        把元寶放進庫房，蓋個印，寫下一個小承諾。借庫是給自己一個好開始，不保證發財，我們也不收任何香油錢。
      </PageHead>
      {PREVIEW ? (
        <>
          <PreviewNote>借庫帖的下載和次數計算還沒接上。</PreviewNote>
          <Suspense fallback={null}><Game /></Suspense>
        </>
      ) : (
        <ComingSoon title="財神爺借庫準備中">快好了。</ComingSoon>
      )}
    </div>
  );
}
