/**
 * 收集網站會用到的所有中文字，給字型子集化用。
 * 來源：src 下所有原始碼文字，加上 2000–2040 年黃曆會出現的宜忌、干支、納音、農曆日期。
 * 用法：npx tsx scripts/collect-chars.ts > .font-cache/chars.txt
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { Solar } from "lunar-typescript";
import { toHant } from "../src/server/astro/zh-hant";

const chars = new Set<string>();
const add = (s: string) => {
  for (const c of s) chars.add(c);
};

function walk(dir: string) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(tsx?|json|md|css)$/.test(name)) add(readFileSync(p, "utf8"));
  }
}
walk("src");

let d = Solar.fromYmd(2000, 1, 1);
const end = Solar.fromYmd(2041, 1, 1);
const seen = new Set<string>();
while (d.isBefore(end)) {
  const l = d.getLunar();
  const s = [l.toString(), l.getYearInGanZhi(), l.getMonthInGanZhi(), l.getDayInGanZhi(), l.getDayChongDesc(), l.getDaySha(), ...l.getDayYi(), ...l.getDayJi(), l.getJieQi(), l.getYearShengXiao(), l.getDayNaYin()].join("");
  if (!seen.has(s)) {
    seen.add(s);
    add(toHant(s));
  }
  d = d.next(1);
}
add("０１２３４５６７８９「」『』（）《》〈〉、。，；：？！…—·～");
process.stdout.write([...chars].filter((c) => c.codePointAt(0)! > 0x2000).join(""));
