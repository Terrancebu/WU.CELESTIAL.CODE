import Link from "next/link";

/** 統一的狀態提示框：錯誤、斷網、超限、空白 */
export function Notice({ tone = "info", title, children, id }: { tone?: "info" | "error"; title: string; children?: React.ReactNode; id?: string }) {
  return (
    <div id={id} role={tone === "error" ? "alert" : "status"} className={`mt-4 border-[1.5px] p-3 ${tone === "error" ? "border-cinnabar bg-paper-2" : "border-ink bg-paper-2"}`}>
      <p className={`m-0 font-bold ${tone === "error" ? "text-cinnabar" : ""}`}>{title}</p>
      {children && <div className="mt-1 text-sm">{children}</div>}
    </div>
  );
}

export function QuotaExhausted({ resetLabel }: { resetLabel: string }) {
  return (
    <Notice title="這部手機這個月的免費次數用完了">
      <p className="m-0">{resetLabel || "下個月 1 號"}會重新算。會員功能開放後可以不限次使用。</p>
      <Link href="/" className="inline-flex min-h-11 items-center underline underline-offset-4">回首頁看看其他功能</Link>
    </Notice>
  );
}
