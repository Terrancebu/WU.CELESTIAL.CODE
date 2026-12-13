"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Turnstile } from "@/components/turnstile";
import { useQuota } from "@/components/use-quota";
import { Notice, QuotaExhausted } from "@/components/states/notice";
import { toChineseNum } from "@/components/ritual/illustrations";
import { JiaoStage, StickReveal, TubeStage } from "@/components/ritual/games";
import { requestMotionPermission, useRitualPrefs, useShake } from "@/components/ritual/use-ritual-prefs";
import { RitualPrefsBar } from "@/components/ritual/ritual-prefs-bar";
import { ASK_STORAGE_KEY } from "@/lib/ask-storage";
import type { QianPoem } from "@/content/qian/guandi100";

type Phase = "write" | "shaking" | "stick" | "tossing" | "landing" | "jiao" | "result";
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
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

  const step = phase === "write" ? 0 : phase === "shaking" ? 1 : phase === "stick" ? 2 : phase === "tossing" || phase === "landing" || phase === "jiao" ? 3 : 4;
  const onToken = useCallback((t: string | null) => setToken(t), []);

  const shake = useCallback(async () => {
    if (phase !== "write" && phase !== "jiao") return;
    setError("");
    if (!navigator.onLine) return setError("網路好像斷了，你寫的問題還在，接上網再搖。");
    let sid = sessionId;
    setPhase("shaking");
    const anim = prefs.skipAnim ? null : wait(1400);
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
      const err = e as { code?: string; error?: string };
      if (err.code === "QUOTA_DEVICE" || err.code === "QUOTA_IP") setExhausted(true);
      if (err.code === "TOO_MANY" || err.code === "NOT_FOUND") setSessionId(null);
      setError(err.error ?? (navigator.onLine ? "系統打了個盹，你的次數沒有被扣。等一下再試。" : "網路好像斷了，你寫的問題還在，接上網再搖。"));
      setPhase("write");
    }
  }, [phase, sessionId, token, prefs.skipAnim]);

  useShake(motionOn && (phase === "write" || phase === "jiao") && !exhausted, shake);

  async function toss() {
    if (!draw) return;
    if (phase !== "stick") return;
    setPhase("tossing");
    if (!prefs.skipAnim) {
      await wait(1100);
      setPhase("landing");
      await wait(1000);
    }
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

  const onStage = phase === "write" || phase === "shaking";
  return (
    <div className="mt-6">
      <div className="flex gap-1.5" role="img" aria-label={`第 ${step + 1} 步，共 5 步：${STEPS[step]}`}>
        {STEPS.map((s, i) => <span key={s} className={`h-[3px] flex-1 rounded-full transition-colors duration-500 ${i <= step ? "bg-cinnabar" : "bg-sand"}`} />)}
      </div>
      <p className="mt-1.5 mb-0 text-xs tracking-[2px] text-sepia">第{"一二三四五"[step]}步 · {STEPS[step]}</p>

      {onStage && (
        <div className="mt-4">
          <label htmlFor={`${id}-q`} className="block font-serif text-lg font-semibold">靜下心，寫下想問的事</label>
          <p className="m-0 text-sm text-muted">一次問一件事。寫在這裡只是幫你想清楚，不會送出。</p>
          <textarea id={`${id}-q`} rows={2} maxLength={200} value={question}
            onChange={(e) => { setQuestion(e.target.value); sessionStorage.setItem("wu:qian-q", e.target.value); }}
            placeholder="例如：跟老闆談加薪，順不順？" className="field mt-2 resize-none" />
        </div>
      )}
      {!onStage && phase !== "result" && question && (
        <p className="mt-4 mb-0 rounded-xl border border-line bg-paper-2 px-4 py-2.5 text-sm"><span className="text-xs text-sepia">你問的</span><br />{question}</p>
      )}

      {phase !== "result" && (
        <div className="mt-2">
          {(onStage || phase === "jiao") && !out && (
            <TubeStage busy={phase === "shaking"} disabled={false} onTrigger={shake} skipAnim={prefs.skipAnim} sound={prefs.sound} />
          )}
          {draw && (phase === "stick" || phase === "tossing" || phase === "landing") && (
            <div className="grid items-end gap-2 sm:grid-cols-[120px_minmax(0,1fr)]">
              <StickReveal number={draw.number} skipAnim={prefs.skipAnim} />
              <JiaoStage jiao={phase === "landing" ? draw.jiao : null} flying={phase === "tossing"} disabled={phase !== "stick"} onToss={toss} skipAnim={prefs.skipAnim} sound={prefs.sound} hint="往上甩茭杯，問神明是不是這支" />
            </div>
          )}
        </div>
      )}

      <div aria-live="polite">
        {phase === "write" && !out && <p className="m-0 text-center text-sm text-sepia">按住籤筒左右甩，或者按下面的「搖籤」</p>}
        {phase === "stick" && draw && (
          <div className="mt-2 text-center">
            <h2 ref={liveRef} tabIndex={-1} className="m-0 font-serif text-2xl font-semibold tracking-[2px] outline-none">第{toChineseNum(draw.number)}籤</h2>
            <p className="m-0 text-sm text-muted">擲茭問一下神明，是不是這一支。</p>
          </div>
        )}
        {phase === "jiao" && draw && (
          <div className="mt-2 text-center">
            <h2 ref={liveRef} tabIndex={-1} className="m-0 font-serif text-2xl font-semibold tracking-[2px] outline-none">{draw.jiaoText.name}</h2>
            <p className="m-0 text-sm text-muted">{draw.jiaoText.shape}。神明還沒點頭，這支籤先放回去，再搖一次。這次不另外扣次數。</p>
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
            {(phase === "write" || phase === "shaking" || phase === "jiao") && (
              <button type="button" onClick={shake} disabled={phase === "shaking"} className="btn-primary w-full">
                {phase === "shaking" ? "搖籤中……" : phase === "jiao" ? "再搖一次" : "搖籤"}
              </button>
            )}
            {phase === "stick" && (
              <button type="button" onClick={toss} className="btn-primary w-full">擲茭確認</button>
            )}
            {phase === "write" && !sessionId && (
              <p className="m-0 text-center text-sm text-muted">
                {quota.status === "ready" && remaining !== undefined ? <>本月剩 <strong className="text-cinnabar">{remaining}</strong> 次免費求籤。擲到聖茭、看到籤詩才扣 1 次。</> : "正在查本月次數……"}
              </p>
            )}
            {(phase === "write" || phase === "jiao") && !motionOn && (
              <button type="button" onClick={enableMotion} className="mx-auto min-h-11 text-sm text-muted underline underline-offset-4">改用搖手機（會先問你感應器權限）</button>
            )}
            {motionMsg && <p className="m-0 text-center text-sm text-muted">{motionMsg}</p>}
            <div className="flex justify-center"><RitualPrefsBar {...prefs} /></div>
          </div>
        )
      )}

      {phase === "result" && draw && <QianResult draw={draw} question={question} liveRef={liveRef} onRestart={restart} />}
    </div>
  );
}

