const NUM = ["壹", "貳", "參", "肆", "伍", "陸"];

/** 通勝式章節標題：朱紅序號＋粗底線 */
export function SectionHead({ n, id, children, as: Tag = "h2" }: { n?: number; id?: string; children: React.ReactNode; as?: "h1" | "h2" }) {
  return (
    <div className="flex items-baseline gap-2 border-b-2 border-ink pb-1">
      {n !== undefined && <span aria-hidden="true" className="font-serif font-black text-cinnabar">{NUM[n - 1]}</span>}
      <Tag id={id} className="m-0 font-serif text-xl font-black md:text-2xl">{children}</Tag>
    </div>
  );
}
