"use client";

/** 財神爺借庫（版面示意）：把元寶放進庫房，放滿後蓋印，出一張借庫帖。 */
import { useId, useRef, useState } from "react";
import { Ingot, TreasuryArt } from "@/components/art";
import { useRitualPrefs } from "@/components/ritual/use-ritual-prefs";
import { RitualPrefsBar } from "@/components/ritual/ritual-prefs-bar";

const NEED = 5;
const PLEDGES = ["每個月存一筆小錢", "做一件善事或捐一點善款", "還清一筆小債", "自己寫"];

export function JiekuGame({ today }: { today: string }) {
  const id = useId();
  const prefs = useRitualPrefs();
  const [stored, setStored] = useState(0);
  const [stamped, setStamped] = useState(false);
  const [pledge, setPledge] = useState(PLEDGES[0]);
  const [own, setOwn] = useState("");
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null);
  const doorRef = useRef<HTMLDivElement>(null);
  const start = useRef({ x: 0, y: 0 });
  const full = stored >= NEED;

  const store = () => { if (!full) setStored((n) => n + 1); };
  const onDown = (e: React.PointerEvent) => {
    (e.target as Element).setPointerCapture?.(e.pointerId);
    start.current = { x: e.clientX, y: e.clientY };
    setDrag({ x: 0, y: 0 });
  };
  const onMove = (e: React.PointerEvent) => drag && setDrag({ x: e.clientX - start.current.x, y: e.clientY - start.current.y });
  const onUp = (e: React.PointerEvent) => {
    const r = doorRef.current?.getBoundingClientRect();
    if (drag && r && e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom) store();
    setDrag(null);
  };

  return (
    <div className="mt-6">
      <div className="relative mx-auto h-[400px] w-full max-w-[420px] select-none overflow-hidden rounded-3xl bg-gradient-to-b from-paper to-paper-3" style={{ touchAction: "none" }}>
        <div ref={doorRef} className="absolute inset-x-[10%] top-6">
          <TreasuryArt glow={stored / NEED} className="w-full" />
        </div>
        {!full && <p aria-hidden="true" className="absolute inset-x-0 top-2 m-0 text-center text-sm tracking-[2px] text-sepia">把元寶拖進庫房</p>}
        <div className="absolute inset-x-0 bottom-4 flex items-end justify-center gap-2">
          {Array.from({ length: NEED - stored }).map((_, i) => {
            const top = i === NEED - stored - 1;
            return (
              <div
                key={i}
                role="presentation"
                onPointerDown={top ? onDown : undefined}
                onPointerMove={top ? onMove : undefined}
                onPointerUp={top ? onUp : undefined}
                onPointerCancel={() => setDrag(null)}
                className={top ? "cursor-grab" : ""}
                style={top && drag ? { transform: `translate(${drag.x}px, ${drag.y}px) scale(1.1)`, zIndex: 10 } : undefined}
              >
                <Ingot className="w-[56px]" />
              </div>
            );
          })}
        </div>
      </div>

      <p aria-live="polite" className="mt-3 mb-0 text-center text-sm text-muted">已經放進 {stored} / {NEED} 個元寶</p>

      {!full ? (
        <div className="mt-4 grid gap-2">
          <button type="button" onClick={store} className="btn-primary w-full">放一個元寶進去</button>
          <div className="flex justify-center"><RitualPrefsBar {...prefs} /></div>
        </div>
      ) : (
        <section aria-labelledby={`${id}-h`} className="panel rise relative mt-5 overflow-hidden p-5 md:p-7">
          <h2 id={`${id}-h`} className="m-0 text-center font-serif text-2xl font-semibold tracking-[8px]">借庫帖</h2>
          <p className="mt-1 mb-0 text-center text-xs text-sepia">吉隆坡時間 {today}</p>
          <label htmlFor={`${id}-p`} className="mt-5 block text-sm text-muted">借了庫，答應自己一件事</label>
          <select id={`${id}-p`} value={pledge} onChange={(e) => setPledge(e.target.value)} className="field mt-1">
            {PLEDGES.map((p) => <option key={p}>{p}</option>)}
          </select>
          {pledge === "自己寫" && (
            <input aria-label="自己寫的承諾" maxLength={40} value={own} onChange={(e) => setOwn(e.target.value)} placeholder="例如：每天少喝一杯奶茶，存起來" className="field mt-2" />
          )}
          <div className="mt-5 flex items-center justify-between gap-3">
            <p className="m-0 text-sm text-muted">借庫不保證發財，也不收香油錢。日子是自己過出來的。</p>
            {stamped ? (
              <span aria-label="已蓋印" className="stamp-in grid size-[72px] shrink-0 place-items-center rounded-md border-[3px] border-cinnabar font-serif text-xl font-black text-cinnabar">借庫</span>
            ) : (
              <button type="button" onClick={() => setStamped(true)} className="btn-primary shrink-0 px-5 text-base">蓋印</button>
            )}
          </div>
          <button type="button" disabled className="btn-ghost mt-5 w-full opacity-60">下載借庫帖（準備中）</button>
        </section>
      )}
    </div>
  );
}
