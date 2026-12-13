import type { Metadata } from "next";
import { QianFlow } from "@/components/qian/qian-flow";
import { SectionHead } from "@/components/section-head";
import { Notice } from "@/components/states/notice";
import { SOURCE } from "@/content/qian/guandi100";

export const metadata: Metadata = {
  title: "求籤",
  description: "靜心寫下問題，搖籤筒、擲茭確認，再看關帝靈籤籤詩與白話解讀。",
};

export default function QianPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 pt-8 md:pt-14">
      <SectionHead as="h1" eyebrow="問神 · 關帝靈籤">求籤</SectionHead>
      <p className="mt-3 mb-0 text-[15px] text-muted">先想好一件事，搖出一支籤，再擲茭問神明是不是這一支。拿到聖茭才算數。</p>
      {SOURCE === null && process.env.NODE_ENV === "production" ? (
        <Notice title="籤詩正在校對，求籤很快開放">
          <p className="m-0">我們在核對關帝靈籤一百首的可靠版本，核對好就開放。先試試茭杯或八字排盤吧。</p>
        </Notice>
      ) : (
        <QianFlow />
      )}
    </div>
  );
}
