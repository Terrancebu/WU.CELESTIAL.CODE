import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/page/page-head";
import { XiangYun } from "@/components/art";
import { CHART_FREE_MONTHLY, PRICE_SEN, rm } from "@/lib/pricing";

export const metadata: Metadata = {
  title: "收費",
  description: `不用會員。求籤、擲茭、求字、借庫、每日運勢免費；八字和紫微合計每月 ${CHART_FREE_MONTHLY} 次免費，之後每次 ${rm(PRICE_SEN)}；流年大運每次 ${rm(PRICE_SEN)}。`,
};

const ROWS = [
  { name: "問神與每日運勢", price: "免費", note: "求籤、擲茭、求字、借庫、每日運勢", points: ["不用登入，想問就問", "為了防止濫用，每天有次數上限"] },
  { name: "八字排盤、紫微斗數", price: `每月 ${CHART_FREE_MONTHLY} 次免費`, note: `之後每次 ${rm(PRICE_SEN)}`, points: ["兩個功能合計次數", "看到結果才扣，同一份資料重開不再算", "每月 1 號（吉隆坡時間）重新算"] },
  { name: "流年大運", price: `每次 ${rm(PRICE_SEN)}`, note: "一生的大運和要小心的年份月份", points: ["看到結果才收費", "同一份資料當年內重開不再收"], featured: true },
];

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 pt-8 md:pt-14">
      <PageHead eyebrow="收費" title="怎樣收費">
        不用會員、不用訂閱。問神免費；排盤先給免費次數，想多看再單次付費。
      </PageHead>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {ROWS.map((p) => (
          <div key={p.name} className={`relative overflow-hidden rounded-2xl p-6 ${p.featured ? "bg-ink text-[#f3ecdf] shadow-[var(--shadow-lift)]" : "border border-line bg-paper-2 shadow-[var(--shadow-soft)]"}`}>
            {p.featured && <XiangYun className="pointer-events-none absolute -top-6 -right-12 w-[180px] opacity-20" />}
            <p className={`m-0 font-serif text-lg font-semibold ${p.featured ? "text-gold-soft" : ""}`}>{p.name}</p>
            <p className="mt-2 mb-0 font-serif text-2xl font-semibold">{p.price}</p>
            <p className={`m-0 text-xs ${p.featured ? "text-[#cfc5b3]" : "text-sepia"}`}>{p.note}</p>
            <ul className={`mt-4 mb-0 grid list-none gap-2 p-0 text-sm ${p.featured ? "text-[#e8e0d0]" : "text-ink-soft"}`}>
              {p.points.map((x) => <li key={x}>· {x}</li>)}
            </ul>
          </div>
        ))}
      </div>

      <section className="mt-10 rounded-2xl border border-line bg-paper-2 p-6">
        <h2 className="m-0 font-serif text-xl font-semibold">付款方式</h2>
        <p className="mt-2 mb-0 text-sm text-ink-soft">
          會支援 FPX 網上銀行和電子錢包，付款功能還在準備。每次付款只買一次結果，不是訂閱，不會自動扣款。付款成功、收到付款公司確認後才給結果；重複通知不會重複收費。退款細則確定後會寫在<Link href="/refund" className="underline underline-offset-4">退款政策</Link>。
        </p>
      </section>
    </div>
  );
}
