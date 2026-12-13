"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Turnstile } from "@/components/turnstile";
import { useQuota } from "@/components/use-quota";
import { Notice, QuotaExhausted } from "@/components/states/notice";
import { JiaoStage } from "@/components/ritual/games";
import { useRitualPrefs } from "@/components/ritual/use-ritual-prefs";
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
  const [shown, setShown] = useState(false);
  const resultRef = useRef<HTMLHeadingElement>(null);
  const onToken = useCallback((t: string | null) => setToken(t), []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setQuestion(sessionStorage.getItem("wu:jiao-q") ?? "");
    try {
      const r = sessionStorage.getItem("wu:jiao-r");
      if (r) { setResult(JSON.parse(r)); setShown(true); }
    } catch {}
  }, []);

  async function toss() {
    if (!question.trim()) return setError("先寫下想問的事，要是能回答「可以」或「不可以」的問題。");
    if (!navigator.onLine) return setError("網路好像斷了，你寫的問題還在，接上網再擲。");
    setError("");
    if (busy) return;
    setBusy(true);
    setShown(false);
    const anim = prefs.skipAnim ? null : new Promise((r) => setTimeout(r, 1100));
    try {
      const res = await fetch("/api/jiaobei", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ turnstileToken: token }) });
      const d = await res.json();
      if (!res.ok) throw d;
      await anim;
      setResult(d);
      sessionStorage.setItem("wu:jiao-r", JSON.stringify(d));
      setBusy(false);
      if (!prefs.skipAnim) await new Promise((r) => setTimeout(r, 900));
      setShown(true);
      quota.reload();
      requestAnimationFrame(() => resultRef.current?.focus());
    } catch (e) {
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
    <div className="mt-6">
      <label htmlFor={`${id}-q`} className="block font-serif text-lg font-semibold">想問的事</label>
      <p className="m-0 text-sm text-muted">茭杯只答「可以」或「不可以」，所以問題要問得清楚，例如「下個月搬家好不好？」寫在這裡不會送出。</p>
      <textarea id={`${id}-q`} rows={2} maxLength={200} value={question}
        onChange={(e) => { setQuestion(e.target.value); sessionStorage.setItem("wu:jiao-q", e.target.value); setError(""); }}
        aria-invalid={!!error}
        className="field mt-2 resize-none" />

      <div className="mt-4">
        <JiaoStage jiao={result?.jiao ?? null} flying={busy} disabled={out} onToss={toss} skipAnim={prefs.skipAnim} sound={prefs.sound} />
      </div>

      <div aria-live="polite">
        {result && shown && !busy && (
          <div className="panel rise mt-2 p-4 text-center">
            <h2 ref={resultRef} tabIndex={-1} className="m-0 font-serif text-2xl font-semibold tracking-[2px] outline-none">{result.jiaoText.name}</h2>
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
          <button type="button" onClick={toss} disabled={busy} className="btn-primary w-full">
            {busy ? "擲茭中……" : result ? "再擲一次" : "擲茭"}
          </button>
          <p className="m-0 text-center text-sm text-muted">
            {quota.status === "ready" && remaining !== undefined ? <>本月剩 <strong className="text-cinnabar">{remaining}</strong> 次免費擲茭，擲出結果才扣。</> : "正在查本月次數……"}
          </p>
          <div className="flex justify-center"><RitualPrefsBar {...prefs} /></div>
        </div>
      )}
    </div>
  );
}
