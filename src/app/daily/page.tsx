import type { Metadata } from "next";
import { ComingSoon, PageHead, PREVIEW, PreviewNote } from "@/components/page/page-head";
import { DailyPicker } from "@/components/daily/daily-picker";

export const metadata: Metadata = {
  title: "每日運勢",
  description: "按生肖看今天的事業、財運、感情和身心，附一件今天可以做的小事。每天吉隆坡時間零點更新。",
};

export default function DailyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 pt-8 md:pt-14">
      <PageHead eyebrow="每日" title="每日運勢">
        選你的生肖，看今天的四個方面，再做一件小事。內容每天吉隆坡時間零點換一次。
      </PageHead>
      {PREVIEW ? (
        <>
          <PreviewNote>運勢內容還沒寫，下面用灰條代替文字。</PreviewNote>
          <DailyPicker />
        </>
      ) : (
        <ComingSoon title="每日運勢準備中">內容寫好就開放。</ComingSoon>
      )}
    </div>
  );
}
