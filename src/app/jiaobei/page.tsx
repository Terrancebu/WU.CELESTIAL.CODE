import type { Metadata } from "next";
import { JiaobeiFlow } from "@/components/jiaobei/jiaobei-flow";
import { SectionHead } from "@/components/section-head";

export const metadata: Metadata = {
  title: "茭杯",
  description: "心裡有一件事拿不定主意，擲茭問一下可不可以。聖茭、笑茭、陰茭各有說法。",
};

export default function JiaobeiPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 pt-6">
      <SectionHead as="h1">茭杯</SectionHead>
      <p className="mt-2 mb-0 text-[15px]">一平一凸是聖茭，表示可以；兩面都平是笑茭；兩面都凸是陰茭。</p>
      <JiaobeiFlow />
    </div>
  );
}
