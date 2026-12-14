import type { ReportData } from "./build";
import type { WuXing } from "@/server/astro/bazi";
import { sanFangSiZheng, type ZwPalace, type ZwStar } from "./ziwei";

/**
 * 命理報告的 HTML 版面（A4 直式，每頁固定尺寸，交給 Chromium 列印成 PDF）。
 * 墨韻配色：米色紙底、金色細線、水墨山、朱砂印。
 * 解讀文字由呼叫方傳入（樣稿為人工撰寫，正式版由規則庫產生）。
 */

export interface Card { name: string; plain: string; read: string }
export interface Sec { title: string; verdict: string; body: string[]; tips?: string[]; items?: { who: string; text: string }[]; fields?: string[]; organs?: [string, string, string][] }

export interface BaziText {
  overview: { verdict: string; body: string[] };
  patterns: Card[];
  relations: (Card & { kind: string })[];
  shiShenNotes: Record<string, string>;
  sections: Sec[];
  daYunNotes: Record<string, { tone: string; text: string; advice: string }>;
  yearNotes: Record<number, string>;
  luck: [string, string][];
  glossary: [string, string][];
}

export interface ZiweiText {
  overview: { verdict: string; body: string[] };
  starProfiles: { star: string; tag: string; text: string; plus: string[]; minus: string[] }[];
  patterns: Card[];
  sanFang: { plain: string; body: string[]; summary: string };
  natalMutagen: Record<string, { title: string; text: string; tip: string }>;
  palaces: Record<string, { verdict: string; body: string[]; tips?: string[] }>;
  decadeNotes: Record<number, string>;
  currentDecade: { title: string; body: string[] };
  yearly: { title: string; body: string[]; verdict: string; tips: [string, string][] };
  glossary: [string, string][];
}

export interface FontPaths {
  serif400: string;
  serif600: string;
  serif900: string;
  sans400: string;
  sans700: string;
}

const EL_COLOR: Record<WuXing, string> = { 木: "#3d7556", 火: "#b0362a", 土: "#a5772c", 金: "#7f7a70", 水: "#2c4766" };
const GAN_EL: Record<string, WuXing> = { 甲: "木", 乙: "木", 丙: "火", 丁: "火", 戊: "土", 己: "土", 庚: "金", 辛: "金", 壬: "水", 癸: "水" };
const ZHI_EL: Record<string, WuXing> = { 子: "水", 丑: "土", 寅: "木", 卯: "木", 辰: "土", 巳: "火", 午: "火", 未: "土", 申: "金", 酉: "金", 戌: "土", 亥: "水" };
const elOf = (c: string): WuXing => GAN_EL[c] ?? ZHI_EL[c];
const colored = (c: string, cls = "") => `<span class="${cls}" style="color:${EL_COLOR[elOf(c)]}">${c}</span>`;
const gz = (s: string, cls = "") => [...s].map((c) => colored(c, cls)).join("");
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const MUT_COLOR: Record<string, string> = { 祿: "#3d7556", 權: "#a8271d", 科: "#2c5a8a", 忌: "#26221d" };
const mut = (m: string) => (m ? `<i class="mut" style="background:${MUT_COLOR[m]}">${m}</i>` : "");

/** 程式畫的水墨山，之後換成正式美術 */
function mountains(width: number, height: number, seed: number, opacity = 1): string {
  const layers = [
    { amp: 0.42, base: 0.5, f: [1.3, 2.9, 6.1], tone: "#6e6556", op: 0.18 },
    { amp: 0.36, base: 0.64, f: [1.9, 3.7, 8.3], tone: "#4a443b", op: 0.26 },
    { amp: 0.28, base: 0.8, f: [2.6, 5.3, 11.7], tone: "#26221d", op: 0.34 },
  ];
  let s = seed;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280), s / 233280);
  const paths = layers.map((L, li) => {
    const ph = L.f.map(() => rnd() * Math.PI * 2);
    const pts: string[] = [];
    for (let i = 0; i <= 120; i++) {
      const x = (i / 120) * width;
      const t = i / 120;
      const y =
        height * L.base -
        height * L.amp * (0.55 * Math.sin(t * L.f[0] * Math.PI + ph[0]) ** 2 + 0.3 * Math.abs(Math.sin(t * L.f[1] * Math.PI + ph[1])) + 0.15 * Math.sin(t * L.f[2] * Math.PI + ph[2]));
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return `<path d="M0,${height} L${pts.join(" L")} L${width},${height} Z" fill="url(#mg${seed}${li})" opacity="${L.op}" filter="url(#mb${seed})"/>
      <linearGradient id="mg${seed}${li}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${L.tone}"/><stop offset="1" stop-color="${L.tone}" stop-opacity="0"/></linearGradient>`;
  });
  return `<svg class="mtn" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" style="opacity:${opacity}"><defs><filter id="mb${seed}" x="-5%" y="-20%" width="110%" height="140%"><feGaussianBlur stdDeviation="2.2"/></filter></defs>${paths.join("")}</svg>`;
}

const seal = (ch: string, size = 18) => `<span class="seal" style="width:${size}mm;height:${size}mm;font-size:${size * 0.62}mm">${ch}</span>`;

function page(n: number, title: string, body: string, extra = ""): string {
  return `<section class="page ${extra}">${extra.includes("mtn-p") ? mountains(800, 200, n * 13, 0.45) : ""}
  <header class="ph"><span class="brand">${seal("巫", 6.5)}<b>巫·天機序</b></span><span class="pt">${title}</span></header>
  <div class="content">${body}</div>
  <footer class="pf"><span>本報告依傳統命理推算，僅供參考，不構成醫療、法律、財務或任何專業建議。</span><span class="pn">${n}</span></footer>
</section>`;
}

const h2 = (zh: string, en: string) => `<h2><span class="kicker">${en}</span>${zh}</h2>`;

function pillarTable(d: ReportData): string {
  const ps = d.pillars;
  const cell = (fn: (p: NonNullable<ReportData["pillars"][number]>) => string) => ps.map((p) => `<td>${p ? fn(p) : "—"}</td>`).join("");
  return `<table class="pillars">
    <thead><tr><th></th>${ps.map((p, i) => `<th>${p?.label ?? ["年柱", "月柱", "日柱", "時柱"][i]}<small>${["祖上・童年", "父母・青年", "自己・伴侶", "子女・晚年"][i]}</small></th>`).join("")}</tr></thead>
    <tbody>
      <tr><th>十神</th>${cell((p) => `<span class="ss">${p.shiShenGan === "日主" ? `日主・${d.gender === "男" ? "元男" : "元女"}` : p.shiShenGan}</span>`)}</tr>
      <tr class="big"><th>天干</th>${cell((p) => `${colored(p.gan, "gzc")}<em>${p.ganWuXing}</em>`)}</tr>
      <tr class="big"><th>地支</th>${cell((p) => `${colored(p.zhi, "gzc")}<em>${p.zhiWuXing}</em>`)}</tr>
      <tr><th>藏干</th>${cell((p) => p.hideGan.map((g, i) => `<span class="hg">${colored(g)}<small>${p.shiShenZhi[i]}</small></span>`).join(""))}</tr>
      <tr><th>納音</th>${cell((p) => p.naYin)}</tr>
      <tr><th>十二長生<small>日主在此支</small></th>${cell((p) => p.changSheng)}</tr>
      <tr><th>自坐<small>本柱干在此支</small></th>${cell((p) => p.selfSeat)}</tr>
    </tbody>
  </table>`;
}

function strengthChart(d: ReportData): string {
  const order: WuXing[] = ["木", "火", "土", "金", "水"];
  const v = d.verdict;
  const max = Math.max(...order.map((e) => v.strength[e]));
  const role = (e: WuXing) => (v.favorable.includes(e) ? ["喜用", "fav"] : v.unfavorable.includes(e) ? ["忌", "bad"] : ["閒", "neu"]);
  const rows = order
    .map((e) => {
      const pct = (v.strength[e] / v.total) * 100;
      const [r, cls] = role(e);
      return `<div class="bar-row"><span class="bl" style="color:${EL_COLOR[e]}">${e}</span>
        <span class="bt"><span class="bf" style="width:${(v.strength[e] / max) * 100}%;background:${EL_COLOR[e]}"></span></span>
        <span class="bv">${pct.toFixed(0)}%</span><span class="role ${cls}">${r}</span><span class="cnt">字數 ${d.wuXingCount[e]}</span></div>`;
    })
    .join("");
  const sup = v.supportRatio * 100;
  return `<div class="bars">${rows}</div>
  <div class="balance">
    <div class="bal-label"><span>同類（金・土）幫身 ${sup.toFixed(0)}%</span><span>異類（火・木・水）剋洩 ${(100 - sup).toFixed(0)}%</span></div>
    <div class="bal-track"><span style="width:${sup}%"></span><i style="left:50%"></i></div>
  </div>`;
}

// ---------- 紫微命盤 ----------
const GRID: Record<string, [number, number]> = {
  巳: [0, 0], 午: [1, 0], 未: [2, 0], 申: [3, 0],
  辰: [0, 1], 酉: [3, 1],
  卯: [0, 2], 戌: [3, 2],
  寅: [0, 3], 丑: [1, 3], 子: [2, 3], 亥: [3, 3],
};
const shortBright = (b: string) => b;

function starCol(s: ZwStar, cls: string) {
  return `<span class="st ${cls}"><span class="sn">${s.name}</span>${s.brightness ? `<span class="sb">${shortBright(s.brightness)}</span>` : ""}${mut(s.mutagen)}</span>`;
}

