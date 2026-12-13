import Link from "next/link";
import { CHART_FREE_MONTHLY, PRICE_SEN, rm } from "@/lib/pricing";

export function Plans() {
  return (
    <section aria-labelledby="plan-h" className="reveal rounded-2xl bg-ink p-5 text-[#f3ecdf] md:p-8">
      <p className="eyebrow m-0 text-gold-soft">收費</p>
      <h2 id="plan-h" className="mt-1 mb-0 font-serif text-[22px] font-semibold tracking-[2px] md:text-[28px]">不用會員，用多少付多少</h2>
      <dl className="mt-4 mb-0 grid gap-3 text-sm sm:grid-cols-3">
        <div className="rounded-xl border border-white/15 p-4">
          <dt className="font-serif text-base">問神、每日運勢</dt>
          <dd className="m-0 mt-1 text-[#cfc5b3]">求籤、擲茭、求字、借庫、每日運勢都免費，不用登入。</dd>
        </div>
        <div className="rounded-xl border border-white/15 p-4">
          <dt className="font-serif text-base">八字、紫微</dt>
          <dd className="m-0 mt-1 text-[#cfc5b3]">兩個合計每月 {CHART_FREE_MONTHLY} 次免費，之後每次 {rm(PRICE_SEN)}。</dd>
        </div>
        <div className="rounded-xl border border-gold/60 p-4">
          <dt className="font-serif text-base text-gold-soft">流年大運</dt>
          <dd className="m-0 mt-1 text-[#cfc5b3]">每次 {rm(PRICE_SEN)}，看一生要小心的年份和月份。</dd>
        </div>
      </dl>
      <p className="mt-4 mb-0 text-[13px] text-[#cfc5b3]">看到結果才收費，同一份資料重開不再收。不是訂閱，不會自動扣款。付款功能還在準備，開放時會在這裡通知。</p>
      <Link href="/pricing" className="mt-3 inline-flex min-h-11 items-center rounded-full border border-gold/70 px-5 text-sm text-gold-soft no-underline hover:border-gold-soft">看收費說明</Link>
    </section>
  );
}
