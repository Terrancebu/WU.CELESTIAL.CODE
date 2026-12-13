import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/legal-page";

export const metadata: Metadata = { title: "退款政策", description: "巫·天機序會員方案的退款規則。" };

export default function Page() {
  return <LegalPage title="退款政策" sections={["可以申請退款的情況", "申請方式與時限", "退款後會員狀態", "早鳥名額的處理"]} />;
}
