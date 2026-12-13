"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { animate } from "motion";
import { Turnstile } from "@/components/turnstile";
import { useQuota } from "@/components/use-quota";
import { Notice, QuotaExhausted } from "@/components/states/notice";
import { JiaoPair, QianTube, Stick, toChineseNum } from "@/components/ritual/illustrations";
import { knock, requestMotionPermission, useRitualPrefs, useShake } from "@/components/ritual/use-ritual-prefs";
import { RitualPrefsBar } from "@/components/ritual/ritual-prefs-bar";
import { ASK_STORAGE_KEY } from "@/lib/ask-storage";
import type { QianPoem } from "@/content/qian/guandi100";

type Phase = "write" | "shaking" | "stick" | "tossing" | "jiao" | "result";
interface Draw {
  number: number;
  jiao: "sheng" | "xiao" | "yin";
  jiaoText: { name: string; shape: string; meaning: string };
  done: boolean;
  attemptNo: number;
  poem: QianPoem | null;
  set: string;
  source: string | null;
}

const STEPS = ["寫問題", "搖籤", "出籤", "擲茭", "解籤"];
const STATE_KEY = "wu:qian-state";

export function QianFlow() {
  const id = useId();
  const [question, setQuestion] = useState("");
  const [phase, setPhase] = useState<Phase>("write");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [draw, setDraw] = useState<Draw | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [exhausted, setExhausted] = useState(false);
  const [motionOn, setMotionOn] = useState(false);
  const [motionMsg, setMotionMsg] = useState("");
  const prefs = useRitualPrefs();
  const quota = useQuota();
  const tubeRef = useRef<HTMLDivElement>(null);
  const jiaoRef = useRef<HTMLDivElement>(null);
  const liveRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    // 問題文字只放本分頁，返回不清空；已完成的結果也可重開
    const q = sessionStorage.getItem("wu:qian-q") ?? sessionStorage.getItem(ASK_STORAGE_KEY) ?? "";
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setQuestion(q);
    try {
      const st = JSON.parse(sessionStorage.getItem(STATE_KEY) ?? "null");
      if (st?.draw?.done) {
        setDraw(st.draw);
        setSessionId(st.sessionId);
        setPhase("result");
      }
    } catch {}
  }, []);

  const step = phase === "write" ? 0 : phase === "shaking" ? 1 : phase === "stick" ? 2 : phase === "tossing" || phase === "jiao" ? 3 : 4;
  const onToken = useCallback((t: string | null) => setToken(t), []);

  const shake = useCallback(async () => {
    if (phase !== "write" && phase !== "jiao") return;
    setError("");
    if (!navigator.onLine) return setError("網路好像斷了，你寫的問題還在，接上網再搖。");
    let sid = sessionId;
    setPhase("shaking");
    const anim =
      !prefs.skipAnim && tubeRef.current
        ? animate(tubeRef.current, { rotate: [0, -9, 8, -7, 6, -4, 3, 0], y: [0, -4, 0, -3, 0, -2, 0, 0] }, { duration: 1.3 })
        : null;
    if (prefs.sound) knock(6);
    try {
      if (!sid) {
        const r = await fetch("/api/qian/start", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ turnstileToken: token }) });
        const d = await r.json();
        if (!r.ok) throw d;
        sid = d.sessionId as string;
        setSessionId(sid);
      }
      const r = await fetch("/api/qian/draw", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sessionId: sid }) });
      const d = await r.json();
      if (!r.ok) throw d;
      await anim;
      setDraw(d);
      setPhase("stick");
      requestAnimationFrame(() => liveRef.current?.focus());
    } catch (e) {
      anim?.stop();
      const err = e as { code?: string; error?: string };
      if (err.code === "QUOTA_DEVICE" || err.code === "QUOTA_IP") setExhausted(true);
      if (err.code === "TOO_MANY" || err.code === "NOT_FOUND") setSessionId(null);
      setError(err.error ?? (navigator.onLine ? "系統打了個盹，你的次數沒有被扣。等一下再試。" : "網路好像斷了，你寫的問題還在，接上網再搖。"));
      setPhase("write");
    }
  }, [phase, sessionId, token, prefs.skipAnim, prefs.sound]);

  useShake(motionOn && (phase === "write" || phase === "jiao") && !exhausted, shake);

  async function toss() {
    if (!draw) return;
    setPhase("tossing");
    if (prefs.sound) knock(2);
    if (!prefs.skipAnim && jiaoRef.current) await animate(jiaoRef.current, { y: [0, -60, 0, -10, 0], rotate: [0, 180, 360, 370, 360] }, { duration: 0.9 });
    if (draw.done) {
      setPhase("result");
      sessionStorage.setItem(STATE_KEY, JSON.stringify({ sessionId, draw }));
      quota.reload();
    } else setPhase("jiao");
    requestAnimationFrame(() => liveRef.current?.focus());
  }

  function restart() {
    sessionStorage.removeItem(STATE_KEY);
    setDraw(null);
    setSessionId(null);
    setPhase("write");
  }

  async function enableMotion() {
    const p = await requestMotionPermission();
    if (p === "granted") {
      setMotionOn(true);
      setMotionMsg("已開啟：拿穩手機，用力搖兩下就會出籤。");
    } else setMotionMsg(p === "unsupported" ? "這部裝置不支援搖晃感應，用按鈕就可以。" : "沒有拿到感應器權限，用按鈕就可以。");
  }

  const remaining = quota.features.qian?.remaining;
  const out = exhausted || (quota.status === "ready" && remaining === 0 && phase === "write" && !sessionId);

  return (
    <div className="mt-4">
      <ol className="m-0 flex list-none gap-1 p-0 text-xs" aria-label="求籤步驟">
        {STEPS.map((s, i) => (
          <li key={s} aria-current={i === step ? "step" : undefined} className={`flex-1 border-t-[3px] pt-1 text-center ${i <= step ? "border-ink" : "border-rule text-muted"}`}>{s}</li>
        ))}
      </ol>

      {(phase === "write" || phase === "shaking") && (
        <div className="mt-5">
          <label htmlFor={`${id}-q`} className="block font-serif text-lg font-black">靜下心，寫下想問的事</label>
          <p className="m-0 text-sm text-muted">一次問一件事。寫在這裡只是幫你想清楚，不會送出。</p>
          <textarea id={`${id}-q`} rows={2} maxLength={200} value={question}
            onChange={(e) => { setQuestion(e.target.value); sessionStorage.setItem("wu:qian-q", e.target.value); }}
            placeholder="例如：跟老闆談加薪，順不順？" className="mt-2 block w-full rounded-none border-[1.5px] border-ink bg-paper-2 px-3 py-2 text-base" />
        </div>
      )}

      {phase !== "result" && (
        <div className="mt-5 flex flex-col items-center">
          {(phase === "write" || phase === "shaking") && (
            <div ref={tubeRef} className="origin-bottom"><QianTube className="h-44 w-auto" /></div>
          )}
          {draw && phase !== "write" && phase !== "shaking" && (
            <div className="flex items-center gap-6">
              <Stick number={draw.number} />
              <div ref={jiaoRef}><JiaoPair jiao={phase === "jiao" ? draw.jiao : null} className="h-20 w-auto" /></div>
            </div>
          )}
        </div>
      )}

      <div aria-live="polite">
        {phase === "stick" && draw && (
          <div className="mt-4 text-center">
            <h2 ref={liveRef} tabIndex={-1} className="m-0 font-serif text-2xl font-black outline-none">第{toChineseNum(draw.number)}籤</h2>
            <p className="m-0 text-sm">擲茭問一下神明，是不是這一支。</p>
          </div>
        )}
        {phase === "jiao" && draw && (
          <div className="mt-4 text-center">
            <h2 ref={liveRef} tabIndex={-1} className="m-0 font-serif text-2xl font-black outline-none">{draw.jiaoText.name}</h2>
            <p className="m-0 text-sm">{draw.jiaoText.shape}。神明還沒點頭，這支籤先放回去，再搖一次。這次不另外扣次數。</p>
          </div>
        )}
      </div>

      {error && <Notice tone="error" title={error} />}

      {phase !== "result" && (
        out ? (
          <QuotaExhausted resetLabel={quota.resetLabel} />
        ) : (
          <div className="mt-5 grid gap-2">
            {phase === "write" && !sessionId && <Turnstile onToken={onToken} />}
            {phase === "write" && !sessionId && (
              <p className="m-0 text-sm">
                {quota.status === "ready" && remaining !== undefined ? <>本月剩 <strong className="text-cinnabar">{remaining}</strong> 次免費求籤。擲到聖茭、看到籤詩才扣 1 次。</> : "正在查本月次數……"}
              </p>
            )}
            {(phase === "write" || phase === "shaking" || phase === "jiao") && (
              <button type="button" onClick={shake} disabled={phase === "shaking"} className="min-h-12 bg-cinnabar font-serif text-lg font-bold tracking-[4px] text-paper-2 disabled:opacity-60">
                {phase === "shaking" ? "搖籤中……" : phase === "jiao" ? "再搖一次" : "搖籤筒"}
              </button>
            )}
            {phase === "stick" && (
              <button type="button" onClick={toss} className="min-h-12 bg-cinnabar font-serif text-lg font-bold tracking-[4px] text-paper-2">擲茭確認</button>
            )}
            {(phase === "write" || phase === "jiao") && !motionOn && (
              <button type="button" onClick={enableMotion} className="min-h-11 border border-ink text-sm">改用搖手機的方式</button>
            )}
            {motionMsg && <p className="m-0 text-sm text-muted">{motionMsg}</p>}
            <RitualPrefsBar {...prefs} />
          </div>
        )
      )}

      {phase === "result" && draw && <QianResult draw={draw} question={question} liveRef={liveRef} onRestart={restart} />}
    </div>
  );
}

