import * as OpenCC from "opencc-js";

/** lunar-typescript 輸出簡體，這裡統一轉成台灣繁體字形 */
const convert = OpenCC.Converter({ from: "cn", to: "tw" });

/** OpenCC 會把地支「丑」轉成「醜」，命理術語裡不會出現「醜」，轉回來 */
const FIXES: [RegExp, string][] = [[/醜/g, "丑"]];

export function toHant(s: string): string {
  let out = convert(s);
  for (const [re, to] of FIXES) out = out.replace(re, to);
  return out;
}
