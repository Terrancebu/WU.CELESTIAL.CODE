import { SectionHead } from "@/components/section-head";
import { Notice } from "@/components/states/notice";

/** 條款類頁面共用版型。正文需由營運方提供，未提供前只放結構，不自行編寫條文。 */
export function LegalPage({ title, sections, children }: { title: string; sections: string[]; children?: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-2xl px-4 pt-8 md:pt-14">
      <SectionHead as="h1">{title}</SectionHead>
      <Notice title="正文準備中">
        <p className="m-0">這一頁的正式條文還在準備，公佈前會更新。有問題可以先到「聯絡我們」查看聯絡方式。</p>
      </Notice>
      <nav aria-label="本頁目錄" className="mt-6">
        <p className="m-0 text-sm text-muted">本頁會包括：</p>
        <ol className="mt-1 pl-6">{sections.map((s) => <li key={s}>{s}</li>)}</ol>
      </nav>
      {children}
    </div>
  );
}
