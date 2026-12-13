import type { Metadata } from "next";
import { BaziForm } from "@/components/bazi/bazi-form";
import { ComingSoon, PageHead, PREVIEW, PreviewNote } from "@/components/page/page-head";
import { PRICE_SEN, rm } from "@/lib/pricing";

export const metadata: Metadata = {
  title: "流年大運",
  description: "按出生資料排出一生的十年大運，列出要小心的流年、月份和注意事項。",
};

export default function LiunianPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-8 md:pt-14">
      <PageHead eyebrow="排盤 · 單次付費" title="流年大運">
        看一生每十年的大運，以及哪幾年、哪幾個月要比較謹慎，附上注意事項。每次 {rm(PRICE_SEN)}，看到結果才收費。
      </PageHead>
      {PREVIEW ? (
        <>
          <PreviewNote>這是預覽版：計算是真的，但不收費。正式站要付款後才會出結果。</PreviewNote>
          <BaziForm kind="liunian" />
        </>
      ) : (
        <ComingSoon title="流年大運準備中">付款功能接上後就開放，每次 {rm(PRICE_SEN)}。現在可以先用八字排盤。</ComingSoon>
      )}
    </div>
  );
}
