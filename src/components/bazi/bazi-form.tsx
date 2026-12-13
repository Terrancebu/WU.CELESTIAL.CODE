"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Turnstile } from "@/components/turnstile";
import { useQuota } from "@/components/use-quota";
import { Notice, QuotaExhausted } from "@/components/states/notice";
import { PRICE_SEN } from "@/lib/pricing";
import { BIRTHPLACES } from "@/server/astro/birthplace";
import type { BaziChart } from "@/server/astro/bazi";
import type { ReadingSection } from "@/server/astro/bazi-reading";
import { BaziResult } from "./bazi-result";
import { LiunianResultView } from "@/components/liunian/liunian-result";

interface FormState {
  calendar: "solar" | "lunar";
  year: string;
  month: string;
  day: string;
  isLeapMonth: boolean;
  time: string;
  timeUnknown: boolean;
  gender: "" | "male" | "female";
  birthplace: string;
  trueSolar: boolean;
  ziRule: "23" | "00";
}

const EMPTY: FormState = {
  calendar: "solar", year: "", month: "", day: "", isLeapMonth: false, time: "", timeUnknown: false,
  gender: "", birthplace: "", trueSolar: false, ziRule: "23",
};
// 出生資料表單八字與流年大運共用；結果各自存
const FORM_KEY = "wu:bazi-form";

const KINDS = {
  bazi: { endpoint: "/api/bazi", resultKey: "wu:bazi-result", feature: "bazi", busy: "排盤中……", submit: "排盤" },
  liunian: { endpoint: "/api/liunian", resultKey: "wu:liunian-result", feature: "liunian", busy: "推算中……", submit: "看流年大運" },
} as const;
type Kind = keyof typeof KINDS;

export interface BaziResponse {
  readingId: string;
  charged: boolean;
  remaining: number;
  chart: BaziChart;
  sections: ReadingSection[];
}

type Errors = Partial<Record<keyof FormState | "form", string>>;

function validate(f: FormState): Errors {
  const e: Errors = {};
  const y = Number(f.year);
  if (!f.year) e.year = "請填出生年份，例如 1990。";
  else if (!Number.isInteger(y) || y < 1900 || y > 2100) e.year = "年份請填 1900 到 2100 之間的四位數字。";
  if (!f.month) e.month = "請選月份。";
  if (!f.day) e.day = "請選日子。";
  if (!f.timeUnknown && !f.time) e.time = "請填出生時間，不知道的話勾選「時辰不詳」。";
  if (!f.gender) e.gender = "請選性別。";
  if (!f.birthplace) e.birthplace = "請選出生地，時區和真太陽時要用到。";
  return e;
}

