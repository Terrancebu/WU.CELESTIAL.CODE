/** 全站自繪線條圖示：28×28、1.4 線寬、無填色，與插圖同一筆觸 */
import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;
const base = (props: P) => ({
  width: 28,
  height: 28,
  viewBox: "0 0 28 28",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.4,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  ...props,
});

export const BaziIcon = (p: P) => (
  <svg {...base(p)}><rect x="3" y="3" width="22" height="22" /><path d="M10.3 3v22M17.6 3v22M3 14h22" /></svg>
);
export const ZiweiIcon = (p: P) => (
  <svg {...base(p)}><rect x="3" y="3" width="22" height="22" /><rect x="9" y="9" width="10" height="10" /><path d="M3 9h6M3 19h6M19 9h6M19 19h6M9 3v6M19 3v6M9 19v6M19 19v6" /></svg>
);
/** 流年大運：一條起伏的時間線，上面標幾個節點 */
export const LiunianIcon = (p: P) => (
  <svg {...base(p)}><path d="M3 20c4 0 5-8 9-8s5 6 8 6 3-4 5-4" /><circle cx="7.5" cy="16" r="1.4" /><circle cx="16" cy="16.5" r="1.4" /><path d="M3 25h22M8 25v-2M14 25v-2M20 25v-2" /></svg>
);
export const DailyIcon = (p: P) => (
  <svg {...base(p)}><circle cx="14" cy="14" r="11" /><path d="M14 3v4M14 21v4M3 14h4M21 14h4" /><circle cx="14" cy="14" r="3" /></svg>
);
export const QianIcon = (p: P) => (
  <svg {...base(p)}><path d="M7 11h14l-2 14H9z" /><path d="M11 11V3M14 11V2M17 11V4" /></svg>
);
export const JiaobeiIcon = (p: P) => (
  <svg {...base(p)}><path d="M4 16c0-6 4-10 8-10-2 3-2 9 0 12-4 0-8-1-8-2z" /><path d="M24 12c0 6-4 10-8 10 2-3 2-9 0-12 4 0 8 1 8 2z" /></svg>
);
export const QiuziIcon = (p: P) => (
  <svg {...base(p)}><path d="M10 25V12M14 25V8M18 25V12" /><path d="M14 8c-1-2 1-3 0-5M10 12c-1-2 1-3 0-4M18 12c-1-2 1-3 0-4" /><path d="M6 25h16" /></svg>
);
export const JiekuIcon = (p: P) => (
  <svg {...base(p)}><path d="M3 15c3 6 19 6 22 0" /><path d="M3 15c4-2 6-6 11-6s7 4 11 6" /><path d="M11 11c0-3 6-3 6 0" /></svg>
);
export const MenuIcon = (p: P) => (
  <svg {...base({ width: 20, height: 20, viewBox: "0 0 20 20", ...p })}><path d="M2 5h16M2 10h16M2 15h16" /></svg>
);
export const CloseIcon = (p: P) => (
  <svg {...base({ width: 20, height: 20, viewBox: "0 0 20 20", ...p })}><path d="M4 4l12 12M16 4L4 16" /></svg>
);

export const FEATURE_ICONS = {
  bazi: BaziIcon,
  ziwei: ZiweiIcon,
  liunian: LiunianIcon,
  daily: DailyIcon,
  qian: QianIcon,
  jiaobei: JiaobeiIcon,
  qiuzi: QiuziIcon,
  jieku: JiekuIcon,
} as const;

/** 朱印標誌 */
export function Seal({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 34 34" aria-hidden="true">
      <rect x="1" y="1" width="32" height="32" fill="#A8271D" />
      <rect x="4" y="4" width="26" height="26" fill="none" stroke="#F2EADB" strokeWidth="1" />
      <text x="17" y="24" textAnchor="middle" fontFamily="Noto Serif TC, serif" fontWeight="900" fontSize="19" fill="#F2EADB">巫</text>
    </svg>
  );
}