function QianResult({ draw, question, liveRef, onRestart }: { draw: Draw; question: string; liveRef: React.RefObject<HTMLHeadingElement | null>; onRestart: () => void }) {
  return (
    <section className="mt-6" aria-labelledby="qian-result-h">
      <p className="m-0 text-sm text-muted">聖茭，神明點頭了。{question && <>你問的是：「{question}」</>}</p>
      <h2 id="qian-result-h" ref={liveRef} tabIndex={-1} className="mt-1 mb-0 border-b-2 border-ink pb-1 font-serif text-2xl font-black outline-none">
        {draw.set}　第{toChineseNum(draw.number)}籤{draw.poem && <span className="ml-2 text-base text-cinnabar">{draw.poem.grade}</span>}
      </h2>
      {draw.poem ? (
        <>
          <div className="mt-4 flex justify-center border-[1.5px] border-ink bg-paper-2 py-4">
            <p className="m-0 font-serif text-xl leading-loose font-bold tracking-[4px] [writing-mode:vertical-rl]">
              {draw.poem.poem.map((l, i) => <span key={i} className="block">{l}</span>)}
            </p>
          </div>
          {draw.source && <p className="mt-1 text-xs text-muted">出處：{draw.source}</p>}
          <h3 className="mt-5 mb-1 font-serif text-lg font-black">白話</h3>
          <dl className="m-0 grid gap-2">
            {draw.poem.plain.map((p) => (
              <div key={p.topic}><dt className="font-bold">{p.topic}</dt><dd className="m-0">{p.text}</dd></div>
            ))}
          </dl>
          <p className="mt-4 text-sm text-muted">健康、法律、錢財的事，籤詩只是參考，請找醫生、律師或理財專業人士商量。</p>
        </>
      ) : (
        <Notice title="籤詩正在校對中">
          <p className="m-0">第{toChineseNum(draw.number)}籤的籤文還在核對可靠的版本，核對好會補上。（開發版提示，正式上線前會補齊一百首）</p>
        </Notice>
      )}
      <button type="button" onClick={onRestart} className="mt-6 min-h-12 w-full border-[1.5px] border-ink">再求一支</button>
    </section>
  );
}