function QianResult({ draw, question, liveRef, onRestart }: { draw: Draw; question: string; liveRef: React.RefObject<HTMLHeadingElement | null>; onRestart: () => void }) {
  return (
    <section className="panel rise mt-6 p-5 md:p-8" aria-labelledby="qian-result-h">
      <p className="m-0 text-sm text-muted">聖茭，神明點頭了。{question && <>你問的是：「{question}」</>}</p>
      <h2 id="qian-result-h" ref={liveRef} tabIndex={-1} className="mt-1 mb-0 border-b border-line pb-3 font-serif text-2xl font-semibold tracking-[2px] outline-none">
        {draw.set}　第{toChineseNum(draw.number)}籤{draw.poem && <span className="ml-2 text-base text-cinnabar">{draw.poem.grade}</span>}
      </h2>
      {draw.poem ? (
        <>
          <div className="mt-4 flex justify-center rounded-xl bg-paper py-6">
            <p className="m-0 font-serif text-xl leading-loose font-bold tracking-[4px] [writing-mode:vertical-rl]">
              {draw.poem.poem.map((l, i) => <span key={i} className="block">{l}</span>)}
            </p>
          </div>
          {draw.source && <p className="mt-1 text-xs text-muted">出處：{draw.source}</p>}
          <h3 className="mt-6 mb-1 font-serif text-lg font-semibold">白話說</h3>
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
      <button type="button" onClick={onRestart} className="btn-ghost mt-6 w-full">再求一支</button>
    </section>
  );
}