function palaceCell(p: ZwPalace, d: ReportData, hl: Set<number>): string {
  const [x, y] = GRID[p.branch];
  const h = d.ziwei.horoscope;
  const tags = [
    p.index === h.decadal.index ? `<span class="tag dec">大限 ${h.decadal.stemBranch}</span>` : "",
    p.index === h.yearly.index ? `<span class="tag yr">${h.year} 流年</span>` : "",
    p.isBody ? `<span class="tag body">身宮</span>` : "",
  ].join("");
  const name = p.name === "命宮" ? "命宮" : p.name;
  return `<div class="zc ${hl.has(p.index) ? "sf" : ""} ${p.name === "命宮" ? "ming" : ""}" style="grid-column:${x + 1};grid-row:${y + 1}">
    <div class="stars">${p.major.map((s) => starCol(s, "maj")).join("")}${p.minor.map((s) => starCol(s, "min")).join("")}${p.major.length === 0 ? `<span class="empty">空宮</span>` : ""}</div>
    <div class="adj">${p.adjective.join(" ")}</div>
    <div class="tags">${tags}</div>
    <div class="zfoot"><span class="cs">${p.changsheng12}<br>${p.boshi12}</span><span class="dr">${p.decadal[0]}–${p.decadal[1]}</span><span class="pn2"><b>${name}</b><small>${p.stem}${p.branch}</small></span></div>
  </div>`;
}

function ziweiGrid(d: ReportData): string {
  const z = d.ziwei;
  const ming = z.palaces.find((p) => p.name === "命宮")!;
  const sf = sanFangSiZheng(ming.index);
  const hl = new Set(sf);
  const pt = (idx: number) => {
    const p = z.palaces.find((q) => q.index === idx)!;
    const [x, y] = GRID[p.branch];
    const cx = Math.min(Math.max(2, x), x + 1);
    const cy = Math.min(Math.max(2, y), y + 1);
    return [cx * 100, cy * 100];
  };
  const [m, opp, cai, guan] = sf.map(pt);
  const line = (a: number[], b: number[]) => `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`;
  const svg = `<svg class="sfl" viewBox="0 0 400 400" preserveAspectRatio="none">${line(m, opp)}${line(m, cai)}${line(m, guan)}${line(cai, guan)}</svg>`;
  const pillars = d.pillars.map((p) => (p ? p.gan + p.zhi : "")).join(" ");
  const h = z.horoscope;
  const center = `<div class="zcenter">
    <div class="zc-name">${esc(d.name)}<small>${d.gender}・${z.zodiac}</small></div>
    <dl>
      <dt>陽曆</dt><dd>${d.clockTime}（鐘錶時間）</dd>
      <dt>真太陽時</dt><dd>${d.trueSolarTime}</dd>
      <dt>農曆</dt><dd>${z.lunarDate} ${z.timeLabel}</dd>
      <dt>四柱</dt><dd>${pillars.split(" ").map((x) => gz(x)).join("　")}</dd>
      <dt>五行局</dt><dd>${z.fiveElementsClass}</dd>
      <dt>命主・身主</dt><dd>${z.soul}・${z.body}</dd>
      <dt>${h.year} 運限</dt><dd>大限 ${h.decadal.stemBranch}（${h.decadal.mutagen.map((s, i) => s + "祿權科忌"[i]).join(" ")}）<br>流年 ${h.yearly.stemBranch}（${h.yearly.mutagen.map((s, i) => s + "祿權科忌"[i]).join(" ")}）</dd>
    </dl>
    <div class="legend">${["祿", "權", "科", "忌"].map((k) => `${mut(k)}化${k}`).join("　")}<br><span class="lg-sf"></span>命宮三方四正</div>
  </div>`;
  return `<div class="zgrid">${z.palaces.map((p) => palaceCell(p, d, hl)).join("")}${center}${svg}</div>`;
}

const PALACE_THEME: Record<string, string> = {
  命宮: "自身狀態與決定", 兄弟宮: "朋友同輩與現金", 夫妻宮: "感情與伴侶", 子女宮: "子女與投資合夥", 財帛宮: "收入與開支", 疾厄宮: "身體健康",
  遷移宮: "出行與外地", 僕役宮: "同事朋友", 官祿宮: "工作事業", 田宅宮: "家宅與房產", 福德宮: "心情與興趣", 父母宮: "長輩上司與文書",
};
const pName = (n: string) => (n === "命宮" ? "命宮" : n + "宮");

function cover(d: ReportData, title: string[], sub: string, seed: number): string {
  return `<section class="page cover">
    <div class="cv-top">${seal("巫", 15)}<div class="cv-brand">巫·天機序</div><div class="cv-slogan">天機有跡　萬象有序</div></div>
    <div class="cv-title">${title.map((x, i) => (i ? `<span class="dot">・</span>` : "") + `<span>${x}</span>`).join("")}</div>
    <div class="cv-sub">${sub}</div>
    <div class="cv-name">${esc(d.name)}<small>${d.gender === "男" ? "先生" : "女士"}</small></div>
    <table class="cv-info">
      <tr><th>陽曆</th><td>${d.clockTime}</td></tr>
      <tr><th>農曆</th><td>${d.lunarDate}・${d.ziwei.timeLabel}</td></tr>
      <tr><th>出生地</th><td>${d.place.label}（東經 ${d.place.longitude}°）</td></tr>
      <tr><th>真太陽時</th><td>${d.trueSolarTime}</td></tr>
      <tr><th>報告編號</th><td>${d.reportNo}</td></tr>
      <tr><th>出具日期</th><td>${d.issued}</td></tr>
    </table>
    ${mountains(800, 260, seed)}
  </section>`;
}

function calibration(d: ReportData): string {
  const c = d.solarCorrection;
  return `<div class="calib">
      <div class="cb"><small>鐘錶時間</small><b>${d.clockTime.split(" ")[1]}</b><span>${d.clockTime.split(" ")[0]}</span><span class="gzs">${d.clockPillars.map((x) => gz(x)).join("　")}</span></div>
      <div class="arrow">→<small>經度＋均時差</small></div>
      <div class="cb on"><small>真太陽時</small><b>${d.trueSolarTime.split(" ")[1]}</b><span>${d.trueSolarTime.split(" ")[0]}</span><span class="gzs">${d.pillars.map((p) => (p ? gz(p.gan + p.zhi) : "")).join("　")}</span></div>
    </div>
    ${c ? `<ol class="steps">
      <li><b>標準時區</b>：1989 年的馬來西亞半島已統一用 UTC+8（1982 年 1 月起）。UTC+8 的標準經線在東經 120°，但出生地在東經 ${d.place.longitude}°，太陽要晚一些才到。</li>
      <li><b>經度差</b>：(${d.place.longitude} − 120) × 4 分鐘 ≈ ${c.lonMin.toFixed(1)} 分鐘。</li>
      <li><b>均時差</b>：地球繞日軌道是橢圓，太陽每天到正中的時間會前後浮動，出生當天約 ${c.eotMin.toFixed(1)} 分鐘。</li>
      <li><b>合計</b>：${c.lonMin.toFixed(1)} ${c.eotMin < 0 ? "−" : "+"} ${Math.abs(c.eotMin).toFixed(1)} ≈ ${c.totalMin.toFixed(1)} 分鐘，真太陽時是 ${d.trueSolarTime}。</li>
      <li><b>子時換日</b>：本報告採用「23:00 換日」。真太陽時落在 23 點後屬子時，日柱算翌日（3 月 1 日庚申日），時柱為丙子。</li>
    </ol>` : ""}`;
}

function toc(items: [string, number][]): string {
  return `<h3 class="toc-h">目錄</h3><ol class="toc">${items.map(([t, n]) => `<li><span>${t}</span><i></i><b>${n}</b></li>`).join("")}</ol>`;
}

function cards(list: Card[]): string {
  return `<div class="patterns">${list.map((p) => `<div class="pat"><b>${p.name}</b><span class="plain">${p.plain}</span><p>${p.read}</p></div>`).join("")}</div>`;
}

function sectionBlock(s: Sec): string {
  return `<article class="sec">
    <h3>${s.title}</h3>
    <p class="verdict">${s.verdict}</p>
    ${s.body.map((b) => `<p>${b}</p>`).join("")}
    ${s.items ? `<div class="kin">${s.items.map((x) => `<div><b>${x.who}</b><p>${x.text}</p></div>`).join("")}</div>` : ""}
    ${s.fields ? `<div class="fields"><span>適合方向</span>${s.fields.map((f) => `<i>${f}</i>`).join("")}</div>` : ""}
    ${s.organs ? `<table class="organs"><tr><th>五行</th><th>對應</th><th>提示</th></tr>${s.organs.map((o) => `<tr><td>${o[0]}</td><td>${o[1]}</td><td class="${o[2] === "多留意" ? "warn" : ""}">${o[2]}</td></tr>`).join("")}</table>` : ""}
    ${s.tips?.length ? `<ul class="tips">${s.tips.map((x) => `<li>${x}</li>`).join("")}</ul>` : ""}
  </article>`;
}

function gloss(list: [string, string][]): string {
  return `<dl class="gloss">${list.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("")}</dl>`;
}

function closing(d: ReportData, engine: string): string {
  return `<div class="closing">${seal("巫", 11)}<p>天機有跡，萬象有序。<br>命盤是一張地圖，路還是要自己走。</p>
    <p class="fine">排盤：${engine}，時間經真太陽時校正、23:00 換日。解讀為傳統命理的白話整理，只講傾向，不作定論。健康、法律、財務問題，請諮詢相關專業人士。報告編號 ${d.reportNo}。</p></div>`;
}

function fontFaces(fonts: FontPaths) {
  return `@font-face{font-family:WSerif;font-weight:400;src:url("${fonts.serif400}")}
@font-face{font-family:WSerif;font-weight:600;src:url("${fonts.serif600}")}
@font-face{font-family:WSerif;font-weight:900;src:url("${fonts.serif900}")}
@font-face{font-family:WSans;font-weight:400;src:url("${fonts.sans400}")}
@font-face{font-family:WSans;font-weight:700;src:url("${fonts.sans700}")}`;
}

