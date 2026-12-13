import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="relative mt-20 bg-paper-3 px-4 pt-16 pb-10 text-sm text-muted">
      <svg viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-x-0 top-0 h-10 w-full">
        <path d="M0 0 H1440 V18 C1200 46 1040 8 800 28 C560 48 400 12 160 32 C80 38 30 30 0 24z" fill="#faf6ee" />
      </svg>
      <div className="mx-auto max-w-6xl md:px-4">
        <p className="m-0 font-serif text-base font-black tracking-[3px] text-ink">巫·天機序</p>
        <p className="mt-1 mb-0 font-serif tracking-[4px] text-sepia">天機有跡，萬象有序</p>
        <p className="mt-3 mb-2">內容僅供娛樂與參考。健康、法律、錢財的事，請找醫生、律師或理財專業人士。</p>
        <nav aria-label="頁腳" className="flex flex-wrap gap-x-5">
          {[
            ["/terms", "服務條款"],
            ["/privacy", "隱私政策"],
            ["/refund", "退款政策"],
            ["/contact", "聯絡我們"],
          ].map(([href, label]) => (
            <Link key={href} href={href} className="inline-flex min-h-11 items-center text-ink-soft underline-offset-4 hover:underline">
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
