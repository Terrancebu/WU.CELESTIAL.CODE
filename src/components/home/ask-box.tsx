"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { ASK_EXAMPLES, matchAsk } from "@/content/ask-keywords";
import { FEATURE_LIST, featureInfo } from "@/lib/features";
import { FEATURE_ICONS } from "@/components/icons";
import { SectionHead } from "@/components/section-head";
import { ASK_STORAGE_KEY } from "@/lib/ask-storage";

/** 問事入口：只在瀏覽器比對關鍵字，問題不送出、不放進網址 */
export function AskBox() {
  const [q, setQ] = useState("");
  const [submitted, setSubmitted] = useState<string | null>(null);
  const [error, setError] = useState("");
  const inputId = useId();

  useEffect(() => {
    const saved = sessionStorage.getItem(ASK_STORAGE_KEY);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (saved) setQ(saved);
  }, []);

  const remember = (v: string) => {
    setQ(v);
    if (v) sessionStorage.setItem(ASK_STORAGE_KEY, v);
    else sessionStorage.removeItem(ASK_STORAGE_KEY);
  };

  const submit = (value: string) => {
    if (!value.trim()) {
      setError("先寫一句你想問的事，短短一句就可以。");
      setSubmitted(null);
      return;
    }
    setError("");
    remember(value);
    setSubmitted(value);
  };

  const matches = submitted !== null ? matchAsk(submitted) : [];
  const readyMatches = matches.filter((m) => featureInfo(m.feature).ready);

  return (
    <section aria-labelledby="ask-h">
      <SectionHead n={1} id="ask-h">你想問什麼？</SectionHead>
      <p className="mt-2 mb-2 text-sm text-muted">寫一句心裡的事就好。我們幫你找合適的方法看。</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit(q);
        }}
        noValidate
      >
        <label htmlFor={inputId} className="sr-only">你想問的事</label>
        <textarea
          id={inputId}
          rows={3}
          maxLength={200}
          value={q}
          onChange={(e) => remember(e.target.value)}
          placeholder="例如：今年適合換工作嗎？"
          aria-invalid={!!error}
          aria-describedby={error ? `${inputId}-err` : undefined}
          className="block w-full resize-y rounded-none border-[1.5px] border-ink bg-paper-2 px-3 py-2.5 text-base text-ink placeholder:text-muted"
        />
        {error && <p id={`${inputId}-err`} className="mt-1.5 mb-0 text-sm text-cinnabar">{error}</p>}
        <button type="submit" className="mt-2 min-h-12 w-full bg-cinnabar font-serif text-lg font-bold tracking-[4px] text-paper-2 hover:bg-cinnabar-dark">
          幫我看看
        </button>
      </form>

      <div aria-live="polite">
        {submitted !== null && (
          <div className="mt-4 border-[1.5px] border-ink bg-paper-2 p-3">
            {readyMatches.length > 0 ? (
              <>
                <p className="m-0 mb-1 font-bold">照你的問題，可以這樣看：</p>
                <ul className="m-0 list-none p-0">
                  {readyMatches.map((m) => {
                    const f = featureInfo(m.feature);
                    const Icon = FEATURE_ICONS[m.feature];
                    return (
                      <li key={m.feature} className="border-b border-rule last:border-0">
                        <Link href={f.href} className="flex min-h-12 items-center gap-2.5 py-1 text-ink no-underline">
                          <Icon /><span><strong className="font-serif">{f.name}</strong><br /><span className="text-sm text-muted">{m.why}</span></span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </>
            ) : (
              <>
                <p className="m-0 mb-1 font-bold">這個我們看不太出來，你想用哪一種？</p>
                <ul className="m-0 grid list-none grid-cols-2 gap-2 p-0">
                  {FEATURE_LIST.filter((f) => f.ready).map((f) => (
                    <li key={f.key}>
                      <Link href={f.href} className="flex min-h-11 items-center justify-center border border-ink text-ink no-underline">{f.name}</Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
            <p className="m-0 mt-2 text-xs text-muted">這是按你寫的字自動配對的，沒有真人在看。</p>
          </div>
        )}
      </div>

      <p className="mt-3.5 mb-1 text-[13px] text-muted">別人常這樣問：</p>
      <ul className="m-0 list-none border-t border-rule p-0">
        {ASK_EXAMPLES.map((ex) => (
          <li key={ex} className="border-b border-rule">
            <button type="button" onClick={() => submit(ex)} className="min-h-11 w-full px-1 text-left text-ink hover:text-cinnabar">
              「{ex}」
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
