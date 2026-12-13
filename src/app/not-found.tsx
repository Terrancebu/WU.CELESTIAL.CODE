import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 pt-10 text-center">
      <svg viewBox="0 0 120 120" className="mx-auto h-32 w-auto" role="img" aria-label="斷成兩截的籤條">
        <g fill="#FBF7EF" stroke="#1D1B18" strokeWidth="2" strokeLinejoin="round">
          <path d="M30 10 h20 v46 l-6 4 l-4 -5 l-4 6 l-6 -4 z" transform="rotate(-12 40 35)" />
          <path d="M66 58 l6 -4 l4 6 l4 -5 l6 4 v52 h-20 z" transform="rotate(10 76 85)" />
        </g>
        <rect x="31" y="10" width="18" height="10" fill="#A8271D" transform="rotate(-12 40 35)" />
      </svg>
      <h1 className="mt-4 font-serif text-3xl font-black">這條路走錯了</h1>
      <p className="mb-6">找不到這一頁，可能網址打錯了，或者這一頁已經搬走。</p>
      <Link href="/" className="inline-flex min-h-12 items-center justify-center bg-cinnabar px-8 font-serif text-lg font-bold tracking-[4px] text-paper-2 no-underline">回首頁</Link>
    </div>
  );
}
