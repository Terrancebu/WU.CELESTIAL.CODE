/** 章節標題：金色小字＋細襯線大標 */
export function SectionHead({ id, children, eyebrow, as: Tag = "h2", className = "" }: { n?: number; id?: string; eyebrow?: string; children: React.ReactNode; as?: "h1" | "h2"; className?: string }) {
  return (
    <div className={className}>
      {eyebrow && <p className="eyebrow m-0 mb-1">{eyebrow}</p>}
      <Tag id={id} className={`m-0 font-serif font-semibold tracking-[2px] ${Tag === "h1" ? "text-[28px] md:text-[40px]" : "text-[22px] md:text-[28px]"}`}>{children}</Tag>
    </div>
  );
}
