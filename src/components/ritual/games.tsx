"use client";

/**
 * 問神小遊戲（H5）：甩籤筒、籤跳出、往上滑擲茭。
 * 手勢只決定「什麼時候」出結果，結果一律由伺服器決定。
 * 每個遊戲都有按鈕可以直接完成，略過動畫或系統減少動態時不播放。
 */
import { useEffect, useRef, useState } from "react";
import { animate } from "motion";
import type { Jiao } from "@/server/ritual/random";
import { toChineseNum } from "./illustrations";
import { knock } from "./use-ritual-prefs";

const SHAKE_NEEDED = 520; // 累計甩動距離（px）

function buzz(ms: number) {
  try { navigator.vibrate?.(ms); } catch {}
}

/* ───────── 籤筒 ───────── */

export function TubeStage({ busy, disabled, onTrigger, skipAnim, sound }: { busy: boolean; disabled: boolean; onTrigger: () => void; skipAnim: boolean; sound: boolean }) {
  const [tilt, setTilt] = useState(0);
  const [energy, setEnergy] = useState(0);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{ x: number; last: number; dir: number } | null>(null);
  const fired = useRef(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (!busy) { fired.current = false; setEnergy(0); setTilt(0); }
  }, [busy]);

  const onDown = (e: React.PointerEvent) => {
    if (disabled || busy) return;
    (e.target as Element).setPointerCapture?.(e.pointerId);
    drag.current = { x: e.clientX, last: e.clientX, dir: 0 };
    setDragging(true);
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || fired.current) return;
    const delta = e.clientX - d.last;
    d.last = e.clientX;
    setTilt(Math.max(-20, Math.min(20, (e.clientX - d.x) * 0.3)));
    const dir = Math.sign(delta);
    if (dir && dir !== d.dir) {
      d.dir = dir;
      if (sound) knock(2);
    }
    setEnergy((en) => {
      const next = en + Math.abs(delta);
      if (next >= SHAKE_NEEDED && !fired.current) {
        fired.current = true;
        buzz(30);
        queueMicrotask(onTrigger);
      }
      return Math.min(next, SHAKE_NEEDED);
    });
  };
  const onUp = () => {
    drag.current = null;
    setDragging(false);
    if (!fired.current) setTilt(0);
  };

  const pct = energy / SHAKE_NEEDED;
  const wobble = busy && !skipAnim;

  return (
    <div className="relative mx-auto h-[330px] w-full max-w-[360px] select-none" style={{ touchAction: "pan-y" }}>
      <svg viewBox="0 0 360 330" aria-hidden="true" className="absolute inset-0 h-full w-full">
        <defs>
          <radialGradient id="tg-halo" cx=".5" cy=".55" r=".5"><stop offset="0" stopColor="#f3d9a0" stopOpacity=".6" /><stop offset="1" stopColor="#f3d9a0" stopOpacity="0" /></radialGradient>
          <filter id="tg-blur"><feGaussianBlur stdDeviation="3" /></filter>
        </defs>
        <circle cx="180" cy="190" r="150" fill="url(#tg-halo)" className="breathe" />
        <g className="drift" fill="none" stroke="#b9a98c" strokeWidth="1.1" opacity=".75">
          <path d="M24 80 q16 -14 32 0 q12 -10 24 0 q9 -7 18 0" />
          <path d="M262 60 q14 -12 28 0 q10 -8 20 0" />
        </g>
        <ellipse cx="180" cy="306" rx="90" ry="9" fill="#3a3530" opacity=".16" filter="url(#tg-blur)" />
        {/* 進度：沿底部畫一道金線 */}
        <path d="M100 322 h160" stroke="#ede3d1" strokeWidth="3" strokeLinecap="round" />
        <path d="M100 322 h160" stroke="#9c7a35" strokeWidth="3" strokeLinecap="round" strokeDasharray="160" strokeDashoffset={160 - 160 * pct} style={{ transition: "stroke-dashoffset .15s" }} />
      </svg>
      <div
        role="presentation"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        className={`absolute left-1/2 top-[14px] h-[290px] w-[150px] -translate-x-1/2 ${disabled || busy ? "" : "cursor-grab active:cursor-grabbing"}`}
      >
        <div className={`h-full w-full origin-bottom ${wobble ? "animate-[tube-shake_.5s_ease-in-out_infinite]" : ""}`} style={wobble ? undefined : { transform: `rotate(${tilt}deg)`, transition: dragging ? "none" : "transform .5s cubic-bezier(.3,1.6,.5,1)" }}>
          <TubeArt tilt={wobble ? 8 : tilt} />
        </div>
      </div>
      <style>{`@keyframes tube-shake{0%,100%{transform:rotate(-9deg) translateY(0)}50%{transform:rotate(9deg) translateY(-6px)}}`}</style>
    </div>
  );
}