function doc(title: string, pages: string[], fonts: FontPaths) {
  return `<!DOCTYPE html><html lang="zh-Hant-MY"><head><meta charset="utf-8"><title>${title}｜巫·天機序</title><style>${fontFaces(fonts)}${CSS}</style></head><body>${pages.join("\n")}</body></html>`;
}

// ================= 八字報告 =================
function shiShenChart(d: ReportData, t: BaziText): string {
  const max = Math.max(...d.shiShenStats.map((x) => x.weight));
  const GROUP: Record<string, string> = { 比肩: "同輩", 劫財: "同輩", 食神: "才華", 傷官: "才華", 偏財: "錢財", 正財: "錢財", 七殺: "壓力・地位", 正官: "壓力・地位", 偏印: "學習・貴人", 正印: "學習・貴人" };
  return `<div class="ssg">${d.shiShenStats
    .map((x) => `<div class="ss-row ${x.weight ? "" : "zero"}"><b>${x.name}</b><small>${GROUP[x.name]}</small><span class="bt"><span class="bf" style="width:${(x.weight / max) * 100}%"></span></span><em>${x.weight || "—"}</em><span class="at">${x.at.join("・") || "盤中沒有"}</span></div>`)
    .join("")}</div>
    <div class="ss-notes">${d.shiShenStats
      .filter((x) => t.shiShenNotes[x.name])
      .sort((a, b) => b.weight - a.weight)
      .map((x) => `<div><b>${x.name}</b><p>${t.shiShenNotes[x.name]}</p></div>`)
      .join("")}</div>`;
}

function daYunCurve(d: ReportData, t: BaziText): string {
  const pts = d.liunian.daYun.map((y, i) => ({ x: 30 + i * 80, y: { 吉: 20, 平: 50, 留意: 80 }[t.daYunNotes[y.ganZhi]?.tone ?? "平"] ?? 50, y0: y }));
  const path = pts.map((p, i) => `${i ? "L" : "M"}${p.x},${p.y}`).join(" ");
  return `<svg class="curve" viewBox="0 0 700 110"><line x1="10" y1="20" x2="690" y2="20" class="g"/><line x1="10" y1="50" x2="690" y2="50" class="g"/><line x1="10" y1="80" x2="690" y2="80" class="g"/>
    <text x="0" y="23" class="lb">吉</text><text x="0" y="53" class="lb">平</text><text x="0" y="83" class="lb">慎</text>
    <path d="${path}" class="ln"/>${pts.map((p) => `<circle cx="${p.x}" cy="${p.y}" r="4.5"/><text x="${p.x}" y="104" text-anchor="middle" class="ax">${p.y0.startAge}歲</text>`).join("")}</svg>`;
}

function daYunTable(d: ReportData, t: BaziText): string {
  const nowYear = d.ziwei.horoscope.year;
  return `<table class="dayun"><thead><tr><th>大運</th><th>十神<small>干／支</small></th><th>年齡（虛歲）</th><th>評</th><th>重點與建議</th></tr></thead><tbody>${d.liunian.daYun
    .map((y) => {
      const note = t.daYunNotes[y.ganZhi];
      const cur = nowYear >= y.startYear && nowYear <= y.endYear;
      return `<tr class="${cur ? "cur" : ""}"><td class="gz">${gz(y.ganZhi)}</td><td>${y.ganShiShen}<br>${y.zhiShiShen}</td><td>${y.startAge}–${y.endAge} 歲<br><small>${y.startYear}–${y.endYear}</small></td><td><span class="tone t-${note?.tone}">${note?.tone ?? ""}</span></td><td class="note">${note?.text ?? ""}${cur ? ` <b class="now">${nowYear} 年交入</b>` : ""}<br><small class="adv">→ ${note?.advice ?? ""}</small></td></tr>`;
    })
    .join("")}</tbody></table>`;
}

function nextTen(d: ReportData, t: BaziText): string {
  const lv: Record<string, string> = { high: "多留意", mid: "小心", calm: "平穩" };
  return `<div class="ten">${d.liunian.nextTen
    .map((y) => `<div class="yr lv-${y.level}"><b>${y.year}</b><span class="gz">${gz(y.ganZhi)}</span><small>${y.age} 歲・${y.ganShiShen}</small><span class="lv">${lv[y.level]}</span><span class="fl">${y.labels.join("、") || "　"}</span><p>${t.yearNotes[y.year] ?? ""}</p></div>`)
    .join("")}</div>`;
}

const MONTH_PHRASE: Record<string, string> = {
  比肩: "同輩助力，合作順手", 劫財: "朋友多花費也多，錢財勿借出", 食神: "心情放鬆，適合學習與創作", 傷官: "想法多易衝口而出，說話留三分",
  偏財: "有額外收入機會，但不宜貪快", 正財: "收入穩定，適合理財規劃", 七殺: "壓力加大，任務臨門，量力而為", 正官: "有表現機會，上司看重",
  偏印: "適合進修研究，少鑽牛角尖", 正印: "貴人扶持，文書證照順利",
};

function baziMonths(d: ReportData): string {
  return `<table class="months"><thead><tr><th>月份</th><th>約陽曆</th><th>干支</th><th>月干十神</th><th>勢</th><th>提示</th></tr></thead><tbody>${d.baziMonths
    .map((m) => `<tr><td>${m.name}</td><td>${m.span}</td><td class="gz">${gz(m.ganZhi)}</td><td>${m.ganShiShen}</td><td><span class="tone t-${m.tone}">${m.tone}</span></td><td>${MONTH_PHRASE[m.ganShiShen] ?? ""}${m.flags.length ? `；<b class="warn">${m.flags.join("、")}</b>，${m.flags.includes("沖日支") ? "感情家庭多溝通" : "出行與變動多準備"}` : ""}。</td></tr>`)
    .join("")}</tbody></table>`;
}

export function renderBaziHtml(d: ReportData, t: BaziText, fonts: FontPaths): string {
  const pages: string[] = [cover(d, ["八字"], "命　理　報　告", 7)];
  let n = 1;
  const add = (title: string, body: string, cls = "") => pages.push(page(++n, title, body, cls));
  const v = d.verdict;
  const fy = d.ziwei.horoscope.year;

  add("出生資料與時間校正", `${h2("出生資料與時間校正", "BIRTH DATA")}
    <p class="lead">排盤用的不是鐘錶時間，而是出生地的「真太陽時」，也就是太陽真正走到的位置。這一步會直接影響時柱，所以先講清楚。</p>
    ${calibration(d)}
    <div class="callout"><b>差別在哪裡？</b>若照鐘錶時間 01:02 排，時柱是丁丑；校正後是丙子。年、月、日三柱不變，時柱的十神由「正官」變成「七殺」，地支由丑土變成子水，對五行力量和晚年運的看法都有影響。本報告以真太陽時為準。</div>
    ${toc([["四柱命盤", 3], ["五行力量與喜用神", 4], ["格局與干支關係", 5], ["十神解析", 6], ["性格與六親", 7], ["事業與財運", 8], ["感情婚姻與健康", 9], ["大運詳解", 10], [`未來十年與 ${fy} 流月`, 11], ["開運建議與術語", 12]])}`);

  add("四柱命盤", `${h2("四柱命盤", "FOUR PILLARS")}
    <p class="lead">四柱八字以日柱天干為「日主」，代表你自己。字的顏色代表五行：${(["木", "火", "土", "金", "水"] as WuXing[]).map((e) => `<b style="color:${EL_COLOR[e]}">${e}</b>`).join("・")}。</p>
    ${pillarTable(d)}
    <p class="meta">日主 <b>${colored(d.dayMaster.gan)}${d.dayMaster.wuXing}</b>　｜　日柱旬空 <b>${d.kong.join("")}</b>　｜　生肖 ${d.liunian.natal.shengXiao}　｜　納音命 ${d.pillars[0]?.naYin}</p>
    <h3>怎樣讀這張表</h3>
    <div class="howto">
      <div><b>天干</b><p>露在外面的力量，別人看得到的你。</p></div>
      <div><b>地支</b><p>根基和環境，是天干站的地方。</p></div>
      <div><b>藏干</b><p>地支裡面藏著的力量，關鍵時刻才出來。</p></div>
      <div><b>十神</b><p>每個字和日主的關係，決定它是幫手、壓力、錢財還是才華。</p></div>
      <div><b>十二長生</b><p>日主在該支的狀態：長生、臨官、帝旺有力，死、絕無力。</p></div>
      <div><b>四柱宮位</b><p>年柱看祖上與童年，月柱看父母與青年，日柱看自己與伴侶，時柱看子女與晚年。</p></div>
    </div>`);

  add("五行力量與喜用神", `${h2("五行力量與喜用神", "FIVE ELEMENTS")}
    ${strengthChart(d)}
    <p class="method">算法：天干每字 1 分；地支藏干按本氣 1、中氣 0.5、餘氣 0.3 計；月支是「月令」，影響最大，整支乘 1.5。字數是天干地支表面的五行個數，只作對照。</p>
    <div class="verdict-row">
      <div class="vbox"><small>日主強弱</small><b>${v.level === "偏弱" ? "身偏弱" : v.level === "偏強" ? "身偏強" : "中和"}</b><span>月令：庚金在寅月為「${v.season}」</span></div>
      <div class="vbox fav"><small>喜用神</small><b>${v.favorable.map((e) => `<span style="color:${EL_COLOR[e]}">${e}</span>`).join("・")}</b><span>土生金（印），金幫身（比劫）</span></div>
      <div class="vbox bad"><small>忌神</small><b>${v.unfavorable.map((e) => `<span style="color:${EL_COLOR[e]}">${e}</span>`).join("・")}</b><span>火剋金（官殺），木生火（財）</span></div>
    </div>
    <h3>總論</h3>
    <p class="verdict">${t.overview.verdict}</p>
    ${t.overview.body.map((b) => `<p>${b}</p>`).join("")}`);

  add("格局與干支關係", `${h2("格局與干支關係", "STRUCTURE")}
    <p class="lead">一張盤不只看單個字，更要看字與字之間的生剋合沖。以下是這張盤最突出的四個重點，以及其他值得知道的關係。</p>
    ${cards(t.patterns)}
    <h3>其他干支關係</h3>
    <div class="rel">${t.relations.map((r) => `<div><span class="k">${r.kind}</span><b>${r.name}</b><small>${r.plain}</small><p>${r.read}</p></div>`).join("")}</div>`);

  add("十神解析", `${h2("十神解析", "TEN GODS")}
    <p class="lead">十神是八字的「角色表」。下面的長度是每種十神在盤中的份量（天干 1 分，藏干按本氣、中氣、餘氣計），右邊標出它出現的位置。</p>
    ${shiShenChart(d, t)}
    <div class="callout soft"><b>盤中缺什麼？</b>正財、正官、劫財在原局沒有出現。正官要等流年、大運帶來（例如 2027 丁未年），正財則在 2035 乙卯年等年份出現；缺的十神不代表人生沒有，而是要靠後天和運勢補上。</div>`);

  add("性格與六親", `${h2("性格與六親", "CHARACTER")}${t.sections.slice(0, 2).map(sectionBlock).join("")}`);
  add("事業與財運", `${h2("事業與財運", "CAREER & WEALTH")}${t.sections.slice(2, 4).map(sectionBlock).join("")}`);
  add("感情婚姻與健康", `${h2("感情婚姻與健康", "LOVE & HEALTH")}${t.sections.slice(4, 6).map(sectionBlock).join("")}`);

  add("大運詳解", `${h2("大運詳解", "LUCK CYCLES")}
    <p class="lead">陰年出生的男命，大運逆行。約 ${d.liunian.startAge.years} 歲 ${d.liunian.startAge.months} 個月起運，每十年換一步。下圖是各步大運的整體走勢，表中底色是 ${fy} 年所在的大運。</p>
    ${daYunCurve(d, t)}
    ${daYunTable(d, t)}`);

  add(`未來十年與 ${fy} 流月`, `${h2(`未來十年與 ${fy} 流月`, "YEARS & MONTHS")}
    ${nextTen(d, t)}
    <h3>${fy} ${d.liunian.nextTen[0].ganZhi}年・十二流月</h3>
    ${baziMonths(d)}
    <p class="method">流年按民俗常用的沖、刑、害、破太歲與沖日支判斷；流月按節令分，「順・平・慎」依月干支五行對喜忌的影響粗評，只作參考。年齡用虛歲。</p>`);

  add("開運建議與術語", `${h2("開運建議", "GUIDANCE")}
    <p class="lead">喜用神是土、金。以下是傳統的對應，當作生活上的小參考，不必為此勉強自己。</p>
    <table class="luck">${t.luck.map(([k, x]) => `<tr><th>${k}</th><td>${x}</td></tr>`).join("")}</table>
    <h3>術語白話小詞典</h3>
    ${gloss(t.glossary)}
    ${closing(d, "lunar-typescript")}`, "mtn-p");

  return doc(`${esc(d.name)}・八字命理報告`, pages, fonts);
}

