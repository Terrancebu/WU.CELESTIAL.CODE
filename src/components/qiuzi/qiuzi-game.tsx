"use client";

/** 拿督公求字（版面示意）：把香拖進香爐，三支插好後煙散開，字從煙裡出來。 */
import { useRef, useState } from "react";
import { Burner, IncenseStick, ShrineArt } from "@/components/art";
import { useRitualPrefs } from "@/components/ritual/use-ritual-prefs";
import { RitualPrefsBar } from "@/components/ritual/ritual-prefs-bar";

const NEED = 3;

export function QiuziGame() {
  const prefs = useRitualPrefs();
  const [planted, setPlanted] = useState(0);
  const [phase, setPhase] = useState<"offer" | "smoke" | "reveal">("offer");
  const [drag, setDrag] = useState<{ i: number; x: number; y: number } | null>(null);
  const burnerRef = useRef<HTMLDivElement>(null);
  const start = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const plant = () => {
    if (phase !== "offer" || planted >= NEED) return;
    const next = planted + 1;
    setPlanted(next);
    if (next === NEED) {
      setPhase("smoke");
      setTimeout(() => setPhase("reveal"), prefs.skipAnim ? 0 : 2200);
    }
  };

  const onDown = (i: number) => (e: React.PointerEvent) => {
    (e.target as Element).setPointerCapture?.(e.pointerId);
    start.current = { x: e.clientX, y: e.clientY };
    setDrag({ i, x: 0, y: 0 });
  };
  const onMove = (e: React.PointerEvent) => {
    if (!drag) return;
    setDrag({ ...drag, x: e.clientX - start.current.x, y: e.clientY - start.current.y });
  };
  const onUp = (e: React.PointerEvent) => {
    if (!drag) return;
    const r = burnerRef.current?.getBoundingClientRect();
    if (r && e.clientX > r.left - 20 && e.clientX < r.right + 20 && e.clientY > r.top - 80 && e.clientY < r.bottom) plant();
    setDrag(null);
  };

  const restart = () => { setPlanted(0); setPhase("offer"); };

  return (
    <div className="mt-6">
      <div className="relative mx-auto h-[460px] w-full max-w-[420px] select-none overflow-hidden rounded-3xl bg-gradient-to-b from-paper to-paper-3" style={{ touchAction: "none" }}>
        <ShrineArt className={`absolute top-6 left-1/2 w-[78%] -translate-x-1/2 transition-opacity duration-1000 ${phase === "reveal" ? "opacity-25" : "opacity-90"}`} />
        {/* 煙 */}
        {phase !== "offer" && (
          <svg viewBox="0 0 200 260" aria-hidden="true" className="absolute left-1/2 top-[40px] h-[240px] w-[200px] -translate-x-1/2">
            {[0, 1, 2].map((k) => (
              <path key={k} d={`M${90 + k * 10} 250 C${70 + k * 20} 200 ${130 - k * 10} 160 ${100 + k * 6} 110 C${80 + k * 10} 70 ${120} 40 ${100} 0`} fill="none" stroke="#b9ad9a" strokeWidth={3 - k * 0.6} strokeLinecap="round" opacity=".55" className="smoke-rise" style={{ animationDelay: `${k * 0.3}s` }} />
            ))}
          </svg>
        )}
        {/* 出字 */}
        {phase === "reveal" && (
          <div className="rise absolute inset-x-0 top-[70px] text-center" aria-live="polite">
            <p className="m-0 font-serif text-[96px] leading-none font-black text-ink [text-shadow:0_0_30px_#faf6ee]">安</p>
          </div>
        )}
        {/* 香爐與插好的香 */}
        <div ref={burnerRef} className="absolute bottom-[118px] left-1/2 w-[170px] -translate-x-1/2">
          <div className="absolute bottom-[62px] left-1/2 flex -translate-x-1/2 gap-3">
            {Array.from({ length: planted }).map((_, i) => <IncenseStick key={i} lit className="h-[90px] w-[10px]" />)}
          </div>
          <Burner className="w-full" />
        </div>
        {/* 待插的香 */}
        {phase === "offer" && (
          <div className="absolute inset-x-0 bottom-3 flex justify-center gap-6">
            {Array.from({ length: NEED - planted }).map((_, i) => (
              <div
                key={i}
                role="presentation"
                onPointerDown={onDown(i)}
                onPointerMove={onMove}
                onPointerUp={onUp}
                onPointerCancel={() => setDrag(null)}
                className="cursor-grab p-2"
                style={drag?.i === i ? { transform: `translate(${drag.x}px, ${drag.y}px) rotate(0deg)`, zIndex: 10 } : { transform: "rotate(-18deg)" }}
              >
                <IncenseStick className="h-[80px] w-[12px]" />
              </div>
            ))}
          </div>
        )}
        {phase === "offer" && <p aria-hidden="true" className="absolute inset-x-0 top-3 m-0 text-center text-sm tracking-[2px] text-sepia">把香拖進香爐，插好三支</p>}
      </div>

      <div aria-live="polite" className="mt-4 text-center">
        {phase === "offer" && <p className="m-0 text-sm text-muted">已經插好 {planted} / {NEED} 支</p>}
        {phase === "smoke" && <p className="m-0 text-sm text-muted">香煙慢慢散開……</p>}
      </div>

      {phase === "reveal" ? (
        <section className="panel rise mt-4 p-5" aria-label="求到的字">
          <h2 className="m-0 font-serif text-2xl font-semibold tracking-[2px]">「安」字</h2>
          <div className="mt-3 space-y-2" aria-hidden="true">
            <span className="block h-2.5 w-full rounded bg-sand/70" />
            <span className="block h-2.5 w-4/5 rounded bg-sand/70" />
          </div>
          <p className="mt-4 mb-0 text-sm text-muted">字的意思和提醒會寫在這裡。這裡只給一個吉祥字，不給號碼。</p>
          <button type="button" onClick={restart} className="btn-ghost mt-5 w-full">再上一次香</button>
        </section>
      ) : (
        <div className="mt-4 grid gap-2">
          <button type="button" onClick={plant} disabled={phase !== "offer"} className="btn-primary w-full">上香（插一支）</button>
          <div className="flex justify-center"><RitualPrefsBar {...prefs} /></div>
        </div>
      )}
    </div>
  );
}
