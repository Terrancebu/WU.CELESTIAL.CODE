/**
 * 產生命理報告 PDF 樣稿：npx tsx --tsconfig tsconfig.json scripts/report/render-sample.mts [輸出路徑]
 * 需要 .font-cache 內的 Noto Serif TC / Noto Sans TC 原檔（見 scripts/subset-fonts.sh）。
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { chromium } from "playwright";
import { BIRTHPLACES } from "@/server/astro/birthplace";
import { buildReportData } from "@/server/report/build";
import { renderReportHtml } from "@/server/report/template";
import * as text from "./sample-reading.js";

// 樣稿：巴生的經度比州首府莎阿南更西，暫時在這裡補一個城市點；正式版待出生地細分到城市後移除
if (!BIRTHPLACES.some((b) => b.code === "klang")) BIRTHPLACES.push({ code: "klang", name: "巴生", tz: "Asia/Kuala_Lumpur", longitude: 101.45 });

const out = resolve(process.argv[2] ?? "out/report-sample.pdf");
const data = buildReportData(
  { calendar: "solar", year: 1989, month: 3, day: 1, isLeapMonth: false, time: "01:02", timeUnknown: false, gender: "male", birthplace: "klang", trueSolar: true, ziRule: "23" },
  { name: "巫松柏", placeLabel: "馬來西亞雪蘭莪巴生", issuedAt: new Date("2026-12-14T08:00:00+08:00"), focusYear: 2027 },
);
const fc = resolve(".font-cache");
const html = renderReportHtml(data, text, {
  serif400: `file://${fc}/serif-400.ttf`,
  serif600: `file://${fc}/serif-600.ttf`,
  serif900: `file://${fc}/serif-900.ttf`,
  sans400: `file://${fc}/sans-400.ttf`,
  sans700: `file://${fc}/sans-700.ttf`,
});
mkdirSync(dirname(out), { recursive: true });
const htmlPath = out.replace(/\.pdf$/, ".html");
writeFileSync(htmlPath, html);

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const pg = await browser.newPage();
await pg.goto(`file://${htmlPath}`, { waitUntil: "load" });
await pg.evaluate(() => document.fonts.ready);
// 檢查每頁內容有沒有溢出
const overflow = await pg.evaluate(() =>
  [...document.querySelectorAll<HTMLElement>(".page .content")].map((c, i) => {
    const pageBox = c.closest(".page")!.getBoundingClientRect();
    const footer = c.closest(".page")!.querySelector(".pf")?.getBoundingClientRect();
    const limit = footer ? footer.top - 2 : pageBox.bottom;
    let max = 0;
    c.querySelectorAll("*").forEach((el) => (max = Math.max(max, el.getBoundingClientRect().bottom)));
    return { page: i + 2, over: Math.round(max - limit) };
  }).filter((x) => x.over > 0),
);
if (overflow.length) console.warn("內容溢出：", overflow);
await pg.pdf({ path: out, format: "A4", printBackground: true, preferCSSPageSize: true });
if (process.env.SHOTS) {
  await pg.setViewportSize({ width: 794, height: 1123 });
  const n = await pg.locator(".page").count();
  for (let i = 0; i < n; i++) await pg.locator(".page").nth(i).screenshot({ path: out.replace(/\.pdf$/, `-p${i + 1}.png`) });
}
await browser.close();
console.log("ok", out);