export function BaziForm({ kind = "bazi" }: { kind?: Kind }) {
  const K = KINDS[kind];
  const RESULT_KEY = K.resultKey;
  const id = useId();
  const [f, setF] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [token, setToken] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [result, setResult] = useState<any>(null);
  const [exhausted, setExhausted] = useState(false);
  const quota = useQuota();
  const resultRef = useRef<HTMLDivElement>(null);
  const errorRef = useRef<HTMLDivElement>(null);

  // 返回上一步不清空：表單與結果存在本分頁 sessionStorage
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(FORM_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved) setF({ ...EMPTY, ...JSON.parse(saved) });
      const r = sessionStorage.getItem(RESULT_KEY);
      if (r) setResult(JSON.parse(r));
    } catch {}
  }, [RESULT_KEY]);

  const update = <K extends keyof FormState>(k: K, v: FormState[K]) => {
    setF((prev) => {
      const next = { ...prev, [k]: v };
      sessionStorage.setItem(FORM_KEY, JSON.stringify(next));
      return next;
    });
    setErrors((e) => ({ ...e, [k]: undefined, form: undefined }));
  };

  const onToken = useCallback((t: string | null) => setToken(t), []);
  const q = quota.features[K.feature];
  const remaining = q?.remaining;

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    const e = validate(f);
    if (Object.keys(e).length) {
      setErrors({ ...e, form: "有幾欄要再看一下，紅字寫了怎樣改。" });
      requestAnimationFrame(() => errorRef.current?.focus());
      return;
    }
    if (!navigator.onLine) {
      setErrors({ form: "網路好像斷了。你填的資料還在，接上網再按一次。" });
      return;
    }
    if (!token) {
      setErrors({ form: "請先完成下面的安全驗證。" });
      return;
    }
    setBusy(true);
    setErrors({});
    try {
      const res = await fetch(K.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          input: {
            calendar: f.calendar, year: Number(f.year), month: Number(f.month), day: Number(f.day),
            isLeapMonth: f.calendar === "lunar" && f.isLeapMonth, time: f.timeUnknown ? null : f.time,
            timeUnknown: f.timeUnknown, gender: f.gender, birthplace: f.birthplace, trueSolar: f.trueSolar, ziRule: f.ziRule,
          },
          turnstileToken: token,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.code === "QUOTA_DEVICE" || data.code === "QUOTA_IP" || data.code === "PAY_REQUIRED") setExhausted(true);
        else if (data.field) setErrors({ [data.field]: data.error, form: "有一欄要再看一下。" });
        else setErrors({ form: data.error ?? "出了點問題，你的次數沒有被扣。等一下再試。" });
        return;
      }
      setResult(data);
      sessionStorage.setItem(RESULT_KEY, JSON.stringify(data));
      quota.reload();
      requestAnimationFrame(() => resultRef.current?.focus());
    } catch {
      setErrors({ form: navigator.onLine ? "系統打了個盹，你的次數沒有被扣。等一下再試。" : "網路好像斷了。你填的資料還在，接上網再按一次。" });
    } finally {
      setBusy(false);
    }
  }

  const clearAll = () => {
    sessionStorage.removeItem(FORM_KEY);
    sessionStorage.removeItem(RESULT_KEY);
    setF(EMPTY);
    setResult(null);
    setErrors({});
  };

  const err = (k: keyof FormState) =>
    errors[k] ? <p id={`${id}-${k}-err`} className="mt-1 mb-0 text-sm text-cinnabar">{errors[k]}</p> : null;
  const describedBy = (k: keyof FormState, hint?: string) =>
    [errors[k] ? `${id}-${k}-err` : "", hint ?? ""].filter(Boolean).join(" ") || undefined;
  const fieldCls = "field";
  const legendCls = "mb-1 p-0 text-sm text-muted";

  const days = f.calendar === "lunar" ? 30 : 31;
  const credits = q?.credits ?? 0;
  const outOfQuota = exhausted || (quota.status === "ready" && remaining === 0 && credits === 0);

  return (
    <>
      <form onSubmit={submit} noValidate className="panel mt-6 grid gap-5 p-4 md:p-6" aria-describedby={`${id}-privacy`}>
        <div ref={errorRef} tabIndex={-1} className="outline-none">
          {errors.form && <Notice tone="error" title={errors.form} />}
        </div>

        <fieldset className="m-0 border-0 p-0">
          <legend className={legendCls}>曆法</legend>
          <div className="grid grid-cols-2 gap-1 rounded-full border border-sand bg-paper-2 p-1">
            {(["solar", "lunar"] as const).map((c) => (
              <label key={c} className={`flex min-h-11 cursor-pointer items-center justify-center rounded-full transition-colors ${f.calendar === c ? "bg-ink text-paper" : "text-ink-soft"} has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-cinnabar`}>
                <input type="radio" name="calendar" value={c} checked={f.calendar === c} onChange={() => update("calendar", c)} className="sr-only" />
                {c === "solar" ? "陽曆（西曆）" : "農曆"}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="m-0 border-0 p-0">
          <legend className={legendCls}>出生日期</legend>
          <div className="grid grid-cols-[1.3fr_1fr_1fr] gap-2">
            <div>
              <label htmlFor={`${id}-y`} className="sr-only">年</label>
              <input id={`${id}-y`} inputMode="numeric" autoComplete="off" placeholder="年，如 1990" value={f.year}
                onChange={(e) => update("year", e.target.value.replace(/\D/g, "").slice(0, 4))}
                aria-invalid={!!errors.year} aria-describedby={describedBy("year")} className={fieldCls} />
            </div>
            <div>
              <label htmlFor={`${id}-m`} className="sr-only">月</label>
              <select id={`${id}-m`} value={f.month} onChange={(e) => update("month", e.target.value)} aria-invalid={!!errors.month} aria-describedby={describedBy("month")} className={fieldCls}>
                <option value="">月</option>
                {Array.from({ length: 12 }, (_, i) => <option key={i} value={i + 1}>{i + 1} 月</option>)}
              </select>
            </div>
            <div>
              <label htmlFor={`${id}-d`} className="sr-only">日</label>
              <select id={`${id}-d`} value={f.day} onChange={(e) => update("day", e.target.value)} aria-invalid={!!errors.day} aria-describedby={describedBy("day")} className={fieldCls}>
                <option value="">日</option>
                {Array.from({ length: days }, (_, i) => <option key={i} value={i + 1}>{f.calendar === "lunar" ? LUNAR_DAYS[i] : `${i + 1} 日`}</option>)}
              </select>
            </div>
          </div>
          {err("year")}{err("month")}{err("day")}
          {f.calendar === "lunar" && (
            <label className="mt-2 flex min-h-11 items-center gap-2">
              <input type="checkbox" checked={f.isLeapMonth} onChange={(e) => update("isLeapMonth", e.target.checked)} className="size-5 accent-cinnabar" aria-describedby={describedBy("isLeapMonth")} />
              這個月是閏月
            </label>
          )}
          {err("isLeapMonth")}
        </fieldset>

        <div>
          <label htmlFor={`${id}-t`} className={`${legendCls} block`}>出生時間（24 小時制）</label>
          <input id={`${id}-t`} type="time" value={f.timeUnknown ? "" : f.time} disabled={f.timeUnknown}
            onChange={(e) => update("time", e.target.value)} aria-invalid={!!errors.time} aria-describedby={describedBy("time")}
            className={`${fieldCls} disabled:opacity-50`} />
          {err("time")}
          <label className="mt-1 flex min-h-11 items-center gap-2">
            <input type="checkbox" checked={f.timeUnknown} onChange={(e) => update("timeUnknown", e.target.checked)} className="size-5 accent-cinnabar" />
            時辰不詳
          </label>
          {f.timeUnknown && <p className="m-0 text-sm text-muted">沒關係，照樣可以排。只是時柱不排，和它有關的內容也不會講。</p>}
        </div>

        <fieldset className="m-0 border-0 p-0">
          <legend className={legendCls}>性別</legend>
          <div className="grid grid-cols-2 gap-1 rounded-full border border-sand bg-paper-2 p-1" aria-describedby={describedBy("gender")}>
            {(["male", "female"] as const).map((g) => (
              <label key={g} className={`flex min-h-11 cursor-pointer items-center justify-center rounded-full transition-colors ${f.gender === g ? "bg-ink text-paper" : "text-ink-soft"} has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-cinnabar`}>
                <input type="radio" name="gender" value={g} checked={f.gender === g} onChange={() => update("gender", g)} className="sr-only" />
                {g === "male" ? "男" : "女"}
              </label>
            ))}
          </div>
          {err("gender")}
        </fieldset>

        <div>
          <label htmlFor={`${id}-p`} className={`${legendCls} block`}>出生地</label>
          <select id={`${id}-p`} value={f.birthplace} onChange={(e) => update("birthplace", e.target.value)} aria-invalid={!!errors.birthplace} aria-describedby={describedBy("birthplace")} className={fieldCls}>
            <option value="">選州屬</option>
            {BIRTHPLACES.map((b) => <option key={b.code} value={b.code}>{b.name}</option>)}
          </select>
          {err("birthplace")}
        </div>

        <details className="border-t border-line pt-1">
          <summary className="flex min-h-11 items-center justify-between font-medium">進階設定<span aria-hidden="true" className="text-cinnabar">＋</span></summary>
          <div className="grid gap-4 pb-2">
            <div>
              <label className="flex min-h-11 items-center justify-between gap-3">
                <span>用真太陽時</span>
                <input type="checkbox" role="switch" checked={f.trueSolar} onChange={(e) => update("trueSolar", e.target.checked)} className="size-5 accent-cinnabar" aria-describedby={`${id}-ts-hint`} />
              </label>
              <p id={`${id}-ts-hint`} className="m-0 text-sm text-muted">
                鐘錶時間是按時區算的，太陽真正走到的位置會有出入。馬來西亞在時區偏西，吉隆坡的真太陽時大約比鐘錶慢一個多鐘頭，所以打開後時辰可能往前跳一個。
              </p>
            </div>
            <fieldset className="m-0 border-0 p-0">
              <legend className={legendCls}>子時換日</legend>
              {(["23", "00"] as const).map((r) => (
                <label key={r} className="flex min-h-11 items-center gap-2">
                  <input type="radio" name="zi" checked={f.ziRule === r} onChange={() => update("ziRule", r)} className="size-5 accent-cinnabar" />
                  {r === "23" ? "晚上 11 點換日（預設）" : "半夜 12 點換日"}
                </label>
              ))}
              <p className="m-0 text-sm text-muted">只影響晚上 11 點到 12 點出生的人：選「11 點換日」，日柱就算下一天。</p>
            </fieldset>
          </div>
        </details>

        <p id={`${id}-privacy`} className="m-0 text-[13px] text-muted">你填的出生日期和時間不會存進資料庫，也不會出現在網址或分享圖裡。</p>

        {outOfQuota ? (
          <QuotaExhausted resetLabel={quota.resetLabel} priceSen={q?.priceSen ?? PRICE_SEN} shared={kind === "bazi"} />
        ) : (
          <>
            <Turnstile onToken={onToken} />
            <p className="m-0 text-sm" aria-live="polite">
              {quota.status === "ready" && remaining !== undefined ? remaining > 0 ? (kind === "bazi" ? <>八字和紫微合計，本月還有 <strong className="text-cinnabar">{remaining}</strong> 次免費，看到結果才扣。</> : <>預覽版不收費，還有 <strong className="text-cinnabar">{remaining}</strong> 次。</>) : <>已付款，還有 <strong className="text-cinnabar">{credits}</strong> 次可以看，看到結果才扣。</> : quota.status === "offline" ? "網路好像斷了，接上網才能送出。" : "正在查次數……"}
            </p>
            <button type="submit" disabled={busy} className="btn-primary w-full">
              {busy ? K.busy : K.submit}
            </button>
          </>
        )}
      </form>

      <div ref={resultRef} tabIndex={-1} className="outline-none">
        {result && (kind === "bazi" ? <BaziResult data={result} onCleared={clearAll} /> : <LiunianResultView data={result} onCleared={clearAll} />)}
      </div>
    </>
  );
}

const LUNAR_DAYS = ["初一","初二","初三","初四","初五","初六","初七","初八","初九","初十","十一","十二","十三","十四","十五","十六","十七","十八","十九","二十","廿一","廿二","廿三","廿四","廿五","廿六","廿七","廿八","廿九","三十"];
