import type { Metadata } from "next";
import { ComingSoon, PageHead, PREVIEW, PreviewNote } from "@/components/page/page-head";
import { QiuziGame } from "@/components/qiuzi/qiuzi-game";

export const metadata: Metadata = {
  title: "拿督公求字",
  description: "上三支香，向拿督公求一個吉祥字，附字的意思和一句提醒。只給字，不給號碼。",
};

export default function QiuziPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 pt-8 md:pt-14">
      <PageHead eyebrow="問神" title="拿督公求字">
        心裡想著一件事，上三支香，求一個吉祥字。我們只給一個字和它的意思，不給號碼，也和萬字票無關。
      </PageHead>
      {PREVIEW ? (
        <>
          <PreviewNote>字庫和解釋還沒寫，下面固定出「安」字示範流程。</PreviewNote>
          <QiuziGame />
        </>
      ) : (
        <ComingSoon title="拿督公求字準備中">字庫寫好就開放。</ComingSoon>
      )}
    </div>
  );
}
