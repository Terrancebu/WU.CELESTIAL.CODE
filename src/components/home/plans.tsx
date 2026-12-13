import Link from "next/link";

export function Plans() {
  return (
    <section aria-labelledby="plan-h" className="reveal rounded-2xl bg-ink p-5 text-[#f3ecdf] md:p-8">
      <p className="eyebrow m-0 text-gold-soft">免費 · 會員</p>
      <h2 id="plan-h" className="mt-1 mb-0 font-serif text-[22px] font-semibold tracking-[2px] md:text-[28px]">免費和會員</h2>
      <dl className="mt-4 mb-0 grid gap-3 text-sm sm:grid-cols-2">
        <div className="rounded-xl border border-white/15 p-4">
          <dt className="font-serif text-base">不用登入</dt>
          <dd className="m-0 mt-1 text-[#cfc5b3]">每項功能每月 2 次，看到結果才扣。結果不保存。</dd>
        </div>
        <div className="rounded-xl border border-gold/60 p-4">
          <dt className="font-serif text-base text-gold-soft">會員</dt>
          <dd className="m-0 mt-1 text-[#cfc5b3]">不限次，可回看、可刪除紀錄。RM2.8 用 30 天，或 RM88 永久。</dd>
        </div>
      </dl>
      <p className="mt-4 mb-0 text-[13px] text-[#cfc5b3]">
        RM88 永久是首 100 名的早鳥價，名額按真實付款訂單計算。「永久」指本服務營運期間。30 天方案不會自動扣款，到期自己決定要不要續。會員和付款功能還在準備，開放時會在這裡通知。
      </p>
      <Link href="/terms" className="mt-3 inline-flex min-h-11 items-center rounded-full border border-gold/70 px-5 text-sm text-gold-soft no-underline hover:border-gold-soft">看服務條款</Link>
    </section>
  );
}
