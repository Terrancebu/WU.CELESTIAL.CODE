"use client";

export function RitualPrefsBar({ skip, setSkip, sound, setSound, reduced }: { skip: boolean; setSkip: (v: boolean) => void; sound: boolean; setSound: (v: boolean) => void; reduced: boolean }) {
  return (
    <div className="mt-3 flex flex-wrap gap-x-5 text-sm">
      <label className="flex min-h-11 items-center gap-2">
        <input type="checkbox" checked={skip || reduced} disabled={reduced} onChange={(e) => setSkip(e.target.checked)} className="size-5 accent-cinnabar" />
        略過動畫{reduced && "（已跟隨系統設定）"}
      </label>
      <label className="flex min-h-11 items-center gap-2">
        <input type="checkbox" checked={sound} onChange={(e) => setSound(e.target.checked)} className="size-5 accent-cinnabar" />
        聲音
      </label>
    </div>
  );
}
