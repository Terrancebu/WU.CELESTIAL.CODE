import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/legal-page";

export const metadata: Metadata = { title: "聯絡我們", description: "聯絡巫·天機序。" };

export default function Page() {
  return <LegalPage title="聯絡我們" sections={["聯絡電郵", "回覆時間", "營運單位"]} />;
}
