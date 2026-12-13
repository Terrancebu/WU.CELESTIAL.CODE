import type { Metadata } from "next";
import { BaziForm } from "@/components/bazi/bazi-form";
import { SectionHead } from "@/components/section-head";

export const metadata: Metadata = {
  title: "八字排盤",
  description: "填出生日期、時間和出生地，按馬來西亞歷史時區排四柱八字，可選真太陽時與子時換日規則。",
};

export default function BaziPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 pt-8 md:pt-14">
      <SectionHead as="h1" eyebrow="排盤">八字排盤</SectionHead>
      <p className="mt-3 mb-0 text-[15px] text-muted">填好出生資料，我們按出生地當年的時區換算，再排出年、月、日、時四柱。</p>
      <BaziForm />
    </div>
  );
}
