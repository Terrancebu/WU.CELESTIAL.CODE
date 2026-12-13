import type { Feature } from "@/server/quota/store";

export interface FeatureInfo {
  key: Feature;
  name: string;
  href: string;
  desc: string;
  group: "chart" | "ritual";
  /** 第一階段已上線的功能 */
  ready: boolean;
  /** free：免費；chart：與八字紫微共用免費次數，超過付費；paid：每次付費；limited：每月免費次數（規則待定） */
  pricing: "free" | "chart" | "paid" | "limited";
}

export const FEATURE_LIST: FeatureInfo[] = [
  { key: "bazi", name: "八字排盤", href: "/bazi", desc: "用出生時辰排四柱，看性格的底色", group: "chart", ready: true, pricing: "chart" },
  { key: "ziwei", name: "紫微斗數", href: "/ziwei", desc: "十二宮命盤，看各方面的走勢", group: "chart", ready: false, pricing: "chart" },
  { key: "liunian", name: "流年大運", href: "/liunian", desc: "一生的大運，和要小心的年份月份", group: "chart", ready: false, pricing: "paid" },
  { key: "daily", name: "每日運勢", href: "/daily", desc: "按生肖看今天，附一件小事可做", group: "chart", ready: false, pricing: "free" },
  { key: "qian", name: "求籤", href: "/qian", desc: "搖籤、擲茭確認、看籤詩白話", group: "ritual", ready: true, pricing: "free" },
  { key: "jiaobei", name: "茭杯", href: "/jiaobei", desc: "一件事，問可不可以", group: "ritual", ready: true, pricing: "free" },
  { key: "qiuzi", name: "拿督公求字", href: "/qiuzi", desc: "上一炷香，求一個吉祥字", group: "ritual", ready: false, pricing: "limited" },
  { key: "jieku", name: "財神爺借庫", href: "/jieku", desc: "寫一張借庫帖，許一個小承諾", group: "ritual", ready: false, pricing: "limited" },
];

export function featureInfo(key: Feature): FeatureInfo {
  return FEATURE_LIST.find((f) => f.key === key)!;
}
