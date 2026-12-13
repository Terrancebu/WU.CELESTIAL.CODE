import { expect, test } from "vitest";
import { ASK_EXAMPLES, matchAsk } from "@/content/ask-keywords";

test("四個例句都能對應到功能", () => {
  for (const q of ASK_EXAMPLES) expect(matchAsk(q).length).toBeGreaterThan(0);
});
test("工作問題推薦求籤與八字", () => {
  expect(matchAsk("今年適合換工作嗎？").map((m) => m.feature)).toEqual(["qian", "bazi", "liunian"]);
});
test("猜不到時回傳空，交給介面列出全部選項", () => {
  expect(matchAsk("嗯")).toEqual([]);
  expect(matchAsk("   ")).toEqual([]);
});
