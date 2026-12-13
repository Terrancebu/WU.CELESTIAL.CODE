import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/legal-page";

export const metadata: Metadata = { title: "服務條款", description: "巫·天機序的服務條款。" };

export default function Page() {
  return (
    <LegalPage title="服務條款" sections={["服務內容：僅供娛樂與參考", "免費次數與會員", "「永久」方案的意思：本服務營運期間", "付款方式", "免責聲明", "條款修改", "聯絡方式"]}>
      <p className="mt-6">先說清楚的一點：本站所有內容僅供娛樂與參考。涉及健康、法律、錢財的決定，請找醫生、律師或理財專業人士。RM88「永久」方案，指的是本服務營運期間。</p>
    </LegalPage>
  );
}
