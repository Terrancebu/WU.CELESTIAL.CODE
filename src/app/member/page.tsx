import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/page/page-head";
import { XiangYun } from "@/components/art";

export const metadata: Metadata = {
  title: "會員",
  description: "會員不限次數使用，可回看和刪除紀錄。RM2.8 用 30 天，或首 100 名 RM88 永久（本服務營運期間）。",
};

const PLANS = [
  { name: "30 天", price: "RM2.8", note: "一次付清，用 30 天", points: ["所有功能不限次", "可回看、可刪除紀錄", "不會自動扣款，到期自己決定要不要續"] },
  { name: "永久", price: "RM88", note: "首 100 名早鳥價", points: ["所有功能不限次", "可回看、可刪除紀錄", "「永久」指本服務營運期間", "名額按真實付款訂單計算"], featured: true },
];

export default function MemberPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 pt-8 md:pt-14">
      <PageHead eyebrow="會員" title="免費和會員">
        不用登入也能用，每項功能每月 2 次。常常用的話，可以考慮會員。
      </PageHead>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-line bg-paper-2 p-6">
          <p className="m-0 font-serif text-lg font-semibold">不用登入</p>
          <p className="mt-2 mb-0 font-serif text-3xl font-semibold">免費</p>
          <ul className="mt-4 mb-0 grid list-none gap-2 p-0 text-sm text-ink-soft">
            <li>· 每項功能每月 2 次</li>
            <li>· 看到結果才扣次數</li>
            <li>· 結果不保存</li>
          </ul>
        </div>
        {PLANS.map((p) => (
          <div key={p.name} className={`relative overflow-hidden rounded-2xl p-6 ${p.featured ? "bg-ink text-[#f3ecdf] shadow-[var(--shadow-lift)]" : "border border-gold/40 bg-paper-2 shadow-[var(--shadow-soft)]"}`}>
            {p.featured && <XiangYun className="pointer-events-none absolute -top-6 -right-12 w-[180px] opacity-20" />}
            <p className={`m-0 font-serif text-lg font-semibold ${p.featured ? "text-gold-soft" : ""}`}>{p.name}</p>
            <p className="mt-2 mb-0 font-serif text-3xl font-semibold">{p.price}</p>
            <p className={`m-0 text-xs ${p.featured ? "text-[#cfc5b3]" : "text-sepia"}`}>{p.note}</p>
            <ul className={`mt-4 mb-0 grid list-none gap-2 p-0 text-sm ${p.featured ? "text-[#e8e0d0]" : "text-ink-soft"}`}>
              {p.points.map((x) => <li key={x}>· {x}</li>)}
            </ul>
            <button type="button" disabled className={`mt-6 w-full opacity-70 ${p.featured ? "btn-primary" : "btn-ghost"}`}>付款即將開放</button>
          </div>
        ))}
      </div>

      <section className="mt-10 rounded-2xl border border-line bg-paper-2 p-6">
        <h2 className="m-0 font-serif text-xl font-semibold">付款方式</h2>
        <p className="mt-2 mb-0 text-sm text-ink-soft">會支援 FPX 網上銀行和電子錢包。付款成功、收到付款公司確認後才開通；重複通知不會重複開通。付款公司和退款細則確定後會寫在這裡和<Link href="/refund" className="underline underline-offset-4">退款政策</Link>。</p>
      </section>

      <section className="mt-6 grid gap-3 md:grid-cols-3" aria-label="會員狀態示意">
        {[
          ["使用中", "到期日會顯示在這裡，到期前 3 天提醒你。"],
          ["已到期", "回到每月 2 次免費。紀錄保留，續費後可以再看。"],
          ["已退款", "退款後會員停止，退款規則看退款政策。"],
        ].map(([t, d]) => (
          <div key={t} className="rounded-xl border border-dashed border-sand p-4">
            <p className="m-0 font-medium">{t}</p>
            <p className="mt-1 mb-0 text-sm text-muted">{d}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
