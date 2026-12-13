"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CloseIcon, MenuIcon, Seal } from "./icons";
import { FEATURE_LIST } from "@/lib/features";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);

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

  return (
    <header className="border-b border-ink">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2.5 text-ink no-underline" onClick={() => setOpen(false)}>
          <Seal />
          <span className="font-serif text-xl font-black tracking-[2px]">巫·天機序</span>
        </Link>
        <button
          ref={btn}
          type="button"
          aria-expanded={open}
          aria-controls="site-nav"
          aria-label={open ? "關閉選單" : "打開選單"}
          onClick={() => setOpen((o) => !o)}
          className="flex size-11 items-center justify-center border border-ink"
        >
          {open ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>
      <nav id="site-nav" aria-label="主選單" hidden={!open} className="border-t border-ink bg-paper-2">
        <ul className="mx-auto max-w-5xl px-4 py-2">
          <li><Link className="flex min-h-12 items-center border-b border-rule" href="/" onClick={() => setOpen(false)}>首頁</Link></li>
          {FEATURE_LIST.filter((f) => f.ready).map((f) => (
            <li key={f.key}>
              <Link className="flex min-h-12 items-center border-b border-rule" href={f.href} onClick={() => setOpen(false)}>{f.name}</Link>
            </li>
          ))}
          {FEATURE_LIST.filter((f) => !f.ready).map((f) => (
            <li key={f.key} className="flex min-h-12 items-center justify-between border-b border-rule text-muted">
              {f.name}<span className="text-sm">準備中</span>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
