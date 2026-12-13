import type { Metadata } from "next";
import { JiaobeiFlow } from "@/components/jiaobei/jiaobei-flow";
import { PageHead } from "@/components/page/page-head";

export const metadata: Metadata = {
  title: "茭杯",
  description: "心裡有一件事拿不定主意，擲茭問一下可不可以。聖茭、笑茭、陰茭各有說法。",
};

export default function JiaobeiPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 pt-8 md:pt-14">
      <PageHead eyebrow="問神" title="擲茭">一平一凸是聖茭，表示可以；兩面都平是笑茭；兩面都凸是陰茭。</PageHead>
      <JiaobeiFlow />
    </div>
  );
}
