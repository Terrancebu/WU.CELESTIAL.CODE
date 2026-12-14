/** 自繪祥雲：金色細線、米色填底，用在背景和區塊角落 */
export function XiangYun({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 240 110" aria-hidden="true" className={className} style={style}>
      <g fill="#fbf6ec" stroke="#c9a86a" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 92 C4 92 4 70 20 70 C18 52 40 46 50 58 C54 36 84 30 96 50 C104 30 136 28 146 48 C160 36 186 44 182 64 C204 60 214 84 196 92 Z" />
      </g>
      <g fill="none" stroke="#c9a86a" strokeWidth="1.3" strokeLinecap="round">
        <path d="M50 58 c6 4 6 14 -2 16 c-6 1 -9 -6 -5 -9 c3 -2 6 0 5 3" />
        <path d="M96 50 c8 6 6 20 -4 21 c-8 0 -10 -9 -4 -12 c4 -2 8 1 6 5" />
        <path d="M146 48 c7 5 6 17 -3 18 c-7 1 -9 -7 -4 -10 c3 -2 7 0 5 4" />
        <path d="M30 92 c20 -6 40 -6 60 0 M110 92 c22 -6 44 -6 66 0" opacity=".7" />
      </g>
    </svg>
  );
}

/** 遠處的燕尾脊廟頂（南洋福建廟的屋脊），細墨線剪影 */
export function TempleRoof({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 70" aria-hidden="true" className={className}>
      <g fill="#3a3530" opacity=".38">
        <path d="M6 30 C14 30 18 24 20 18 C24 24 30 26 60 26 C90 26 96 24 100 18 C102 24 106 30 114 30 C104 34 96 34 88 34 H32 C24 34 16 34 6 30 Z" />
        <path d="M24 34 h72 v4 h-72z" />
        <path d="M30 38 h60 v22 h-60z" opacity=".6" />
        <path d="M18 60 h84 v4 h-84z" />
        <path d="M56 18 h8 v8 h-8z" />
        <circle cx="60" cy="15" r="3.5" fill="#a8271d" opacity=".8" />
      </g>
    </svg>
  );
}