function TubeArt({ tilt }: { tilt: number }) {
  const sticks = [-26, -15, -5, 5, 15, 26];
  return (
    <svg viewBox="0 0 150 290" className="h-full w-full overflow-visible">
      <defs>
        <linearGradient id="tg-tube" x1="0" x2="1"><stop offset="0" stopColor="#5a4632" /><stop offset=".45" stopColor="#8a6c4a" /><stop offset="1" stopColor="#4a3828" /></linearGradient>
      </defs>
      {sticks.map((x, i) => {
        const lift = 70 + ((i * 37) % 30);
        const lean = x * 0.18 - tilt * (0.15 + (i % 3) * 0.08);
        return (
          <g key={x} style={{ transform: `rotate(${lean}deg)`, transformOrigin: `${75 + x}px 120px`, transition: "transform .18s" }}>
            <path d={`M${75 + x} 120 V${120 - lift}`} stroke="#d8bf8c" strokeWidth="6" strokeLinecap="round" />
            <path d={`M${75 + x} ${124 - lift} v-6`} stroke="#a8271d" strokeWidth="7" strokeLinecap="round" />
          </g>
        );
      })}
      <path d="M28 112 h94 l-11 170 h-72z" fill="url(#tg-tube)" />
      <path d="M28 112 h94" stroke="#3a2a1d" strokeWidth="3" />
      <path d="M34 142 h82 M38 252 h74" stroke="#c9a86a" strokeWidth="1.4" opacity=".8" />
      <text x="75" y="206" textAnchor="middle" fontFamily="Noto Serif TC, serif" fontWeight="900" fontSize="28" fill="#f3e3be">籤</text>
    </svg>
  );
}

/* ───────── 出籤：從筒裡跳出、翻轉落下 ───────── */

export function StickReveal({ number, skipAnim }: { number: number; skipAnim: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (skipAnim || !ref.current) return;
    animate(ref.current, { y: [120, -140, 0], rotate: [0, 200, 360], scale: [0.6, 0.9, 1], opacity: [0, 1, 1] }, { duration: 1.1, ease: [0.22, 0.61, 0.36, 1] });
  }, [skipAnim]);
  return (
    <div ref={ref} className="mx-auto w-fit">
      <svg viewBox="0 0 70 260" className="h-[170px] w-auto drop-shadow md:h-[240px]-[0_14px_18px_rgba(58,45,25,.25)]" role="img" aria-label={`第 ${number} 籤`}>
        <defs><linearGradient id="sr-bamboo" x1="0" x2="1"><stop offset="0" stopColor="#e6d0a0" /><stop offset=".5" stopColor="#f3e3be" /><stop offset="1" stopColor="#d8bf8c" /></linearGradient></defs>
        <rect x="18" y="4" width="34" height="252" rx="6" fill="url(#sr-bamboo)" />
        <rect x="18" y="4" width="34" height="26" rx="6" fill="#a8271d" />
        <text x="35" textAnchor="middle" fontSize="20" fontFamily="Noto Serif TC, serif" fontWeight="900" fill="#26221d">
          {[..."第" + toChineseNum(number) + "籤"].map((c, i) => <tspan key={i} x="35" y={58 + i * 26}>{c}</tspan>)}
        </text>
      </svg>
    </div>
  );
}

/* ───────── 擲茭：往上滑擲出 ───────── */

function Block({ round, flip }: { round: boolean; flip?: boolean }) {
  return (
    <g transform={flip ? "translate(120,0) scale(-1,1)" : undefined}>
      <path d="M8 58 C8 26 30 8 52 8 C42 22 42 50 52 66 C34 68 8 68 8 58 Z" fill={round ? "#a8271d" : "#e9d6b0"} stroke={round ? "#7a1c14" : "#b9996a"} strokeWidth="1.5" strokeLinejoin="round" />
      {round ? <path d="M18 50 C18 32 30 20 42 16" fill="none" stroke="#c8473a" strokeWidth="2" strokeLinecap="round" opacity=".7" /> : <path d="M20 52 C20 34 30 22 42 18" fill="none" stroke="#b9996a" strokeWidth="1.2" strokeDasharray="3 4" />}
    </g>
  );
}

