"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CloseIcon, MenuIcon } from "./icons";
import { FEATURE_LIST } from "@/lib/features";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const path = usePathname();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btn.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const ready = FEATURE_LIST.filter((f) => f.ready);

  return (
    <header className="sticky top-0 z-40 border-b border-ink/5 bg-paper/95">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 md:h-[72px] md:px-8">
        <Link href="/" className="font-serif text-[19px] font-black tracking-[3px] text-ink no-underline md:text-[22px] md:tracking-[4px]" onClick={() => setOpen(false)}>
          巫·天機序
        </Link>
        <nav aria-label="主選單" className="hidden md:block">
          <ul className="m-0 flex list-none gap-9 p-0 text-[15px]">
            {ready.map((f) => (
              <li key={f.key}>
                <Link href={f.href} aria-current={path === f.href ? "page" : undefined} className="relative inline-flex min-h-11 items-center text-ink-soft no-underline after:absolute after:inset-x-0 after:bottom-2 after:h-px after:origin-left after:scale-x-0 after:bg-gold after:transition-transform after:duration-300 hover:text-ink hover:after:scale-x-100 aria-[current=page]:text-ink aria-[current=page]:after:scale-x-100">
                  {f.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <Link href="/pricing" className="hidden min-h-11 items-center rounded-full border border-gold/60 px-5 text-sm text-sepia no-underline transition-colors hover:border-gold hover:text-ink md:inline-flex">收費</Link>
        <button
          ref={btn}
          type="button"
          aria-expanded={open}
          aria-controls="site-nav"
          aria-label={open ? "關閉選單" : "打開選單"}
          onClick={() => setOpen((o) => !o)}
          className="flex size-11 items-center justify-center rounded-full md:hidden"
        >
          {open ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>
      <nav id="site-nav" aria-label="手機選單" hidden={!open} className="border-t border-line bg-paper-2 md:hidden">
        <ul className="mx-auto max-w-6xl px-4 py-2">
          <li><Link className="flex min-h-12 items-center border-b border-line" href="/" onClick={() => setOpen(false)}>首頁</Link></li>
          {ready.map((f) => (
            <li key={f.key}>
              <Link className="flex min-h-12 items-center border-b border-line" href={f.href} onClick={() => setOpen(false)}>{f.name}</Link>
            </li>
          ))}
          {FEATURE_LIST.filter((f) => !f.ready).map((f) => (
            <li key={f.key}>
              <Link className="flex min-h-12 items-center justify-between border-b border-line text-muted" href={f.href} onClick={() => setOpen(false)}>{f.name}<span className="text-sm">準備中</span></Link>
            </li>
          ))}
          {[["/pricing", "收費"], ["/me", "我的紀錄"], ["/login", "登入"]].map(([h, n]) => (
            <li key={h}><Link className="flex min-h-12 items-center border-b border-line" href={h} onClick={() => setOpen(false)}>{n}</Link></li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
