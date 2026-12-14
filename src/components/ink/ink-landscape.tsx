/** 自繪水墨遠山：三層淡墨＋朱日＋雲紋。進頁由淡到濃暈開，遠山隨捲動慢慢移動。 */
export function InkLandscape({ className = "", wide = false }: { className?: string; wide?: boolean }) {
  const vb = wide ? "0 0 1440 640" : "0 0 360 320";
  const k = wide ? "w" : "n";
  return (
    <svg viewBox={vb} preserveAspectRatio="xMidYMax slice" aria-hidden="true" className={`pointer-events-none select-none [mask-image:linear-gradient(to_bottom,black_65%,transparent)] ${className}`}>
      <defs>
        <linearGradient id={`inkA-${k}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a3530" stopOpacity=".28" /><stop offset="1" stopColor="#3a3530" stopOpacity="0" /></linearGradient>
        <linearGradient id={`inkB-${k}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a3530" stopOpacity=".16" /><stop offset="1" stopColor="#3a3530" stopOpacity="0" /></linearGradient>
        <linearGradient id={`inkC-${k}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a3530" stopOpacity=".08" /><stop offset="1" stopColor="#3a3530" stopOpacity="0" /></linearGradient>
        <filter id={`inkSoft-${k}`} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency={wide ? ".012 .04" : ".03 .08"} numOctaves="3" seed="7" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={wide ? 18 : 8} result="d" />
          <feGaussianBlur in="d" stdDeviation={wide ? 2.2 : 1.2} />
        </filter>
      </defs>
      {wide ? (
        <>
          <g className="parallax-slow"><path className="ink-layer" style={{ animationDelay: "0ms" }} filter={`url(#inkSoft-${k})`} fill={`url(#inkC-${k})`} d="M0 300 C120 220 220 150 330 200 C420 240 470 110 560 90 C650 70 700 190 800 180 C920 160 980 70 1100 60 C1220 50 1320 140 1440 120 V640 H0z" /></g>
          <circle className="ink-layer" style={{ animationDelay: "300ms" }} cx="1140" cy="62" r="30" fill="#a8271d" opacity=".82" />
          <path className="ink-layer" style={{ animationDelay: "250ms" }} filter={`url(#inkSoft-${k})`} fill={`url(#inkB-${k})`} d="M0 420 C100 370 200 330 300 360 C400 390 470 300 580 320 C690 340 760 410 880 390 C1000 370 1080 290 1200 310 C1300 330 1380 370 1440 350 V640 H0z" />
          <path className="ink-layer" style={{ animationDelay: "500ms" }} filter={`url(#inkSoft-${k})`} fill={`url(#inkA-${k})`} d="M0 560 C140 500 260 490 400 520 C540 550 640 490 780 500 C920 510 1040 540 1180 510 C1300 490 1380 500 1440 520 V640 H0z" />
          <g className="drift" fill="none" stroke="#b9a98c" strokeWidth="1.3" opacity=".7">
            <path d="M140 170 q24 -20 48 0 q18 -14 36 0 q14 -10 28 0" />
            <path d="M940 250 q20 -16 40 0 q15 -11 30 0" />
          </g>
        </>
      ) : (
        <>
          <path className="ink-layer" filter={`url(#inkSoft-${k})`} fill={`url(#inkC-${k})`} d="M-10 170 C30 130 60 100 95 120 C120 134 135 90 170 80 C205 70 220 120 250 110 C285 98 300 60 370 90 V320 H-10z" />
          <circle className="ink-layer" style={{ animationDelay: "300ms" }} cx="300" cy="78" r="18" fill="#a8271d" opacity=".82" />
          <path className="ink-layer" style={{ animationDelay: "250ms" }} filter={`url(#inkSoft-${k})`} fill={`url(#inkB-${k})`} d="M-10 220 C20 190 50 170 80 185 C110 200 130 160 160 170 C190 180 200 210 235 198 C270 186 300 160 370 180 V320 H-10z" />
          <path className="ink-layer" style={{ animationDelay: "500ms" }} filter={`url(#inkSoft-${k})`} fill={`url(#inkA-${k})`} d="M-10 270 C40 240 70 235 110 252 C150 268 190 240 230 246 C270 252 310 234 370 250 V320 H-10z" />
          <g className="drift" fill="none" stroke="#b9a98c" strokeWidth="1" opacity=".7">
            <path d="M24 110 q14 -12 28 0 q10 -8 20 0 q8 -6 16 0" />
            <path d="M232 150 q12 -10 24 0 q9 -7 18 0" />
          </g>
        </>
      )}
    </svg>
  );
}

/** 標題逐字浮現：讀屏讀整句，畫面上逐字出現 */
export function CharReveal({ text, delay = 200, step = 55 }: { text: string; delay?: number; step?: number }) {
  const lines = text.split("\n");
  let i = 0;
  return (
    <>
      <span className="sr-only">{text.replace(/\n/g, "")}</span>
      <span aria-hidden="true">
        {lines.map((line, li) => (
          <span key={li} className="block">
            {[...line].map((c) => {
              const d = delay + i++ * step;
              return <span key={d} className="char-in" style={{ animationDelay: `${d}ms` }}>{c}</span>;
            })}
          </span>
        ))}
      </span>
    </>
  );
}

/** 雲紋分隔 */
export function CloudRule({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 16" aria-hidden="true" className={`h-4 w-[120px] ${className}`}>
      <path d="M2 12 q10 -10 20 0 q8 -7 16 0 M44 8 h32 M82 12 q8 -7 16 0 q10 -10 20 0" fill="none" stroke="#b9a98c" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}
