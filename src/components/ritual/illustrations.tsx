/** 儀式插圖：與圖示同一套線條筆觸（墨線＋朱紅點綴），自繪 SVG */
import type { Jiao } from "@/server/ritual/random";

export function QianTube({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 160" className={className} role="img" aria-label="籤筒">
      <g fill="none" stroke="#1D1B18" strokeWidth="2" strokeLinecap="round">
        {[34, 44, 52, 60, 68, 76, 86].map((x, i) => (
          <g key={x}>
            <path d={`M${x} 70 L${x + (i - 3) * 2} ${14 + (i % 3) * 8}`} />
            <path d={`M${x + (i - 3) * 2 - 3} ${14 + (i % 3) * 8} h6`} stroke="#A8271D" strokeWidth="3" />
          </g>
        ))}
        <path d="M26 64 h68 l-6 88 h-56 z" fill="#F2EADB" />
        <path d="M30 80 h60 M32 140 h56" />
        <rect x="50" y="96" width="20" height="30" stroke="#A8271D" />
        <text x="60" y="117" textAnchor="middle" fontSize="16" fontFamily="Noto Serif TC, serif" fontWeight="900" fill="#A8271D" stroke="none">籤</text>
      </g>
    </svg>
  );
}

export function Stick({ number }: { number: number }) {
  return (
    <svg viewBox="0 0 60 220" className="h-56 w-auto" role="img" aria-label={`第 ${number} 籤`}>
      <rect x="18" y="4" width="24" height="212" fill="#FBF7EF" stroke="#1D1B18" strokeWidth="2" />
      <rect x="18" y="4" width="24" height="18" fill="#A8271D" />
      <text x="30" y="34" textAnchor="middle" dominantBaseline="hanging" fontSize="16" fontFamily="Noto Serif TC, serif" fontWeight="900" fill="#1D1B18" style={{ writingMode: "vertical-rl" }}>
        第{toChineseNum(number)}籤
      </text>
    </svg>
  );
}

/** 一片茭杯：凸面（朱紅實心）或平面（米色空心） */
function Block({ round, flip }: { round: boolean; flip?: boolean }) {
  return (
    <g transform={flip ? "translate(100,0) scale(-1,1)" : undefined}>
      <path d="M8 50 C8 22 26 8 44 8 C36 20 36 44 44 56 C30 58 8 58 8 50 Z" fill={round ? "#A8271D" : "#F2EADB"} stroke="#1D1B18" strokeWidth="2" strokeLinejoin="round" />
      {!round && <path d="M18 46 C18 30 26 20 36 16" fill="none" stroke="#1D1B18" strokeWidth="1.2" strokeDasharray="3 3" />}
    </g>
  );
}

export function JiaoPair({ jiao, className }: { jiao: Jiao | null; className?: string }) {
  const [a, b] = jiao === "sheng" ? [true, false] : jiao === "xiao" ? [false, false] : jiao === "yin" ? [true, true] : [true, false];
  const label = jiao === "sheng" ? "聖茭：一平一凸" : jiao === "xiao" ? "笑茭：兩面都是平的" : jiao === "yin" ? "陰茭：兩面都是凸的" : "一對茭杯";
  return (
    <svg viewBox="0 0 100 64" className={className} role="img" aria-label={label}>
      <Block round={a} />
      <Block round={b} flip />
    </svg>
  );
}

const D = "〇一二三四五六七八九";
export function toChineseNum(n: number): string {
  if (n === 100) return "一百";
  if (n < 10) return D[n];
  const t = Math.floor(n / 10);
  const o = n % 10;
  return `${t === 1 ? "" : D[t]}十${o ? D[o] : ""}`;
}
