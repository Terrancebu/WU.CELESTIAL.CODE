"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { animate } from "motion";
import { Turnstile } from "@/components/turnstile";
import { useQuota } from "@/components/use-quota";
import { Notice, QuotaExhausted } from "@/components/states/notice";
import { JiaoPair } from "@/components/ritual/illustrations";
import { knock, useRitualPrefs } from "@/components/ritual/use-ritual-prefs";
import { RitualPrefsBar } from "@/components/ritual/ritual-prefs-bar";

interface Toss {
  jiao: "sheng" | "xiao" | "yin";
  jiaoText: { name: string; shape: string; meaning: string };
  remaining: number;
}

export function JiaobeiFlow() {
  const id = useId();
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Toss | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [exhausted, setExhausted] = useState(false);
  const prefs = useRitualPrefs();
  const quota = useQuota();
  const pairRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLHeadingElement>(null);
  const onToken = useCallback((t: string | null) => setToken(t), []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setQuestion(sessionStorage.getItem("wu:jiao-q") ?? "");
    try {
      const r = sessionStorage.getItem("wu:jiao-r");
      if (r) setResult(JSON.parse(r));
    } catch {}
  }, []);

  async function toss() {
    if (!question.trim()) return setError("先寫下想問的事，要是能回答「可以」或「不可以」的問題。");
    if (!navigator.onLine) return setError("網路好像斷了，你寫的問題還在，接上網再擲。");
    setError("");
    setBusy(true);
    setResult(null);
    if (prefs.sound) knock(2);
    const anim = !prefs.skipAnim && pairRef.current ? animate(pairRef.current, { y: [0, -70, 0, -12, 0], rotate: [0, 200, 360, 368, 360] }, { duration: 0.9 }) : null;
    try {
      const res = await fetch("/api/jiaobei", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ turnstileToken: token }) });
      const d = await res.json();
      if (!res.ok) throw d;
      await anim;
      setResult(d);
      sessionStorage.setItem("wu:jiao-r", JSON.stringify(d));
      quota.reload();
      requestAnimationFrame(() => resultRef.current?.focus());
    } catch (e) {
      anim?.stop();
      const err = e as { code?: string; error?: string };
      if (err.code === "QUOTA_DEVICE" || err.code === "QUOTA_IP") setExhausted(true);
      setError(err.error ?? "系統打了個盹，你的次數沒有被扣。等一下再試。");
    } finally {
      setBusy(false);
    }
  }

  const remaining = quota.features.jiaobei?.remaining;
  const out = exhausted || (quota.status === "ready" && remaining === 0);

  return (
    <div className="mt-4">
      <label htmlFor={`${id}-q`} className="block font-serif text-lg font-black">想問的事</label>
      <p className="m-0 text-sm text-muted">茭杯只答「可以」或「不可以」，所以問題要問得清楚，例如「下個月搬家好不好？」寫在這裡不會送出。</p>
      <textarea id={`${id}-q`} rows={2} maxLength={200} value={question}
        onChange={(e) => { setQuestion(e.target.value); sessionStorage.setItem("wu:jiao-q", e.target.value); setError(""); }}
        className="mt-2 block w-full rounded-none border-[1.5px] border-ink bg-paper-2 px-3 py-2 text-base" />

      <div className="mt-6 flex justify-center">
        <div ref={pairRef}><JiaoPair jiao={busy ? null : result?.jiao ?? null} className="h-24 w-auto" /></div>
      </div>

      <div aria-live="polite">
        {result && !busy && (
          <div className="mt-4 border-[1.5px] border-ink bg-paper-2 p-3 text-center">
            <h2 ref={resultRef} tabIndex={-1} className="m-0 font-serif text-2xl font-black outline-none">{result.jiaoText.name}</h2>
            <p className="m-0 text-sm text-muted">{result.jiaoText.shape}</p>
            <p className="mt-1 mb-0">{result.jiaoText.meaning}</p>
          </div>
        )}
      </div>

      {error && <Notice tone="error" title={error} />}

      {out ? (
        <QuotaExhausted resetLabel={quota.resetLabel} />
      ) : (
        <div className="mt-5 grid gap-2">
          <Turnstile onToken={onToken} />
          <p className="m-0 text-sm">
            {quota.status === "ready" && remaining !== undefined ? <>本月剩 <strong className="text-cinnabar">{remaining}</strong> 次免費擲茭，擲出結果才扣。</> : "正在查本月次數……"}
          </p>
          <button type="button" onClick={toss} disabled={busy} className="min-h-12 bg-cinnabar font-serif text-lg font-bold tracking-[4px] text-paper-2 disabled:opacity-60">
            {busy ? "擲茭中……" : result ? "再擲一次" : "擲茭"}
          </button>
          <RitualPrefsBar {...prefs} />
        </div>
      )}
    </div>
  );
}