// ================= 紫微報告 =================
function palaceDetail(d: ReportData, t: ZiweiText, name: string): string {
  const p = d.ziwei.palaces.find((q) => q.name === name)!;
  const x = t.palaces[name];
  const star = (s: ZwStar) => `<span class="ps ${p.major.includes(s) ? "maj" : ""}">${s.name}${s.brightness ? `<small>${s.brightness}</small>` : ""}${mut(s.mutagen)}</span>`;
  return `<article class="pd">
    <div class="pd-h"><b>${pName(name)}</b><div class="pd-s">${[...p.major, ...p.minor].map(star).join("")}${p.major.length ? "" : `<span class="ps ps-empty">空宮・借對宮</span>`}</div><span class="pd-m">${p.stem}${p.branch}・${p.decadal[0]}–${p.decadal[1]} 歲${p.isBody ? "・身宮" : ""}</span></div>
    <p class="verdict">${x.verdict}</p>
    ${x.body.map((b) => `<p>${b}</p>`).join("")}
    <div class="pd-f">${x.tips?.length ? `<ul class="tips">${x.tips.map((y) => `<li>${y}</li>`).join("")}</ul>` : ""}<span class="adjs">${p.adjective.join(" ")}</span></div>
  </article>`;
}

function decadeTable(d: ReportData, t: ZiweiText): string {
  const cur = d.ziwei.horoscope.decadal.index;
  return `<table class="dec"><thead><tr><th>年齡</th><th>大限命宮</th><th>主星</th><th>大限四化</th><th>重點</th></tr></thead><tbody>${d.ziwei.decades
    .map((x) => {
      const p = d.ziwei.palaces.find((q) => q.index === x.index)!;
      return `<tr class="${x.index === cur ? "cur" : ""}"><td><b>${x.range[0]}–${x.range[1]}</b></td><td>${x.palace}<br><small>${x.stemBranch}</small></td><td class="st2">${p.major.map((s) => s.name).join("・") || "<small>空宮</small>"}</td><td class="m4">${x.mutagen.map((m, i) => `<span>${mut("祿權科忌"[i])}${m.star}<small>→${m.palace.replace("宮", "")}</small></span>`).join("")}</td><td class="note">${t.decadeNotes[x.range[0]] ?? ""}</td></tr>`;
    })
    .join("")}</tbody></table>`;
}

function mutagenTable(title: string, list: { star: string; palace: string }[]): string {
  return `<div class="mt"><div class="mt-h">${title}</div>${list.map((m, i) => `<div class="mt-r">${mut("祿權科忌"[i])}<b>${m.star}化${"祿權科忌"[i]}</b><span>→ ${m.palace}</span></div>`).join("")}</div>`;
}

function zwMonths(d: ReportData): string {
  return `<table class="months"><thead><tr><th>農曆</th><th>約陽曆</th><th>流月命宮</th><th>流月四化</th><th>提示</th></tr></thead><tbody>${d.ziwei.months
    .map((m) => {
      const ji = m.mutagen[3];
      return `<tr><td>${["正", "二", "三", "四", "五", "六", "七", "八", "九", "十", "十一", "十二"][m.month - 1]}月</td><td>${m.solar}</td><td>${m.palace}<small> ${m.stemBranch}</small></td><td class="m4 s">${m.mutagen.map((x, i) => `<span>${mut("祿權科忌"[i])}${x.star}</span>`).join("")}</td><td>重點在${PALACE_THEME[m.palace] ?? ""}；${ji.star}忌入${ji.palace}，${PALACE_THEME[ji.palace] ?? ""}多留意。</td></tr>`;
    })
    .join("")}</tbody></table>`;
}

