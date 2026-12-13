import { SectionHead } from "@/components/section-head";

const FAQ: [string, string][] = [
  ["不知道出生時辰可以嗎？", "可以排八字，但和時柱有關的部分不會講。紫微斗數就排不準了，到時會先跟你講清楚。"],
  ["有真人師傅回覆嗎？", "沒有。所有結果都是按排盤規則和籤詩自動產生的，我們不會假裝有師傅在看。"],
  ["出生資料會被保存嗎？", "不用登入時，我們只保存算出來的盤面，不保存你填的出生日期和時間，也不會傳給分析工具。分享出去的連結和圖片也不會帶出生資料。"],
  ["籤詩從哪裡來？", "用的是關帝靈籤一百首，每支籤都會註明版本出處。白話解讀是我們自己寫的。"],
  ["怎樣收費？", "求籤、擲茭、求字、借庫、每日運勢都免費。八字和紫微合計每部手機每月 2 次免費，之後每次 RM8.8；流年大運每次 RM8.8。都是看到結果才收，重新打開同一個結果不會再收。"],
  ["有會員或訂閱嗎？", "沒有。每次付款只買一次結果，不會自動扣款。"],
  ["可以退款嗎？", "退款規則寫在退款政策裡，付款功能開放時會一起公佈。"],
];

export function Faq() {
  return (
    <section aria-labelledby="faq-h">
      <SectionHead id="faq-h" eyebrow="問與答">常見問題</SectionHead>
      <div className="mt-4 border-t border-line">
        {FAQ.map(([q, a]) => (
          <details key={q} className="group border-b border-line">
            <summary className="flex min-h-14 items-center justify-between gap-3 font-medium">
              {q}
              <span aria-hidden="true" className="text-gold transition-transform duration-300 group-open:rotate-45">＋</span>
            </summary>
            <p className="mt-0 mb-4 text-sm text-ink-soft">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
