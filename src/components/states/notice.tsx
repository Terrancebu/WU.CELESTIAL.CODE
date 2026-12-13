import Link from "next/link";
import { CHART_FREE_MONTHLY, rm } from "@/lib/pricing";

/** 統一的狀態提示框：錯誤、斷網、超限、空白 */
export function Notice({ tone = "info", title, children, id }: { tone?: "info" | "error"; title: string; children?: React.ReactNode; id?: string }) {
  return (
    <div id={id} role={tone === "error" ? "alert" : "status"} className={`mt-4 rounded-xl border p-4 ${tone === "error" ? "border-cinnabar/50 bg-[#fbefec]" : "border-line bg-paper-2"}`}>
      <p className={`m-0 font-bold ${tone === "error" ? "text-cinnabar" : ""}`}>{title}</p>
      {children && <div className="mt-1 text-sm">{children}</div>}
    </div>
  );
}

/** 免費次數用完。priceSen 有值的功能（八字、紫微、流年大運）改顯示單次付費 */
export function QuotaExhausted({ resetLabel, period = "month", priceSen = null, shared = false }: { resetLabel: string; period?: "month" | "day"; priceSen?: number | null; shared?: boolean }) {
  if (priceSen) return <PayOnce priceSen={priceSen} shared={shared} resetLabel={resetLabel} />;
  if (period === "day")
    return (
      <Notice title="今天問得夠多了">
        <p className="m-0">這項是免費的，但為了防止濫用，每天有次數上限。明天再來吧。</p>
        <Link href="/" className="inline-flex min-h-11 items-center underline underline-offset-4">回首頁看看其他功能</Link>
      </Notice>
    );
  return (
    <Notice title="這部手機這個月的免費次數用完了">
      <p className="m-0">{resetLabel || "下個月 1 號"}會重新算。</p>
      <Link href="/" className="inline-flex min-h-11 items-center underline underline-offset-4">回首頁看看其他功能</Link>
    </Notice>
  );
}

/** 單次付費提示。付款還沒接上，按鈕先停用 */
export function PayOnce({ priceSen, shared, resetLabel, title }: { priceSen: number; shared?: boolean; resetLabel?: string; title?: string }) {
  return (
    <Notice title={title ?? (shared ? "八字和紫微這個月的免費次數用完了" : "這項是單次付費")}>
      <p className="m-0">
        {shared ? <>八字和紫微合計每月 {CHART_FREE_MONTHLY} 次免費，{resetLabel || "下個月 1 號"}重新算。現在想再看，可以單次付費，</> : "每看一次"}
        {" "}<strong>{rm(priceSen)}</strong>，看到結果才扣，同一份資料重開不再收。
      </p>
      <button type="button" disabled className="btn-primary mt-3 w-full">付款即將開放</button>
      <p className="m-0 mt-2 text-xs text-muted">會支援 FPX 網上銀行和電子錢包。不是訂閱，不會自動扣款。</p>
    </Notice>
  );
}