export function renderZiweiHtml(d: ReportData, t: ZiweiText, fonts: FontPaths): string {
  const pages: string[] = [cover(d, ["紫微斗數"], "命　盤　報　告", 11)];
  let n = 1;
  const add = (title: string, body: string, cls = "") => pages.push(page(++n, title, body, cls));
  const z = d.ziwei;
  const h = z.horoscope;

  add("基本資料", `${h2("基本資料", "PROFILE")}
    <div class="profile">
      <div><small>五行局</small><b>${z.fiveElementsClass}</b></div>
      <div><small>命宮</small><b>${z.soulBranch}宮</b></div>
      <div><small>身宮</small><b>${z.bodyBranch}宮</b></div>
      <div><small>命主</small><b>${z.soul}</b></div>
      <div><small>身主</small><b>${z.body}</b></div>
      <div><small>生肖</small><b>${z.zodiac}</b></div>
    </div>
    <h3>紫微斗數是什麼？</h3>
    <p>紫微斗數把出生的年、月、日、時，排成一張十二宮的星盤。每一宮管人生的一個方面：命宮看自己、夫妻宮看感情、財帛宮看錢、官祿宮看事業……一百多顆星曜按規則落入各宮，星的性質、亮度和「四化」，決定了那一方面的特色。</p>
    <p>和八字比，八字擅長看「力量的強弱與時運」，紫微擅長看「人生各方面的細節」。兩者一起看，結論互相印證，最可靠。</p>
    <h3>排盤時間</h3>
    <p>本盤以真太陽時 ${d.trueSolarTime} 排出（鐘錶時間 ${d.clockTime}，出生地東經 ${d.place.longitude}°）。按 23:00 換日，屬農曆${z.lunarDate}${z.timeLabel}。時辰不同，命宮位置就會不同，這一步是整張盤的基礎。</p>
    ${toc([["紫微斗數命盤", 3], ["命宮主星", 4], ["格局與三方四正", 5], ["生年四化", 6], ["十二宮詳解", 7], ["大限總覽", 10], [`目前大限與 ${h.year} 流年`, 11], [`${h.year} 流月與術語`, 12]])}`);

  add("紫微斗數命盤", `${h2("紫微斗數命盤", "ZI WEI DOU SHU")}${ziweiGrid(d)}<p class="method">星曜旁的小字是亮度（廟、旺、得、利、平、陷）；彩色小方塊是生年四化。每宮底部：左為長生十二神與博士十二神，中為大限年齡，右為宮名與宮干支。</p>`, "zw");

  add("命宮主星", `${h2("命宮主星", "LIFE PALACE")}
    <p class="verdict">${t.overview.verdict}</p>
    ${t.overview.body.map((b) => `<p>${b}</p>`).join("")}
    <div class="profiles">${t.starProfiles
      .map((s) => `<div class="sp"><div class="sp-h"><b>${s.star}</b><span>${s.tag}</span></div><p>${s.text}</p><div class="pm"><ul class="plus">${s.plus.map((x) => `<li>${x}</li>`).join("")}</ul><ul class="minus">${s.minus.map((x) => `<li>${x}</li>`).join("")}</ul></div></div>`)
      .join("")}</div>`);

  add("格局與三方四正", `${h2("格局與三方四正", "PATTERNS")}
    ${cards(t.patterns)}
    <h3>命宮三方四正</h3>
    <p class="plain-box">${t.sanFang.plain}</p>
    <ul class="sf-list">${t.sanFang.body.map((b) => `<li>${b.replace(/^(.+?)：/, "<b>$1</b>")}</li>`).join("")}</ul>
    <p class="verdict">${t.sanFang.summary}</p>`);

  add("生年四化", `${h2("生年四化", "FOUR TRANSFORMATIONS")}
    <p class="lead">出生年的天干決定四顆星「變化」：化祿是得到、化權是掌握、化科是名聲、化忌是執著與阻礙。四化落在哪一宮，那一方面就是你一生的重點。己年生人：武曲化祿、貪狼化權、天梁化科、文曲化忌。</p>
    <div class="nm4">${["祿", "權", "科", "忌"]
      .map((k) => {
        const x = t.natalMutagen[k];
        return `<div class="nm-c k-${k}"><div class="nm-h">${mut(k)}<b>${x.title}</b></div><p>${x.text}</p><span class="nm-tip">宜　${x.tip}</span></div>`;
      })
      .join("")}</div>
    <h3>四化的意思</h3>
    <table class="luck mean">
      <tr><th>${mut("祿")} 化祿</th><td>得到、順利、人緣、財源。落在哪一宮，那一方面容易有收穫。</td></tr>
      <tr><th>${mut("權")} 化權</th><td>掌控、能力、主導權。落在哪一宮，你在那一方面說話有分量，也容易爭主導。</td></tr>
      <tr><th>${mut("科")} 化科</th><td>名聲、貴人、文書、考試。落在哪一宮，那一方面有好名聲、遇難有人解。</td></tr>
      <tr><th>${mut("忌")} 化忌</th><td>執著、欠缺、放不下。不是壞事，而是一生最需要用心經營的地方，用得好反而是動力。</td></tr>
    </table>
    <div class="callout soft"><b>怎樣看四化？</b>祿和權同在兄弟宮，科和忌同在福德宮：一邊是「人脈帶財」，一邊是「心思太重」。對你來說，最好的開運方法，就是多和朋友合作，同時學會放下。</div>`);

  const order = ["命宮", "兄弟", "夫妻", "子女", "財帛", "疾厄", "遷移", "僕役", "官祿", "田宅", "福德", "父母"];
  for (let i = 0; i < 3; i++)
    add("十二宮詳解", `${i === 0 ? h2("十二宮詳解", "TWELVE PALACES") : ""}<div class="pds">${order.slice(i * 4, i * 4 + 4).map((nm) => palaceDetail(d, t, nm)).join("")}</div>`);

  add("大限總覽", `${h2("大限總覽", "DECADES")}
    <p class="lead">${z.fiveElementsClass}，6 歲起大限，陰男逆行，每十年以一個宮為命宮。四化欄是該大限宮干帶來的祿權科忌，以及它們飛入的本命宮位。底色是目前所在的大限。</p>
    ${decadeTable(d, t)}`);

  add(`目前大限與 ${h.year} 流年`, `${h2(`目前大限與 ${h.year} 流年`, "DECADE & YEAR")}
    <div class="mts">${mutagenTable(`大限四化（${h.decadal.stemBranch}）`, z.decades.find((x) => x.index === h.decadal.index)!.mutagen)}${mutagenTable(`${h.year} 流年四化（${h.yearly.stemBranch}）`, h.yearly.mutagen.map((s) => ({ star: s, palace: pName(z.palaces.find((p) => [...p.major, ...p.minor].some((x) => x.name === s))?.name ?? "") })))}</div>
    <h3>${t.currentDecade.title}</h3>${t.currentDecade.body.map((b) => `<p>${b}</p>`).join("")}
    <h3>${t.yearly.title}</h3>${t.yearly.body.map((b) => `<p>${b}</p>`).join("")}
    <p class="verdict">${t.yearly.verdict}</p>
    <h3>${h.year} 年可以這樣做</h3>
    <div class="todo">${t.yearly.tips.map(([k, x]) => `<div><b>${k}</b><p>${x}</p></div>`).join("")}</div>`);

  add(`${h.year} 流月與術語`, `${h2(`${h.year} 流月`, "MONTHS")}
    ${zwMonths(d)}
    <h3>術語白話小詞典</h3>
    ${gloss(t.glossary)}
    ${closing(d, "iztro")}`);

  return doc(`${esc(d.name)}・紫微斗數命盤報告`, pages, fonts);
}


