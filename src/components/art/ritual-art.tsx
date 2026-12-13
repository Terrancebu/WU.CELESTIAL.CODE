/** 暫代插圖（程式畫）：拿督公神龕、財庫、香、元寶、香爐 */

export function ShrineArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 260" aria-hidden="true" className={className}>
      <defs>
        <radialGradient id="sa-glow" cx=".5" cy=".55" r=".5"><stop offset="0" stopColor="#f3d9a0" stopOpacity=".55" /><stop offset="1" stopColor="#f3d9a0" stopOpacity="0" /></radialGradient>
      </defs>
      <circle cx="160" cy="150" r="120" fill="url(#sa-glow)" className="breathe" />
      {/* 雨樹 */}
      <g fill="#3a3530" opacity=".07">
        <ellipse cx="160" cy="60" rx="150" ry="48" />
        <ellipse cx="90" cy="78" rx="80" ry="30" />
        <ellipse cx="236" cy="80" rx="76" ry="28" />
      </g>
      <path d="M150 100 C148 140 146 190 140 240 M170 100 C172 140 176 190 182 240" stroke="#3a3530" strokeWidth="5" opacity=".25" fill="none" />
      {/* 神龕 */}
      <g>
        <path d="M96 140 C112 136 122 128 128 118 C140 124 180 124 192 118 C198 128 208 136 224 140 Z" fill="#a8271d" />
        <rect x="112" y="140" width="96" height="70" fill="#c9a24a" />
        <rect x="128" y="152" width="64" height="48" rx="4" fill="#7a1c14" />
        <rect x="104" y="210" width="112" height="10" fill="#8a6c4a" />
        <path d="M140 200 q20 -26 40 0" fill="#f3d9a0" opacity=".5" />
      </g>
      {/* 供品 */}
      <circle cx="122" cy="232" r="7" fill="#e8a33b" /><circle cx="132" cy="234" r="6" fill="#d98a2b" />
      <path d="M196 236 q6 -14 12 0z" fill="#e9d6b0" stroke="#b9996a" />
    </svg>
  );
}

export function TreasuryArt({ className = "", glow = 0 }: { className?: string; glow?: number }) {
  return (
    <svg viewBox="0 0 320 260" aria-hidden="true" className={className}>
      <defs>
        <radialGradient id="ta-in" cx=".5" cy=".6" r=".6"><stop offset="0" stopColor="#f7dc9a" /><stop offset="1" stopColor="#c9a24a" /></radialGradient>
      </defs>
      <path d="M60 70 C90 64 110 52 120 40 C140 48 180 48 200 40 C210 52 230 64 260 70 Z" fill="#3a3530" opacity=".75" />
      <rect x="76" y="70" width="168" height="160" fill="#5a4632" />
      <rect x="104" y="96" width="112" height="134" fill="url(#ta-in)" opacity={0.35 + glow * 0.65} style={{ transition: "opacity .6s" }} />
      <path d="M104 96 h56 v134 h-56z" fill="#6f4b2e" transform="skewY(4)" style={{ transformOrigin: "104px 96px" }} />
      <circle cx="152" cy="168" r="4" fill="#c9a86a" />
      <rect x="60" y="230" width="200" height="12" fill="#3a3530" opacity=".6" />
    </svg>
  );
}

export function IncenseStick({ lit = false, className = "" }: { lit?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 20 160" aria-hidden="true" className={className}>
      <path d="M10 18 V150" stroke="#a8271d" strokeWidth="3" strokeLinecap="round" />
      <path d="M10 118 V150" stroke="#c9a86a" strokeWidth="3.4" strokeLinecap="round" />
      {lit && <circle cx="10" cy="17" r="3" fill="#e8743b" className="breathe" />}
    </svg>
  );
}

export function Burner({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 110" aria-hidden="true" className={className}>
      <defs><linearGradient id="bu-b" x1="0" x2="1"><stop offset="0" stopColor="#6b5a3a" /><stop offset=".5" stopColor="#a78a55" /><stop offset="1" stopColor="#5a4632" /></linearGradient></defs>
      <path d="M20 20 h160 C176 70 150 92 100 92 C50 92 24 70 20 20z" fill="url(#bu-b)" />
      <path d="M14 14 h172 v10 h-172z" fill="#5a4632" />
      <path d="M50 90 l-8 16 M150 90 l8 16 M100 92 v14" stroke="#5a4632" strokeWidth="6" strokeLinecap="round" />
      <path d="M40 22 h120" stroke="#e6d0a0" strokeWidth="2" opacity=".6" />
    </svg>
  );
}

export function Ingot({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 50" aria-hidden="true" className={className}>
      <defs><linearGradient id="in-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f7dc9a" /><stop offset="1" stopColor="#c9962f" /></linearGradient></defs>
      <path d="M4 18 C14 30 66 30 76 18 C74 40 62 46 40 46 C18 46 6 40 4 18z" fill="url(#in-g)" stroke="#9c7a35" strokeWidth="1.5" />
      <ellipse cx="40" cy="20" rx="16" ry="11" fill="url(#in-g)" stroke="#9c7a35" strokeWidth="1.5" />
    </svg>
  );
}
