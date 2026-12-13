"use client";

import Link from "next/link";
import { FEATURE_LIST, type FeatureInfo } from "@/lib/features";
import { FEATURE_ICONS } from "@/components/icons";
import { SectionHead } from "@/components/section-head";
import { useQuota } from "@/components/use-quota";

export function FeatureList() {
  const quota = useQuota();
  const badge = (f: FeatureInfo) => {
    if (!f.ready) return <span className="text-xs text-muted">準備中</span>;
    if (!f.limited) return <span className="text-xs text-muted">免費</span>;
    const q = quota.features[f.key];
    if (quota.status === "loading") return <span className="text-xs text-muted">查次數中</span>;
    if (!q) return <span className="text-xs text-muted">每月 2 次免費</span>;
    return <span className={`text-xs ${q.remaining ? "text-cinnabar" : "text-muted"}`}>本月剩 {q.remaining} 次</span>;
  };

  const group = (g: FeatureInfo["group"], label: string) => (
    <div>
      <p className="mt-3 mb-0 text-xs tracking-[3px] text-muted">【{label}】</p>
      <ul className="m-0 list-none p-0">
        {FEATURE_LIST.filter((f) => f.group === g).map((f) => {
          const Icon = FEATURE_ICONS[f.key];
          const inner = (
            <>
              <Icon />
              <span>
                <strong className="font-serif text-[17px]">{f.name}</strong>
                <br />
                <span className="text-[13px] text-muted">{f.desc}</span>
              </span>
              {badge(f)}
            </>
          );
          const cls = "grid min-h-14 grid-cols-[32px_minmax(0,1fr)_auto] items-center gap-2.5 py-1.5 text-ink no-underline";
          return (
            <li key={f.key} className="border-b border-rule">
              {f.ready ? (
                <Link href={f.href} className={`${cls} hover:text-cinnabar`}>{inner}</Link>
              ) : (
                <div className={`${cls} text-muted`} aria-disabled="true">{inner}</div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );

  return (
    <section aria-labelledby="fn-h">
      <SectionHead n={2} id="fn-h">看命與問神</SectionHead>
      <div className="grid gap-x-10 md:grid-cols-2">
        {group("chart", "排盤")}
        {group("ritual", "問神")}
      </div>
      {quota.status === "offline" && <p className="mt-2 text-sm text-cinnabar">網路好像斷了，次數暫時查不到。接上網會自動更新。</p>}
      {quota.status === "error" && (
        <p className="mt-2 text-sm text-muted">
          次數暫時查不到。<button type="button" onClick={quota.reload} className="min-h-11 underline underline-offset-4">再試一次</button>
        </p>
      )}
      {quota.status === "ready" && <p className="mt-2 text-[13px] text-muted">次數按這部手機計算，每月 1 號（吉隆坡時間）重新算。</p>}
    </section>
  );
}