const CSS = `
@page{size:A4;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
:root{--paper:#faf6ee;--paper2:#fffdf8;--paper3:#efe7d8;--ink:#26221d;--soft:#3e3830;--muted:#6b6357;--gold:#9c7a35;--goldsoft:#d9c08a;--line:#e6dac2;--cin:#a8271d}
html,body{background:#ddd}
body{font-family:WSans,sans-serif;color:var(--ink);font-size:10pt;line-height:1.75;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.page{width:210mm;height:297mm;position:relative;overflow:hidden;background:var(--paper);padding:20mm 18mm 18mm;page-break-after:always;break-after:page}
.page::before{content:"";position:absolute;inset:7mm;border:0.35mm solid var(--goldsoft);pointer-events:none}
.page::after{content:"";position:absolute;inset:8.2mm;border:0.15mm solid var(--line);pointer-events:none}
.ph{position:absolute;top:11mm;left:18mm;right:18mm;display:flex;justify-content:space-between;align-items:center;font-size:8pt;color:var(--muted);border-bottom:0.2mm solid var(--gold);padding-bottom:1.6mm;letter-spacing:.12em}
.ph .brand{display:flex;align-items:center;gap:2mm;font-family:WSerif;font-weight:900;color:var(--ink);font-size:9.5pt;letter-spacing:.2em}
.pf{position:absolute;bottom:10.5mm;left:18mm;right:18mm;display:flex;justify-content:space-between;align-items:center;font-size:7pt;color:var(--muted);border-top:0.15mm solid var(--line);padding-top:1.4mm}
.pf .pn{font-family:WSerif;font-weight:600;font-size:9pt;color:var(--gold)}
.pf .pn::before{content:"— "}.pf .pn::after{content:" —"}
.content{position:relative;height:100%;padding-top:2mm}
.seal{display:inline-flex;align-items:center;justify-content:center;background:var(--cin);color:#fff6e6;font-family:WSerif;font-weight:900;border-radius:1.2mm;box-shadow:inset 0 0 0 0.5mm rgba(255,240,220,.35);line-height:1}
h2{font-family:WSerif;font-weight:900;font-size:21pt;letter-spacing:.12em;margin:1mm 0 4mm;color:var(--ink);display:flex;flex-direction:column}
h2 .kicker{font-family:WSans;font-weight:700;font-size:7pt;letter-spacing:.45em;color:var(--gold);margin-bottom:.5mm}
h2::after{content:"";width:16mm;height:0.5mm;background:var(--gold);margin-top:2.5mm}
h3{font-family:WSerif;font-weight:900;font-size:12.5pt;letter-spacing:.1em;margin:5mm 0 2mm;color:var(--ink);display:flex;align-items:center;gap:2mm}
h3::before{content:"";width:1.6mm;height:1.6mm;background:var(--cin);transform:rotate(45deg)}
p{margin:0 0 2.2mm;text-align:justify}
.lead{color:var(--soft);font-size:10pt}
.verdict{font-family:WSerif;font-weight:600;font-size:11pt;color:var(--ink);background:linear-gradient(90deg,rgba(217,192,138,.28),rgba(217,192,138,0));border-left:0.8mm solid var(--gold);padding:2mm 3mm;margin:2mm 0 3mm}
.method{font-size:7.8pt;color:var(--muted);line-height:1.6;margin-top:2mm}
.plain{font-size:8pt;color:var(--muted)}
.callout{background:var(--paper2);border:0.2mm solid var(--goldsoft);border-radius:2mm;padding:3mm 4mm;margin:3mm 0;font-size:9.4pt;box-shadow:0 1mm 3mm rgba(80,60,20,.06)}
.callout b{font-family:WSerif;color:var(--cin);margin-right:2mm}
.callout.soft b{color:var(--gold)}
/* cover */
.cover{padding:0;display:flex;flex-direction:column;align-items:center;background:radial-gradient(ellipse at 50% 30%,#fffaf0 0%,var(--paper) 55%,#f1e8d6 100%)}
.cover::before{inset:9mm;border:0.5mm solid var(--gold)}
.cover::after{inset:11mm;border:0.2mm solid var(--goldsoft)}
.cover .mtn{position:absolute;left:0;bottom:0;width:100%;height:86mm}
.cv-top{margin-top:30mm;display:flex;flex-direction:column;align-items:center;gap:3mm}
.cv-brand{font-family:WSerif;font-weight:900;font-size:22pt;letter-spacing:.35em;margin-left:.35em}
.cv-slogan{font-family:WSerif;font-size:10pt;color:var(--gold);letter-spacing:.4em}
.cv-title{margin-top:20mm;font-family:WSerif;font-weight:900;font-size:36pt;letter-spacing:.18em;display:flex;align-items:center}
.cv-title .dot{color:var(--cin)}
.cv-sub{font-family:WSerif;font-weight:600;font-size:13pt;color:var(--muted);letter-spacing:.3em;margin-top:2mm}
.cv-name{margin-top:14mm;font-family:WSerif;font-weight:900;font-size:26pt;letter-spacing:.3em;border-bottom:0.3mm solid var(--gold);padding:0 6mm 2mm;display:flex;align-items:baseline;gap:3mm}
.cv-name small{font-size:11pt;font-weight:600;color:var(--muted);letter-spacing:.1em}
.cv-info{margin-top:9mm;border-collapse:collapse;font-size:9.6pt;position:relative;z-index:1}
.cv-info th{font-weight:400;color:var(--gold);text-align:right;padding:1.1mm 5mm 1.1mm 0;letter-spacing:.2em;font-size:8.6pt}
.cv-info td{padding:1.1mm 0;color:var(--soft)}
/* calibration */
.calib{display:flex;align-items:stretch;gap:4mm;margin:4mm 0}
.cb{flex:1;background:var(--paper2);border:0.2mm solid var(--line);border-radius:2.5mm;padding:3mm 4mm;display:flex;flex-direction:column;align-items:center;gap:.5mm}
.cb.on{border-color:var(--gold);box-shadow:0 1mm 4mm rgba(156,122,53,.15)}
.cb small{color:var(--muted);letter-spacing:.2em;font-size:7.5pt}
.cb b{font-family:WSerif;font-weight:900;font-size:22pt;line-height:1.2}
.cb.on b{color:var(--cin)}
.cb span{font-size:8.5pt;color:var(--muted)}
.cb .gzs{font-family:WSerif;font-weight:900;font-size:13pt;letter-spacing:.08em;margin-top:1mm}
.arrow{display:flex;flex-direction:column;justify-content:center;align-items:center;color:var(--gold);font-size:18pt}
.arrow small{font-size:7pt;color:var(--muted)}
.steps{margin:2mm 0 0 5mm;font-size:9.2pt}
.steps li{margin-bottom:1.4mm;padding-left:1mm}
.steps b{font-family:WSerif;color:var(--ink)}
.toc-h{margin-top:6mm}
.toc{list-style:none;counter-reset:t;font-size:10pt}
.toc li{counter-increment:t;display:flex;align-items:baseline;gap:2mm;padding:1.2mm 0}
.toc li::before{content:counter(t,cjk-ideographic);font-family:WSerif;color:var(--gold);width:7mm}
.toc i{flex:1;border-bottom:0.2mm dotted var(--goldsoft)}
.toc b{font-family:WSerif;color:var(--gold)}
/* pillars */
.pillars{width:100%;border-collapse:separate;border-spacing:0;margin:3mm 0;background:var(--paper2);border:0.25mm solid var(--gold);border-radius:2.5mm;overflow:hidden}
.pillars th,.pillars td{text-align:center;padding:1.8mm 1mm;border-bottom:0.15mm solid var(--line)}
.pillars tbody tr:last-child th,.pillars tbody tr:last-child td{border-bottom:0}
.pillars thead th{font-family:WSerif;font-weight:900;font-size:11pt;background:var(--paper3);letter-spacing:.15em;display:table-cell}
.pillars th small,.pillars td small{display:block;font-family:WSans;font-weight:400;font-size:6.8pt;color:var(--muted);letter-spacing:0}
.pillars tbody th{width:22mm;font-weight:400;color:var(--gold);font-size:8.6pt;letter-spacing:.1em;background:rgba(239,231,216,.45)}
.pillars td:nth-child(4){background:rgba(217,192,138,.13)}
.pillars .big td{padding:1mm}
.gzc{font-family:WSerif;font-weight:900;font-size:28pt;line-height:1.15}
.big em{display:block;font-style:normal;font-size:7pt;color:var(--muted);margin-top:-1mm}
.ss{font-family:WSerif;font-weight:600;font-size:10pt}
.hg{display:inline-flex;flex-direction:column;align-items:center;margin:0 1.2mm;font-family:WSerif;font-weight:900;font-size:12pt;line-height:1.2}
.hg small{font-family:WSans;font-weight:400;font-size:6.8pt;color:var(--muted)}
.meta{font-size:9pt;color:var(--soft);margin-top:1mm}
.meta b{font-family:WSerif}
.patterns{display:grid;grid-template-columns:1fr 1fr;gap:3mm}
.pat{background:var(--paper2);border:0.2mm solid var(--line);border-radius:2mm;padding:3mm 3.5mm;box-shadow:0 .6mm 2mm rgba(80,60,20,.05)}
.pat b{font-family:WSerif;font-weight:900;font-size:11pt;display:block}
.pat .plain{display:block;margin-bottom:1mm;color:var(--gold)}
.pat p{font-size:8.9pt;margin:0;line-height:1.65}
/* strength */
.bars{margin:2mm 0 4mm;display:flex;flex-direction:column;gap:2.2mm}
.bar-row{display:grid;grid-template-columns:8mm 1fr 12mm 12mm 14mm;align-items:center;gap:2mm}
.bl{font-family:WSerif;font-weight:900;font-size:15pt;text-align:center}
.bt{height:5.2mm;background:var(--paper3);border-radius:3mm;overflow:hidden}
.bf{display:block;height:100%;border-radius:3mm;opacity:.85}
.bv{font-family:WSerif;font-weight:600;font-size:10.5pt;text-align:right}
.role{font-size:7.6pt;text-align:center;border-radius:2mm;padding:.3mm 0}
.role.fav{background:rgba(61,117,86,.14);color:#2e5c43}.role.bad{background:rgba(168,39,29,.1);color:var(--cin)}.role.neu{background:var(--paper3);color:var(--muted)}
.cnt{font-size:7.4pt;color:var(--muted)}
.balance{margin:1mm 0 2mm}
.bal-label{display:flex;justify-content:space-between;font-size:8pt;color:var(--soft);margin-bottom:1mm}
.bal-track{position:relative;height:3mm;background:linear-gradient(90deg,rgba(176,54,42,.25),rgba(176,54,42,.35));border-radius:2mm;overflow:hidden}
.bal-track span{display:block;height:100%;background:linear-gradient(90deg,#a5772c,#9c7a35 60%,#7f7a70)}
.bal-track i{position:absolute;top:-1mm;bottom:-1mm;width:0.3mm;background:var(--ink)}
.verdict-row{display:grid;grid-template-columns:repeat(3,1fr);gap:3mm;margin:4mm 0 1mm}
.vbox{background:var(--paper2);border:0.2mm solid var(--line);border-radius:2.5mm;padding:3mm;display:flex;flex-direction:column;align-items:center;text-align:center}
.vbox small{font-size:7.5pt;color:var(--muted);letter-spacing:.2em}
.vbox b{font-family:WSerif;font-weight:900;font-size:17pt;margin:.5mm 0}
.vbox span{font-size:7.8pt;color:var(--muted);line-height:1.5}
.vbox.fav{border-color:rgba(61,117,86,.45)}.vbox.bad{border-color:rgba(168,39,29,.35)}
/* dayun */
.dayun{width:100%;border-collapse:collapse;font-size:8.8pt;margin-top:2mm}
.dayun th{font-weight:400;color:var(--gold);font-size:7.8pt;border-bottom:0.3mm solid var(--gold);padding:1.2mm;text-align:left;letter-spacing:.1em}
.dayun th small{color:var(--muted);margin-left:1mm}
.dayun td{padding:1.4mm 1.2mm;border-bottom:0.15mm solid var(--line);vertical-align:middle;line-height:1.45}
.dayun td small{color:var(--muted);font-size:7.4pt}
.dayun .gz{font-family:WSerif;font-weight:900;font-size:15pt;letter-spacing:.05em;width:16mm}
.dayun td:nth-child(2){font-size:8pt;color:var(--soft);width:13mm}
.dayun td:nth-child(3){width:24mm}
.dayun td:nth-child(4){width:10mm}
.dayun .note{font-size:8.6pt}
.dayun tr.cur td{background:rgba(217,192,138,.22)}
.now{font-weight:700;color:var(--cin);font-size:7.6pt}
.tone{font-family:WSerif;font-weight:900;font-size:9pt;padding:.3mm 1.6mm;border-radius:1mm}
.t-吉{background:rgba(61,117,86,.14);color:#2e5c43}.t-平{background:var(--paper3);color:var(--muted)}.t-留意{background:rgba(168,39,29,.1);color:var(--cin)}
.ten{display:grid;grid-template-columns:repeat(5,1fr);gap:2mm}
.yr{background:var(--paper2);border:0.2mm solid var(--line);border-radius:2mm;padding:2mm;display:flex;flex-direction:column;align-items:center;text-align:center;line-height:1.35}
.yr b{font-family:WSerif;font-size:10pt}
.yr .gz{font-family:WSerif;font-weight:900;font-size:15pt}
.yr small{font-size:7pt;color:var(--muted)}
.yr .lv{font-size:7.4pt;margin-top:.8mm;padding:0 1.6mm;border-radius:1mm;background:var(--paper3);color:var(--muted)}
.yr .fl{font-size:6.8pt;color:var(--soft);min-height:4.5mm;margin-top:.6mm}
.yr.lv-mid{border-color:rgba(165,119,44,.5)}.yr.lv-mid .lv{background:rgba(165,119,44,.16);color:#7d5a1f}
.yr.lv-high{border-color:rgba(168,39,29,.45)}.yr.lv-high .lv{background:rgba(168,39,29,.12);color:var(--cin)}
/* sections */
.sec{margin-bottom:5mm}
.sec h3{font-size:15pt;margin-top:3mm}
.sec p{font-size:9.7pt}
.tips{list-style:none;display:flex;flex-wrap:wrap;gap:2mm;margin-top:1mm}
.tips li{font-size:8.4pt;background:var(--paper2);border:0.2mm solid var(--goldsoft);border-radius:4mm;padding:.6mm 3mm}
.tips li::before{content:"宜　";color:var(--gold);font-family:WSerif;font-weight:900}
/* ziwei grid */
.zw .content{padding-top:0}
.zw h2{margin-bottom:3mm}
.zgrid{position:relative;display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:repeat(4,52mm);border:0.4mm solid var(--gold);background:var(--paper2)}
.zc{position:relative;border:0.15mm solid var(--line);padding:1.6mm 1.4mm 0;display:flex;flex-direction:column;z-index:2;background:rgba(255,253,248,.92)}
.zc.sf{background:rgba(250,240,218,.95)}
.zc.ming{box-shadow:inset 0 0 0 0.5mm var(--gold)}
.stars{display:flex;flex-direction:row;gap:.6mm;height:27mm;align-items:flex-start;flex-wrap:nowrap}
.st{writing-mode:vertical-rl;display:flex;align-items:center;line-height:1.05}
.st .sn{letter-spacing:.02em}
.st.maj .sn{font-family:WSerif;font-weight:900;font-size:11.5pt;color:var(--cin)}
.st.min .sn{font-family:WSerif;font-weight:600;font-size:8.6pt;color:var(--soft)}
.st .sb{font-size:6.4pt;color:var(--muted);margin-top:.4mm}
.mut{writing-mode:horizontal-tb;font-style:normal;color:#fff;font-size:6.4pt;width:3.3mm;height:3.3mm;display:inline-flex;align-items:center;justify-content:center;border-radius:.6mm;margin-top:.5mm;font-family:WSans;font-weight:700}
.empty{font-size:7pt;color:var(--muted);writing-mode:vertical-rl;letter-spacing:.3em}
.adj{font-size:6.3pt;color:var(--muted);line-height:1.35;min-height:6mm}
.tags{display:flex;gap:.8mm;flex-wrap:wrap;min-height:4mm}
.tag{font-size:6.2pt;padding:0 1.1mm;border-radius:.8mm;line-height:1.55}
.tag.dec{background:var(--ink);color:var(--paper)}
.tag.yr{background:var(--cin);color:#fff6e6}
.tag.body{border:0.15mm solid var(--gold);color:var(--gold)}
.zfoot{margin-top:auto;display:flex;align-items:flex-end;justify-content:space-between;border-top:0.15mm solid var(--line);padding:.8mm 0 1mm;font-size:6.5pt;color:var(--muted);line-height:1.25}
.zfoot .dr{font-family:WSerif;font-weight:600;font-size:8pt;color:var(--soft)}
.pn2{display:flex;flex-direction:column;align-items:flex-end}
.pn2 b{font-family:WSerif;font-weight:900;font-size:9.5pt;color:var(--ink);letter-spacing:.1em}
.zc.ming .pn2 b{color:var(--cin)}
.zcenter{grid-column:2/4;grid-row:2/4;padding:5mm 6mm;display:flex;flex-direction:column;z-index:2;background:transparent}
.zc-name{font-family:WSerif;font-weight:900;font-size:18pt;letter-spacing:.25em;text-align:center;border-bottom:0.25mm solid var(--gold);padding-bottom:1.5mm;margin-bottom:2.5mm}
.zc-name small{font-size:9pt;letter-spacing:.1em;color:var(--muted);margin-left:2mm;font-weight:600}
.zcenter dl{display:grid;grid-template-columns:17mm 1fr;row-gap:1.1mm;font-size:8pt;line-height:1.45}
.zcenter dt{color:var(--gold);letter-spacing:.05em}
.zcenter dd{color:var(--soft)}
.zcenter dd span{font-family:WSerif;font-weight:900;font-size:10pt}
.legend{margin-top:auto;text-align:center;font-size:7.4pt;color:var(--muted);line-height:1.9}
.legend .mut{vertical-align:middle;margin:0 .6mm 0 0}
.lg-sf{display:inline-block;width:8mm;border-top:0.4mm dashed var(--gold);vertical-align:middle;margin-right:1.2mm}
.sfl{position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none}
.sfl line{stroke:var(--gold);stroke-width:1.1;stroke-dasharray:5 4;vector-effect:non-scaling-stroke}
.zgrid .sfl{z-index:1;opacity:.55}
/* ziwei reading */
.plain-box{background:var(--paper3);border-radius:2mm;padding:2mm 3mm;font-size:8.8pt;color:var(--soft)}
.sf-list{list-style:none;margin-top:2mm}
.sf-list li{padding:2mm 0 2mm 4mm;border-left:0.6mm solid var(--goldsoft);margin-bottom:2mm;background:linear-gradient(90deg,rgba(255,253,248,1),rgba(255,253,248,0))}
.sf-list b{font-family:WSerif;font-weight:900;margin-right:1.5mm}
.palaces{display:grid;grid-template-columns:1fr 1fr;gap:2.4mm}
.pc{background:var(--paper2);border:0.2mm solid var(--line);border-radius:2mm;padding:2.2mm 3mm}
.pc-h{display:flex;justify-content:space-between;align-items:baseline;border-bottom:0.15mm solid var(--line);padding-bottom:.6mm;margin-bottom:.8mm}
.pc-h b{font-family:WSerif;font-weight:900;font-size:11pt;letter-spacing:.1em}
.pc-h span{font-size:7.6pt;color:var(--gold)}
.pc-s{font-family:WSerif;font-weight:600;font-size:8.2pt;color:var(--cin);margin-bottom:.6mm}
.pc-s sup{font-size:6pt;font-family:WSans;font-weight:700}
.pc p{font-size:8.3pt;line-height:1.6;margin:0}
.declist{display:grid;grid-template-columns:repeat(6,1fr);gap:1.6mm;margin:3mm 0}
.dl{background:var(--paper2);border:0.2mm solid var(--line);border-radius:1.6mm;padding:1.4mm;text-align:center;line-height:1.35}
.dl b{display:block;font-family:WSerif;font-size:9.5pt}
.dl small{font-size:7pt;color:var(--muted)}
.dl.cur{background:var(--ink);border-color:var(--ink)}
.dl.cur b,.dl.cur small{color:var(--paper)}
.vbox b span{font-size:inherit;color:inherit;line-height:inherit}
.page>.mtn{position:absolute;left:0;bottom:0;width:100%;height:62mm;z-index:0;pointer-events:none}
.page .content{z-index:1}
.dayun th{white-space:nowrap}
.tone{white-space:nowrap}
.nm{display:grid;grid-template-columns:1fr 1fr;gap:2.4mm}
.nm-c{background:var(--paper2);border:0.2mm solid var(--line);border-radius:2mm;padding:2.4mm 3mm}
.nm-c .mut{width:4.2mm;height:4.2mm;font-size:7.6pt;margin-right:1.6mm;vertical-align:-0.6mm}
.nm-c b{font-family:WSerif;font-weight:900;font-size:10.5pt}
.nm-c small{margin-left:2mm;color:var(--gold);font-size:8pt}
.nm-c p{font-size:8.5pt;line-height:1.6;margin:1mm 0 0}
.mts{display:grid;grid-template-columns:1fr 1fr;gap:3mm;margin:2mm 0 1mm}
.mt{background:var(--paper2);border:0.2mm solid var(--line);border-radius:2mm;padding:2.4mm 3.5mm}
.mt-h{font-family:WSerif;font-weight:900;font-size:10pt;border-bottom:0.15mm solid var(--line);padding-bottom:1mm;margin-bottom:1mm}
.mt-r{display:flex;align-items:center;gap:2mm;font-size:9pt;padding:.5mm 0}
.mt-r .mut{width:4mm;height:4mm;font-size:7pt;margin:0}
.mt-r b{font-family:WSerif;width:22mm}
.mt-r span{color:var(--soft)}
.howto{display:grid;grid-template-columns:1fr 1fr 1fr;gap:2.4mm}
.howto div{background:var(--paper2);border:0.2mm solid var(--line);border-radius:2mm;padding:2.4mm 3mm}
.howto b{font-family:WSerif;font-weight:900;font-size:10.5pt;color:var(--gold)}
.howto p{font-size:8.6pt;line-height:1.6;margin:.6mm 0 0}
.rel{display:flex;flex-direction:column;gap:2mm}
.rel div{display:grid;grid-template-columns:10mm 34mm 1fr;grid-template-rows:auto auto;column-gap:3mm;align-items:baseline;border-bottom:0.15mm solid var(--line);padding-bottom:1.6mm}
.rel .k{grid-row:1/3;font-size:7.4pt;color:#fff;background:var(--gold);border-radius:1mm;text-align:center;padding:.2mm 0;align-self:start;margin-top:1mm}
.rel b{font-family:WSerif;font-weight:900;font-size:10.5pt}
.rel small{grid-column:2;grid-row:2;font-size:7.8pt;color:var(--gold)}
.rel p{grid-column:3;grid-row:1/3;font-size:8.9pt;line-height:1.6;margin:0}
.ssg{display:flex;flex-direction:column;gap:1.6mm;margin:2mm 0 4mm}
.ss-row{display:grid;grid-template-columns:12mm 20mm 1fr 10mm 34mm;align-items:center;gap:2mm}
.ss-row b{font-family:WSerif;font-weight:900;font-size:11pt}
.ss-row small{font-size:7.4pt;color:var(--muted)}
.ss-row .bt{height:4mm}
.ss-row .bf{background:linear-gradient(90deg,var(--gold),var(--cin))}
.ss-row em{font-style:normal;font-family:WSerif;font-weight:600;text-align:right;font-size:9.5pt}
.ss-row .at{font-size:7.6pt;color:var(--soft)}
.ss-row.zero{opacity:.45}
.ss-notes{display:grid;grid-template-columns:1fr 1fr;gap:2.4mm}
.ss-notes div{background:var(--paper2);border:0.2mm solid var(--line);border-radius:2mm;padding:2.2mm 3mm}
.ss-notes b{font-family:WSerif;font-weight:900;font-size:10.5pt;color:var(--cin)}
.ss-notes p{font-size:8.5pt;line-height:1.6;margin:.6mm 0 0}
.kin{display:grid;grid-template-columns:1fr 1fr;gap:2.4mm;margin-top:1mm}
.kin div{background:var(--paper2);border:0.2mm solid var(--line);border-radius:2mm;padding:2.2mm 3mm}
.kin b{font-family:WSerif;font-weight:900;font-size:10.5pt;color:var(--gold)}
.kin p{font-size:8.6pt;line-height:1.6;margin:.6mm 0 0}
.fields{display:flex;flex-wrap:wrap;gap:1.6mm;align-items:center;margin:1mm 0 1.5mm}
.fields span{font-family:WSerif;font-weight:900;font-size:9pt;color:var(--gold);margin-right:1mm}
.fields i{font-style:normal;font-size:8.4pt;background:var(--paper3);border-radius:1.2mm;padding:.4mm 2.2mm}
.organs{width:100%;border-collapse:collapse;font-size:8.6pt;margin:1mm 0 1.5mm}
.organs th{font-weight:400;color:var(--gold);text-align:left;border-bottom:0.3mm solid var(--gold);padding:.8mm 1.5mm;font-size:7.8pt}
.organs td{padding:1mm 1.5mm;border-bottom:0.15mm solid var(--line)}
.organs td:first-child{font-family:WSerif;font-weight:900;width:24mm}
.organs .warn{color:var(--cin);font-weight:700}
.curve{width:100%;height:30mm;margin:1mm 0 2mm}
.curve .g{stroke:var(--line);stroke-width:1}
.curve .ln{fill:none;stroke:var(--gold);stroke-width:2.2}
.curve circle{fill:var(--cin)}
.curve .lb{font-size:11px;fill:var(--muted);font-family:WSerif}
.curve .ax{font-size:10px;fill:var(--muted)}
.dayun .adv{color:var(--gold)}
.yr p{font-size:7pt;line-height:1.45;color:var(--soft);margin:1mm 0 0;text-align:left}
.ten .yr{justify-content:flex-start}
.months{width:100%;border-collapse:collapse;font-size:8.2pt;margin-top:1mm}
.months th{font-weight:400;color:var(--gold);text-align:left;border-bottom:0.3mm solid var(--gold);padding:.8mm 1.2mm;font-size:7.6pt;white-space:nowrap}
.months td{padding:.75mm 1.2mm;border-bottom:0.15mm solid var(--line);line-height:1.45}
.months td small{color:var(--muted)}
.months .gz{font-family:WSerif;font-weight:900;font-size:10.5pt;white-space:nowrap}
.months .warn{color:var(--cin)}
.t-順{background:rgba(61,117,86,.14);color:#2e5c43}.t-慎{background:rgba(168,39,29,.1);color:var(--cin)}
.m4{white-space:nowrap}
.m4 span{display:inline-flex;align-items:center;gap:.5mm;margin-right:1.4mm;font-size:7.8pt}
.m4 .mut{margin:0;width:3.2mm;height:3.2mm;font-size:6pt}
.m4 small{color:var(--muted);font-size:6.8pt}
.luck{width:100%;border-collapse:collapse;font-size:9pt}
.luck th{font-family:WSerif;font-weight:900;color:var(--gold);text-align:left;width:18mm;padding:1.2mm 0;border-bottom:0.15mm solid var(--line)}
.luck td{padding:1.2mm 0;border-bottom:0.15mm solid var(--line)}
.profile{display:grid;grid-template-columns:repeat(6,1fr);gap:2mm;margin-bottom:2mm}
.profile div{background:var(--paper2);border:0.2mm solid var(--line);border-radius:2mm;padding:2.4mm 1mm;text-align:center;display:flex;flex-direction:column}
.profile small{font-size:7.4pt;color:var(--gold);letter-spacing:.15em}
.profile b{font-family:WSerif;font-weight:900;font-size:13pt}
.profiles{display:flex;flex-direction:column;gap:3mm;margin-top:3mm}
.sp{background:var(--paper2);border:0.2mm solid var(--line);border-radius:2.5mm;padding:3mm 4mm;box-shadow:0 .6mm 2mm rgba(80,60,20,.05)}
.sp-h{display:flex;align-items:baseline;gap:3mm;border-bottom:0.15mm solid var(--line);padding-bottom:1mm;margin-bottom:1.4mm}
.sp-h b{font-family:WSerif;font-weight:900;font-size:14pt;color:var(--cin)}
.sp-h span{font-size:8pt;color:var(--gold)}
.sp p{font-size:9pt;line-height:1.65;margin-bottom:1.4mm}
.pm{display:grid;grid-template-columns:1fr 1fr;gap:3mm}
.pm ul{list-style:none;font-size:8.4pt}
.pm li{padding-left:4mm;position:relative;line-height:1.6}
.plus li::before{content:"＋";position:absolute;left:0;color:#3d7556;font-weight:700}
.minus li::before{content:"－";position:absolute;left:0;color:var(--cin);font-weight:700}
.nm4{display:grid;grid-template-columns:1fr 1fr;gap:3mm;margin:3mm 0}
.nm4 .nm-c{padding:3mm 3.5mm;display:flex;flex-direction:column}
.nm-h{display:flex;align-items:center;gap:2mm;margin-bottom:1.4mm}
.nm-h .mut{width:5mm;height:5mm;font-size:8.5pt;margin:0}
.nm-h b{font-family:WSerif;font-weight:900;font-size:11.5pt}
.nm4 p{font-size:9pt;line-height:1.7;margin:0 0 2mm;flex:1}
.nm-tip{font-size:8.2pt;color:var(--gold);font-family:WSerif;font-weight:600}
.k-忌{border-color:rgba(38,34,29,.35)!important}
.pds{display:flex;flex-direction:column;gap:2.4mm}
.pd{background:var(--paper2);border:0.2mm solid var(--line);border-radius:2.5mm;padding:2.4mm 4mm 2.2mm}
.pd-h{display:flex;align-items:center;gap:3mm;border-bottom:0.2mm solid var(--goldsoft);padding-bottom:1mm;margin-bottom:1.2mm}
.pd-h b{font-family:WSerif;font-weight:900;font-size:13pt;letter-spacing:.1em;white-space:nowrap}
.pd-m{font-size:7.6pt;color:var(--gold);margin-left:auto;white-space:nowrap}
.pd-s{display:flex;flex-wrap:wrap;gap:1.6mm;align-items:center}
.ps{font-family:WSerif;font-weight:600;font-size:9pt;color:var(--soft);display:inline-flex;align-items:center;gap:.6mm}
.ps.maj{font-weight:900;font-size:10.5pt;color:var(--cin)}
.ps small{font-family:WSans;font-weight:400;font-size:6.8pt;color:var(--muted)}
.ps .mut{margin:0}
.ps-empty{font-size:7.6pt;color:var(--muted);font-family:WSans;font-weight:400}
.pd-f{display:flex;align-items:center;gap:3mm}
.adjs{font-size:6.8pt;color:var(--muted);margin-left:auto;text-align:right}
.pd .verdict{font-size:9.8pt;margin:.6mm 0 1.2mm;padding:1.2mm 3mm}
.pd p{font-size:8.8pt;line-height:1.62;margin-bottom:1mm}
.pd .tips{margin-top:.4mm}
.dec{width:100%;border-collapse:collapse;font-size:8.4pt;margin-top:2mm}
.dec th{font-weight:400;color:var(--gold);text-align:left;border-bottom:0.3mm solid var(--gold);padding:1mm;font-size:7.6pt}
.dec td{padding:1.5mm 1mm;border-bottom:0.15mm solid var(--line);vertical-align:middle;line-height:1.45}
.dec td b{font-family:WSerif;font-size:9.5pt}
.dec td small{color:var(--muted);font-size:7pt}
.dec .st2{font-family:WSerif;font-weight:900;color:var(--cin);font-size:9pt;width:20mm}
.dec .m4{width:52mm;white-space:normal}
.dec .m4 span{display:inline-flex;width:24mm;margin:.2mm 0}
.dec .note{font-size:8pt}
.dec tr.cur td{background:rgba(217,192,138,.22)}
.months .m4.s span{margin-right:1mm}
.mean th{width:24mm;white-space:nowrap}
.mean .mut{vertical-align:-0.5mm;margin:0 1mm 0 0}
.todo{display:grid;grid-template-columns:1fr 1fr;gap:2.4mm}
.todo div{background:var(--paper2);border:0.2mm solid var(--line);border-radius:2mm;padding:2.2mm 3mm}
.todo b{font-family:WSerif;font-weight:900;font-size:10.5pt;color:var(--gold)}
.todo p{font-size:8.6pt;line-height:1.6;margin:.6mm 0 0}
.gloss{display:grid;grid-template-columns:24mm 1fr;row-gap:1.3mm;column-gap:3mm;font-size:9pt}
.gloss dt{font-family:WSerif;font-weight:900;color:var(--ink);border-right:0.3mm solid var(--goldsoft)}
.gloss dd{color:var(--soft);line-height:1.6}
.closing{margin-top:5mm;display:flex;flex-direction:column;align-items:center;text-align:center;gap:3mm}
.closing p{text-align:center;font-family:WSerif;font-weight:600;font-size:11pt;letter-spacing:.1em}
.closing .fine{font-family:WSans;font-weight:400;font-size:7.6pt;color:var(--muted);letter-spacing:0;max-width:150mm;line-height:1.7}
`;
