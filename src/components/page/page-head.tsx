import { InkLandscape } from "@/components/art";
import { DEMO } from "@/lib/demo";

/** 內頁標題區：金色小字、襯線大標、說明，後面淡淡一層遠山 */
export function PageHead({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: React.ReactNode }) {
  return (
    <header className="relative">
      <InkLandscape className="pointer-events-none absolute -top-8 right-0 h-[180px] w-[300px] max-w-full opacity-70 md:h-[240px] md:w-[440px]" />
      <div className="relative">
        {eyebrow && <p className="eyebrow m-0 mb-1">{eyebrow}</p>}
        <h1 className="m-0 font-serif text-[30px] font-semibold tracking-[3px] md:text-[42px]">{title}</h1>
        {children && <div className="mt-3 max-w-[36em] text-[15px] text-muted">{children}</div>}
      </div>
    </header>
  );
}

/** 開發版或預覽模式才顯示的「版面示意」；正式站不會出現假內容 */
export const PREVIEW = process.env.NODE_ENV !== "production" || DEMO;

export function PreviewNote({ children = "這是版面示意，裡面的資料是假的，正式上線前會換成真的計算結果。" }: { children?: React.ReactNode }) {
  return (
    <p role="note" className="mt-5 mb-0 rounded-xl border border-dashed border-gold/60 bg-paper-2 px-4 py-2.5 text-[13px] text-sepia">
      <strong className="text-cinnabar">版面示意</strong>　{children}
    </p>
  );
}

export function ComingSoon({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="panel mt-8 p-6 text-center md:p-10">
      <p className="m-0 font-serif text-xl font-semibold tracking-[2px]">{title}</p>
      {children && <div className="mt-2 text-sm text-muted">{children}</div>}
    </div>
  );
}
