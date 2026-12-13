import { SectionHead } from "@/components/section-head";

const FAQ: [string, string][] = [
  ["不知道出生時辰可以嗎？", "可以排八字，但和時柱有關的部分不會講。紫微斗數就排不準了，到時會先跟你講清楚。"],
  ["有真人師傅回覆嗎？", "沒有。所有結果都是按排盤規則和籤詩自動產生的，我們不會假裝有師傅在看。"],
  ["出生資料會被保存嗎？", "不用登入時，我們只保存算出來的盤面，不保存你填的出生日期和時間，也不會傳給分析工具。分享出去的連結和圖片也不會帶出生資料。"],
  ["籤詩從哪裡來？", "用的是關帝靈籤一百首，每支籤都會註明版本出處。白話解讀是我們自己寫的。"],
  ["次數怎樣算？", "每項功能每部手機每月 2 次，看到結果才扣。重新打開同一個結果不會再扣。每月 1 號（吉隆坡時間）重新算。"],
  ["可以退款嗎？", "退款規則寫在退款政策裡。會員功能開放時會一起公佈。"],
];

export function Faq() {
  return (
    <section aria-labelledby="faq-h">
      <SectionHead n={4} id="faq-h">常見問題</SectionHead>
      {FAQ.map(([q, a]) => (
        <details key={q} className="group border-b border-rule">
          <summary className="flex min-h-12 items-center justify-between gap-3 font-medium">
            {q}
            <span aria-hidden="true" className="text-cinnabar group-open:rotate-45">＋</span>
          </summary>
          <p className="mt-0 mb-3 text-sm">{a}</p>
        </details>
      ))}
    </section>
  );
}
