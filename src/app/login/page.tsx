import type { Metadata } from "next";
import { PageHead } from "@/components/page/page-head";

export const metadata: Metadata = { title: "登入", description: "用 Google 或手機號碼登入巫·天機序。", robots: { index: false } };

/** 登入方式（用戶 2026-12-13 決定）：Google 或手機號碼收驗證碼。兩者都還沒接上 */
export default function LoginPage() {
  return (
    <div className="mx-auto max-w-md px-4 pt-8 md:pt-14">
      <PageHead eyebrow="帳號" title="登入">不用設密碼。用 Google，或者用手機號碼收一個驗證碼就可以。</PageHead>
      <div className="panel mt-8 grid gap-4 p-6">
        <button type="button" disabled className="btn-ghost w-full gap-3 opacity-70">
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" r="8" fill="none" stroke="currentColor" strokeWidth="1.4" /><path d="M9 5v8M5 9h8" stroke="currentColor" strokeWidth="1.4" /></svg>
          用 Google 登入（準備中）
        </button>
        <div className="flex items-center gap-3 text-xs text-muted"><span className="h-px flex-1 bg-line" />或者<span className="h-px flex-1 bg-line" /></div>
        <form className="grid gap-2">
          <label htmlFor="phone" className="text-sm text-muted">手機號碼</label>
          <div className="flex gap-2">
            <span className="field flex w-auto shrink-0 items-center px-3 text-ink-soft" aria-hidden="true">+60</span>
            <input id="phone" type="tel" inputMode="tel" autoComplete="tel-national" placeholder="12 345 6789" className="field" disabled aria-describedby="phone-hint" />
          </div>
          <p id="phone-hint" className="m-0 text-xs text-muted">我們會發一個 6 位數的驗證碼到這個號碼。</p>
          <button type="submit" disabled className="btn-primary mt-2 w-full opacity-70">發驗證碼（準備中）</button>
        </form>
        <p className="m-0 text-xs text-muted">登入只用來保存你的付款和紀錄，換手機也看得到。不登入也可以付款，只是紀錄只留在這部手機。我們不會發廣告。</p>
      </div>
    </div>
  );
}