export function JiaoArt({ jiao, className }: { jiao: Jiao | null; className?: string }) {
  const [a, b] = jiao === "sheng" ? [true, false] : jiao === "xiao" ? [false, false] : jiao === "yin" ? [true, true] : [true, false];
  const label = jiao === "sheng" ? "聖茭：一平一凸" : jiao === "xiao" ? "笑茭：兩面都是平的" : jiao === "yin" ? "陰茭：兩面都是凸的" : "一對茭杯";
  return (
    <svg viewBox="0 0 120 74" className={className} role="img" aria-label={label}>
      <Block round={a} />
      <Block round={b} flip />
    </svg>
  );
}

/**
 * 茭杯舞台。parent 呼叫 onToss 開始；flying 為 true 時茭杯在空中翻，
 * jiao 有值且 flying 變 false 時落地並顯示結果。
 */
export function JiaoStage({ jiao, flying, disabled, onToss, skipAnim, sound, hint = "手指按住茭杯往上一甩" }: { jiao: Jiao | null; flying: boolean; disabled: boolean; onToss: () => void; skipAnim: boolean; sound: boolean; hint?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const shadow = useRef<HTMLDivElement>(null);
  const start = useRef<{ y: number; t: number } | null>(null);
  const [lifted, setLifted] = useState(0);
  const wasFlying = useRef(false);

  useEffect(() => {
    const el = ref.current;
    const landing = wasFlying.current && !flying;
    wasFlying.current = flying;
    if (!el || skipAnim) return;
    if (flying) {
      const c = animate(el, { y: [0, -230, -170, -220], rotate: [0, 260, 520, 780] }, { duration: 1.4, ease: "easeInOut", repeat: Infinity, repeatType: "mirror" });
      if (shadow.current) animate(shadow.current, { scale: [1, 0.45], opacity: [0.25, 0.08] }, { duration: 0.6 });
      return () => c.stop();
    }
    if (!landing) return;
    // 落地：掉下來、彈一下、停住
    animate(el, { y: [-200, 0, -18, 0], rotate: [720, 1080, 1090, 1080] }, { duration: 0.8, ease: "easeOut" }).then(() => {
      if (sound) knock(2);
      buzz(25);
    });
    if (shadow.current) animate(shadow.current, { scale: [0.45, 1], opacity: [0.08, 0.25] }, { duration: 0.8 });
  }, [flying, skipAnim, sound]);

  const onDown = (e: React.PointerEvent) => {
    if (disabled || flying) return;
    (e.target as Element).setPointerCapture?.(e.pointerId);
    start.current = { y: e.clientY, t: performance.now() };
  };
  const onMove = (e: React.PointerEvent) => {
    if (!start.current) return;
    setLifted(Math.max(0, Math.min(60, start.current.y - e.clientY)));
  };
  const onUp = (e: React.PointerEvent) => {
    const s = start.current;
    start.current = null;
    setLifted(0);
    if (!s) return;
    const dy = s.y - e.clientY;
    const dt = performance.now() - s.t;
    if (dy > 40 && dt < 900) onToss();
  };

  return (
    <div className="relative mx-auto h-[260px] w-full max-w-[360px] select-none" style={{ touchAction: "none" }}>
      <svg viewBox="0 0 360 260" aria-hidden="true" className="absolute inset-0 h-full w-full">
        <defs>
          <linearGradient id="js-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#efe7d8" stopOpacity="0" /><stop offset="1" stopColor="#e3d8c3" /></linearGradient>
        </defs>
        <rect x="0" y="170" width="360" height="90" fill="url(#js-floor)" />
        <path d="M0 204 H360 M0 236 H360 M60 204 l-18 56 M150 204 l-5 56 M240 204 l7 56 M320 204 l20 56" stroke="#d9cbb0" strokeWidth="1" opacity=".7" />
      </svg>
      <div ref={shadow} className="absolute left-1/2 top-[208px] h-4 w-[150px] -translate-x-1/2 rounded-[50%] bg-[#3a3530] opacity-25 blur-[6px]" />
      <div
        role="presentation"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={() => { start.current = null; setLifted(0); }}
        className={`absolute left-1/2 top-[130px] w-[170px] ${disabled || flying ? "" : "cursor-grab"}`}
        style={{ transform: `translate(-50%, ${-lifted}px)` }}
      >
        <div ref={ref}>
          <JiaoArt jiao={flying ? null : jiao} className="h-auto w-full drop-shadow-[0_6px_6px_rgba(58,45,25,.18)]" />
        </div>
      </div>
      {!disabled && !flying && <p aria-hidden="true" className="absolute inset-x-0 top-4 m-0 text-center text-sm tracking-[2px] text-sepia">↑　{hint}</p>}
    </div>
  );
}
