import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-16 bg-ink px-4 pt-6 pb-8 text-sm text-[#E9E1D1]">
      <div className="mx-auto max-w-5xl">
        <p className="mb-1.5 font-serif text-base text-paper">天機有跡，萬象有序</p>
        <p className="mb-3">內容僅供娛樂與參考。健康、法律、錢財的事，請找醫生、律師或理財專業人士。</p>
        <nav aria-label="頁腳" className="flex flex-wrap gap-x-4">
          {[
            ["/terms", "服務條款"],
            ["/privacy", "隱私政策"],
            ["/refund", "退款政策"],
            ["/contact", "聯絡我們"],
          ].map(([href, label]) => (
            <Link key={href} href={href} className="inline-flex min-h-11 items-center text-[#E9E1D1] underline-offset-4 hover:underline">
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
