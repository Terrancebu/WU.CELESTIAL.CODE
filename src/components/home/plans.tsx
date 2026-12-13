import Link from "next/link";
import { SectionHead } from "@/components/section-head";

export function Plans() {
  const row = "border-b border-rule px-1 py-1.5 text-left align-top";
  return (
    <section aria-labelledby="plan-h">
      <SectionHead n={3} id="plan-h">免費和會員</SectionHead>
      <table className="mt-2 w-full border-collapse text-sm">
        <thead>
          <tr>
            <th scope="col" className="w-[30%] border-b border-ink px-1 py-1.5 text-left"><span className="sr-only">項目</span></th>
            <th scope="col" className="border-b border-ink px-1 py-1.5 text-left font-serif">不用登入</th>
            <th scope="col" className="border-b border-ink px-1 py-1.5 text-left font-serif text-cinnabar">會員</th>
          </tr>
        </thead>
        <tbody>
          <tr><th scope="row" className={`${row} font-medium`}>次數</th><td className={row}>每項每月 2 次</td><td className={row}>不限次</td></tr>
          <tr><th scope="row" className={`${row} font-medium`}>紀錄</th><td className={row}>不保存</td><td className={row}>可回看、可刪除</td></tr>
          <tr><th scope="row" className="px-1 py-1.5 text-left font-medium">價錢</th><td className="px-1 py-1.5">免費</td><td className="px-1 py-1.5">RM2.8 用 30 天<br />或 RM88 永久</td></tr>
        </tbody>
      </table>
      <p className="mt-2.5 border border-gold px-3 py-2.5 text-[13px]">
        RM88 永久是首 100 名的早鳥價，名額按真實付款訂單計算。「永久」指本服務營運期間。30 天方案不會自動扣款，到期自己決定要不要續。
      </p>
      <p className="mt-2 text-sm text-muted">會員和付款功能還在準備，開放時會在這裡通知。</p>
      <Link href="/terms" className="mt-1 inline-flex min-h-11 items-center text-sm underline underline-offset-4">看服務條款</Link>
    </section>
  );
}
