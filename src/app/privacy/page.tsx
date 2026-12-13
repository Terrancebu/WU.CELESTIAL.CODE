import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/legal-page";

export const metadata: Metadata = { title: "隱私政策", description: "巫·天機序怎樣處理你的資料。" };

export default function Page() {
  return (
    <LegalPage title="隱私政策" sections={["我們收集哪些資料", "出生資料的保存與刪除", "IP 位址只以加密雜湊保存", "Cookie 用途", "分析工具不記錄出生資料與所問內容", "你的權利", "聯絡方式"]}>
      <p className="mt-6">目前的做法：不用登入時，出生日期和時間不存進資料庫；問事和求籤時寫的問題只留在你自己的瀏覽器，不會送出。IP 位址只保存加密後的雜湊，用來防止濫用。</p>
    </LegalPage>
  );
}
