import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/legal-page";

export const metadata: Metadata = { title: "退款政策", description: "巫·天機序單次付費的退款規則。" };

export default function Page() {
  return <LegalPage title="退款政策" sections={["可以申請退款的情況", "付了款卻沒有看到結果", "申請方式與時限"]} />;
}
