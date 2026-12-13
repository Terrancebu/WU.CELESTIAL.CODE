import Link from "next/link";
import { FEATURE_LIST } from "@/lib/features";

const SHORT: Record<string, string> = { qian: "求籤", jiaobei: "擲茭", bazi: "八字", ziwei: "紫微", daily: "運勢", qiuzi: "求字", jieku: "借庫" };
const ORDER = ["daily", "bazi", "qian", "jiaobei", "ziwei", "qiuzi", "jieku"];
const DROP = [18, 4, 0, 10, 26, 8, 20]; // 高低錯落

/** 功能入口：一排掛著的竹籤，輕輕擺動。準備中的籤顏色淡、不能點。 */
export function QianSlips() {
  const items = ORDER.map((k) => FEATURE_LIST.find((f) => f.key === k)!);
  return (
    <nav aria-label="功能入口" className="mx-auto mt-8 mb-8 w-full max-w-[560px] md:mt-10">
      <ul className="m-0 flex list-none items-start justify-between gap-1 p-0">
        {items.map((f, i) => {
          const slip = (
            <span className="slip-sway flex flex-col items-center" style={{ animationDelay: `${-i * 0.7}s`, animationDuration: `${4 + (i % 3)}s` }}>
              <span aria-hidden="true" className="h-[18px] w-px bg-gold/50" style={{ height: 14 + DROP[i] }} />
              <span className={`relative flex w-[36px] flex-col items-center rounded-[6px] pt-[22px] pb-3 shadow-[0_8px_14px_-10px_rgba(58,45,25,.6)] transition-transform duration-300 md:w-[44px] ${f.ready ? "bg-gradient-to-r from-[#e6d0a0] via-[#f5e7c4] to-[#d8bf8c] group-hover:-translate-y-1.5" : "bg-[#ece3d2]"}`}>
                <span aria-hidden="true" className={`absolute inset-x-0 top-0 h-[16px] rounded-t-[6px] ${f.ready ? "bg-cinnabar" : "bg-[#c9b9a0]"}`} />
                <span className={`font-serif text-[17px] leading-[1.25] font-semibold [writing-mode:vertical-rl] md:text-[19px] ${f.ready ? "text-ink" : "text-muted"}`}>{SHORT[f.key]}</span>
              </span>
              <span className={`mt-1.5 hidden text-xs whitespace-nowrap sm:block ${f.ready ? "text-sepia" : "text-muted"}`}>{f.ready ? f.name : "準備中"}</span>
            </span>
          );
          return (
            <li key={f.key} className="flex min-w-0 justify-center">
              {f.ready ? (
                <Link href={f.href} className="group flex min-w-11 justify-center text-ink no-underline" aria-label={f.name}>{slip}</Link>
              ) : (
                <span className="flex min-w-11 justify-center" aria-label={`${f.name}（準備中）`} role="img">{slip}</span>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
