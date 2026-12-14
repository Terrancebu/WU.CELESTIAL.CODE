"use client";

import Link from "next/link";
import { FEATURE_LIST, featureInfo, type FeatureInfo } from "@/lib/features";
import { FEATURE_ICONS } from "@/components/icons";
import { SectionHead } from "@/components/section-head";
import { useQuota } from "@/components/use-quota";
import { CHART_FREE_MONTHLY, PRICE_SEN, rm } from "@/lib/pricing";

export function FeatureList() {
  const quota = useQuota();
  const badge = (f: FeatureInfo) => {
    if (!f.ready) return <span className="text-xs text-muted">準備中</span>;
    if (f.pricing === "free") return <span className="text-xs text-muted">免費</span>;
    if (f.pricing === "paid") return <span className="text-xs text-muted">每次 {rm(PRICE_SEN)}</span>;
    const q = quota.features[f.key];
    if (quota.status === "loading") return <span className="text-xs text-muted">查次數中</span>;
    if (!q) return <span className="text-xs text-muted">每月 {CHART_FREE_MONTHLY} 次免費</span>;
    return <span className={`text-xs ${q.remaining ? "text-cinnabar" : "text-muted"}`}>{q.remaining ? `本月剩 ${q.remaining} 次免費` : `每次 ${rm(q.priceSen ?? PRICE_SEN)}`}</span>;
  };

  const qian = featureInfo("qian");
  const small = [featureInfo("bazi"), featureInfo("jiaobei")];
  const rest = FEATURE_LIST.filter((f) => !f.ready);

  return (
    <section aria-labelledby="fn-h">
      <div className="flex items-end justify-between">
        <SectionHead id="fn-h" eyebrow="看命與問神">想怎樣問</SectionHead>
      </div>
      <div className="mt-5 grid gap-3 md:grid-cols-[1.4fr_1fr_1fr]">
        <Link href={qian.href} className="reveal group relative col-span-full min-h-[150px] overflow-hidden rounded-2xl bg-gradient-to-br from-[#f3ecdf] to-[#e6d9c1] p-5 text-ink no-underline transition-shadow hover:shadow-[var(--shadow-lift)] md:col-span-1 md:row-span-2 md:min-h-[300px] md:p-7">
          <QianArt className="absolute right-0 bottom-0 h-[130px] w-auto transition-transform duration-500 group-hover:-translate-y-1 md:h-[220px]" />
          <p className="m-0 flex items-center gap-3"><span className="font-serif text-[22px] font-semibold md:text-[28px]">{qian.name}</span>{badge(qian)}</p>
          <p className="mt-1 mb-0 max-w-[58%] text-sm text-muted md:text-[15px]">心裡有事拿不定，就向關帝求一支籤。搖籤、擲茭，像在廟裡一樣。</p>
          <span className="mt-4 inline-flex items-center gap-1 text-sm text-cinnabar">去求一支<span aria-hidden="true" className="transition-transform group-hover:translate-x-1">›</span></span>
        </Link>
        {small.map((f, i) => {
          const Icon = FEATURE_ICONS[f.key];
          return (
            <Link key={f.key} href={f.href} className="reveal group rounded-2xl border border-line bg-paper-2 p-4 text-ink no-underline transition-[border-color,box-shadow] hover:border-gold/50 hover:shadow-[var(--shadow-soft)] md:row-span-2 md:p-6" style={{ transitionDelay: `${(i + 1) * 80}ms` }}>
              <Icon className="text-cinnabar transition-transform duration-300 group-hover:scale-110" />
              <p className="mt-2 mb-0 font-serif text-lg font-semibold">{f.name}</p>
              <p className="m-0 text-[13px] text-muted">{f.desc}</p>
              <p className="mt-2 mb-0">{badge(f)}</p>
            </Link>
          );
        })}
      </div>
      <ul className="mt-4 mb-0 grid list-none gap-x-10 border-t border-line p-0 md:grid-cols-2">
        {rest.map((f) => {
          const Icon = FEATURE_ICONS[f.key];
          return (
            <li key={f.key} className="flex min-h-14 items-center gap-3 border-b border-line text-muted">
              <Icon className="shrink-0" />
              <span className="flex-1"><span className="font-serif font-semibold text-ink-soft">{f.name}</span>　<span className="text-[13px]">{f.desc}</span></span>
              {badge(f)}
            </li>
          );
        })}
      </ul>
      {quota.status === "offline" && <p className="mt-2 text-sm text-cinnabar">網路好像斷了，次數暫時查不到。接上網會自動更新。</p>}
      {quota.status === "error" && (
        <p className="mt-2 text-sm text-muted">
          次數暫時查不到。<button type="button" onClick={quota.reload} className="min-h-11 underline underline-offset-4">再試一次</button>
        </p>
      )}
      {quota.status === "ready" && <p className="mt-2 text-[13px] text-muted">八字和紫微的免費次數按這部手機計算，每月 1 號（吉隆坡時間）重新算。</p>}
    </section>
  );
}

function QianArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" className={className}>
      <defs>
        <radialGradient id="qa-halo" cx=".5" cy=".6" r=".5"><stop offset="0" stopColor="#f3d9a0" stopOpacity=".6" /><stop offset="1" stopColor="#f3d9a0" stopOpacity="0" /></radialGradient>
        <linearGradient id="qa-tube" x1="0" x2="1"><stop offset="0" stopColor="#5a4632" /><stop offset=".45" stopColor="#8a6c4a" /><stop offset="1" stopColor="#4a3828" /></linearGradient>
      </defs>
      <circle cx="110" cy="120" r="90" fill="url(#qa-halo)" className="breathe" />
      <g strokeLinecap="round">
        {[[86, 36], [98, 22], [110, 16], [122, 26], [134, 40]].map(([x, y], i) => (
          <g key={i}><path d={`M${92 + i * 9} 96 L${x} ${y}`} stroke="#d8bf8c" strokeWidth="4" /><path d={`M${x} ${y} l0 0`} stroke="#a8271d" strokeWidth="6" /></g>
        ))}
      </g>
      <path d="M80 96 h66 l-8 104 h-50z" fill="url(#qa-tube)" />
      <path d="M84 118 h58" stroke="#c9a86a" strokeWidth="1.2" />
    </svg>
  );
}
