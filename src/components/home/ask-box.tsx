"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { ASK_EXAMPLES, matchAsk } from "@/content/ask-keywords";
import { FEATURE_LIST, featureInfo } from "@/lib/features";
import { FEATURE_ICONS } from "@/components/icons";
import { ASK_STORAGE_KEY } from "@/lib/ask-storage";

/** 輸入框提示字像毛筆一個字一個字寫出來；減少動態時固定顯示第一句 */
function useBrushPlaceholder(active: boolean) {
  const [text, setText] = useState(`例如：${ASK_EXAMPLES[0]}`);
  useEffect(() => {
    if (!active || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let ex = 0, n = 0, pause = 0;
    const t = setInterval(() => {
      const full = ASK_EXAMPLES[ex];
      if (pause > 0) { pause--; return; }
      n++;
      if (n > full.length) { pause = 18; n = 0; ex = (ex + 1) % ASK_EXAMPLES.length; return; }
      setText(`例如：${full.slice(0, n)}`);
    }, 110);
    return () => clearInterval(t);
  }, [active]);
  return text;
}

/** 問事入口：只在瀏覽器比對關鍵字，問題不送出、不放進網址 */
export function AskBox({ variant = "panel" }: { variant?: "panel" | "hero" }) {
  const [q, setQ] = useState("");
  const [focused, setFocused] = useState(false);
  const [submitted, setSubmitted] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [lit, setLit] = useState(0);
  const inputId = useId();
  const resultRef = useRef<HTMLDivElement>(null);
  const placeholder = useBrushPlaceholder(!focused && !q);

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
    setLit((n) => n + 1);
    requestAnimationFrame(() => resultRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }));
  };

  const matches = submitted !== null ? matchAsk(submitted) : [];
  const readyMatches = matches.filter((m) => featureInfo(m.feature).ready);

  const hero = variant === "hero";
  return (
    <section aria-labelledby="ask-h" className={hero ? "rise mx-auto w-full max-w-[640px]" : "panel rise p-4 md:p-6"} style={{ animationDelay: hero ? "500ms" : "700ms" }}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit(q);
        }}
        noValidate
      >
        <label id="ask-h" htmlFor={inputId} className={hero ? "sr-only" : "block font-serif text-lg font-semibold tracking-[1px]"}>你想問什麼？</label>
        {!hero && <p className="mt-0.5 mb-2 text-sm text-muted">寫一句心裡的事就好，我們幫你找合適的方法。</p>}
        {hero ? (
          <div className="flex items-center gap-2 rounded-full border border-gold/30 bg-paper-2/95 p-1.5 pl-4 shadow-[var(--shadow-lift)] transition-shadow focus-within:border-gold/70 focus-within:shadow-[0_0_0_4px_rgb(156_122_53/0.15),var(--shadow-lift)]">
            <FlameIcon />
            <input
              id={inputId}
              type="text"
              maxLength={200}
              value={q}
              onChange={(e) => remember(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              placeholder={placeholder}
              aria-invalid={!!error}
              aria-describedby={error ? `${inputId}-err` : undefined}
              className="min-h-12 min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-[#8a7f70]"
            />
            <button key={lit} type="submit" className={`btn-primary min-h-12 shrink-0 px-5 text-base tracking-[4px] ${lit ? "lamp-on" : ""}`}>
              <LampIcon />點燈
            </button>
          </div>
        ) : (
          <div className="sm:flex sm:gap-3">
            <textarea
              id={inputId}
              rows={2}
              maxLength={200}
              value={q}
              onChange={(e) => remember(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              placeholder={placeholder}
              aria-invalid={!!error}
              aria-describedby={error ? `${inputId}-err` : undefined}
              className="field min-h-[84px] resize-none sm:min-h-[60px] sm:flex-1"
            />
            <button key={lit} type="submit" className={`btn-primary mt-3 w-full sm:mt-0 sm:w-auto sm:shrink-0 ${lit ? "lamp-on" : ""}`}>
              <LampIcon />點燈開問
            </button>
          </div>
        )}
        {error && <p id={`${inputId}-err`} className={`mt-1.5 mb-0 text-sm text-cinnabar ${hero ? "text-center" : ""}`}>{error}</p>}
      </form>

      {!hero && <p className="mt-3 mb-1.5 text-[13px] text-muted">別人常這樣問：</p>}
      <ul className={`m-0 flex list-none flex-wrap gap-2 p-0 ${hero ? "mt-4 justify-center" : ""}`} aria-label="例句">
        {ASK_EXAMPLES.map((ex) => (
          <li key={ex}>
            <button type="button" onClick={() => submit(ex)} className={`chip ${hero ? "bg-paper-2/80" : ""}`}>{ex.replace(/？$/, "")}</button>
          </li>
        ))}
      </ul>
      {hero && <p className="mt-3 mb-0 text-center text-xs text-muted">你寫的字只在這部手機上比對，不會送出，也沒有真人在看。</p>}

      <div aria-live="polite" ref={resultRef}>
        {submitted !== null && (
          <div className={`rise mt-4 rounded-xl border border-line bg-paper-2 p-3 ${hero ? "text-left shadow-[var(--shadow-soft)]" : ""}`}>
            {readyMatches.length > 0 ? (
              <>
                <p className="m-0 mb-1 font-medium">照你的問題，可以這樣看：</p>
                <ul className="m-0 list-none p-0">
                  {readyMatches.map((m) => {
                    const f = featureInfo(m.feature);
                    const Icon = FEATURE_ICONS[m.feature];
                    return (
                      <li key={m.feature} className="border-b border-line last:border-0">
                        <Link href={f.href} className="group flex min-h-12 items-center gap-3 py-1.5 text-ink no-underline">
                          <Icon className="shrink-0 text-cinnabar" />
                          <span className="flex-1"><strong className="font-serif font-semibold">{f.name}</strong><br /><span className="text-sm text-muted">{m.why}</span></span>
                          <span aria-hidden="true" className="text-gold transition-transform group-hover:translate-x-1">›</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </>
            ) : (
              <>
                <p className="m-0 mb-2 font-medium">這個我們看不太出來，你想用哪一種？</p>
                <ul className="m-0 grid list-none grid-cols-3 gap-2 p-0">
                  {FEATURE_LIST.filter((f) => f.ready).map((f) => (
                    <li key={f.key}>
                      <Link href={f.href} className="btn-ghost w-full px-2 text-ink no-underline">{f.name}</Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {!hero && <p className="m-0 mt-2 text-xs text-muted">這是按你寫的字自動配對的，沒有真人在看。</p>}
          </div>
        )}
      </div>
    </section>
  );
}

function LampIcon() {
  return (
    <svg width="18" height="22" viewBox="0 0 18 22" aria-hidden="true" className="-ml-1">
      <path d="M9 2 C6 6 5.5 8.5 9 11 C12.5 8.5 12 6 9 2z" fill="#f3d9a0" />
      <path d="M3 13 h12 l-2 6 h-8z" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  );
}

function FlameIcon() {
  return (
    <svg width="16" height="22" viewBox="0 0 16 22" aria-hidden="true" className="shrink-0">
      <path d="M8 1 C4 7 3 10 5 13 C6 15 10 15 11 13 C13 10 12 7 8 1z" fill="#e8a33b" />
      <path d="M8 7 C6.5 10 6.5 11.5 8 13 C9.5 11.5 9.5 10 8 7z" fill="#f7dc9a" />
      <path d="M4 17 h8 M6 20 h4" stroke="#9c7a35" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}
