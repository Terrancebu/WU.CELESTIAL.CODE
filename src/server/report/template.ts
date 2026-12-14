import type { ReportData } from "./build";
import type { WuXing } from "@/server/astro/bazi";
import { sanFangSiZheng, type ZwPalace, type ZwStar } from "./ziwei";

/**
 * 命理報告的 HTML 版面（A4 直式，每頁固定尺寸，交給 Chromium 列印成 PDF）。
 * 墨韻配色：米色紙底、金色細線、水墨山、朱砂印。
 * 解讀文字由呼叫方傳入（樣稿為人工撰寫，正式版由規則庫產生）。
 */

export interface ReportText {
  baziOverview: { verdict: string; body: string[] };
  baziPatterns: { name: string; plain: string; read: string }[];
  baziSections: { title: string; verdict: string; body: string[]; tips?: string[] }[];
  daYunNotes: Record<string, { tone: string; text: string }>;
  ziweiOverview: { verdict: string; body: string[] };
  sanFangNote: { title: string; plain: string; body: string[] };
  palaceNotes: Record<string, string>;
  natalMutagenNotes: Record<string, string>;
  decadalNote: { title: string; body: string[] };
  yearlyNote: { title: string; body: string[] };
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

function daYunTable(d: ReportData, t: ReportText): string {
  const nowYear = d.ziwei.horoscope.year;
  const rows = d.liunian.daYun
    .map((y) => {
      const note = t.daYunNotes[y.ganZhi];
      const cur = nowYear >= y.startYear && nowYear <= y.endYear;
      return `<tr class="${cur ? "cur" : ""}"><td class="gz">${gz(y.ganZhi)}</td><td>${y.ganShiShen}<br>${y.zhiShiShen}</td><td>${y.startAge}–${y.endAge} 歲<br><small>${y.startYear}–${y.endYear}</small></td><td><span class="tone t-${note?.tone}">${note?.tone ?? ""}</span></td><td class="note">${note?.text ?? ""}${cur ? ` <b class="now">${nowYear} 年交入</b>` : ""}</td></tr>`;
    })
    .join("");
  return `<table class="dayun"><thead><tr><th>大運</th><th>十神<small>干／支</small></th><th>年齡（虛歲）</th><th>評</th><th>重點</th></tr></thead><tbody>${rows}</tbody></table>`;
}

function nextTenTable(d: ReportData): string {
  const lv: Record<string, string> = { high: "多留意", mid: "小心", calm: "平穩" };
  return `<div class="ten">${d.liunian.nextTen
    .map(
      (y) => `<div class="yr lv-${y.level}"><b>${y.year}</b><span class="gz">${gz(y.ganZhi)}</span><small>${y.age} 歲・${y.ganShiShen}</small><span class="lv">${lv[y.level]}</span><span class="fl">${y.labels.join("、") || "　"}</span></div>`,
    )
    .join("")}</div>`;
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

function natalMut(d: ReportData) {
  const out: { k: string; star: string; palace: string }[] = [];
  for (const p of d.ziwei.palaces)
    for (const s of [...p.major, ...p.minor]) if (s.mutagen) out.push({ k: s.mutagen, star: s.name, palace: p.name === "命宮" ? "命宮" : p.name + "宮" });
  return out.sort((a, b) => "祿權科忌".indexOf(a.k) - "祿權科忌".indexOf(b.k));
}

function palaceOfStar(d: ReportData, star: string) {
  return d.ziwei.palaces.find((p) => [...p.major, ...p.minor].some((s) => s.name === star));
}

function mutagenTable(d: ReportData, title: string, stars: string[]): string {
  return `<div class="mt"><div class="mt-h">${title}</div>${stars
    .map((s, i) => {
      const k = "祿權科忌"[i];
      const p = palaceOfStar(d, s);
      return `<div class="mt-r">${mut(k)}<b>${s}化${k}</b><span>→ ${p ? (p.name === "命宮" ? "命宮" : p.name + "宮") : "—"}</span></div>`;
    })
    .join("")}</div>`;
}

function sectionBlock(s: ReportText["baziSections"][number]): string {
  return `<article class="sec">
    <h3>${s.title}</h3>
    <p class="verdict">${s.verdict}</p>
    ${s.body.map((b) => `<p>${b}</p>`).join("")}
    ${s.tips?.length ? `<ul class="tips">${s.tips.map((x) => `<li>${x}</li>`).join("")}</ul>` : ""}
  </article>`;
}

export function renderReportHtml(d: ReportData, t: ReportText, fonts: FontPaths): string {
  const pages: string[] = [];
  let n = 1;
  const add = (title: string, body: string, cls = "") => pages.push(page(++n, title, body, cls));

  // 1 封面
  pages.push(`<section class="page cover">
    <div class="frame"></div>
    <div class="cv-top">${seal("巫", 15)}<div class="cv-brand">巫·天機序</div><div class="cv-slogan">天機有跡　萬象有序</div></div>
    <div class="cv-title"><span>八字</span><span class="dot">・</span><span>紫微斗數</span></div>
    <div class="cv-sub">命　理　報　告</div>
    <div class="cv-name">${esc(d.name)}<small>${d.gender === "男" ? "先生" : "女士"}</small></div>
    <table class="cv-info">
      <tr><th>陽曆</th><td>${d.clockTime}</td></tr>
      <tr><th>農曆</th><td>${d.lunarDate}・${d.ziwei.timeLabel}</td></tr>
      <tr><th>出生地</th><td>${d.place.label}（東經 ${d.place.longitude}°）</td></tr>
      <tr><th>真太陽時</th><td>${d.trueSolarTime}</td></tr>
      <tr><th>報告編號</th><td>${d.reportNo}</td></tr>
      <tr><th>出具日期</th><td>${d.issued}</td></tr>
    </table>
    ${mountains(800, 260, 7)}
  </section>`);

  // 2 出生資料與校正、目錄
  add(
    "出生資料與時間校正",
    `${h2("出生資料與時間校正", "BIRTH DATA")}
    <p class="lead">排盤用的不是鐘錶時間，而是出生地的「真太陽時」，也就是太陽真正走到的位置。這一步會直接影響時柱，所以先講清楚。</p>
    <div class="calib">
      <div class="cb"><small>鐘錶時間</small><b>${d.clockTime.split(" ")[1]}</b><span>${d.clockTime.split(" ")[0]}</span><span class="gzs">${d.clockPillars.map((x) => gz(x)).join("　")}</span></div>
      <div class="arrow">→<small>經度＋均時差</small></div>
      <div class="cb on"><small>真太陽時</small><b>${d.trueSolarTime.split(" ")[1]}</b><span>${d.trueSolarTime.split(" ")[0]}</span><span class="gzs">${d.pillars.map((p) => (p ? gz(p.gan + p.zhi) : "")).join("　")}</span></div>
    </div>
    <ol class="steps">
      <li><b>標準時區</b>：1989 年的馬來西亞半島已統一用 UTC+8（1982 年 1 月起）。UTC+8 的標準經線在東經 120°，但巴生在東經 ${d.place.longitude}°，太陽要晚一些才到。</li>
      <li><b>經度差</b>：(${d.place.longitude} − 120) × 4 分鐘 ≈ ${((d.place.longitude - 120) * 4).toFixed(1)} 分鐘。</li>
      <li><b>均時差</b>：地球繞日軌道是橢圓，太陽每天到正中的時間會前後浮動，出生當天約 ${d.solarCorrection!.eotMin.toFixed(1)} 分鐘。</li>
      <li><b>合計</b>：${d.solarCorrection!.lonMin.toFixed(1)} ${d.solarCorrection!.eotMin < 0 ? "−" : "+"} ${Math.abs(d.solarCorrection!.eotMin).toFixed(1)} ≈ ${d.solarCorrection!.totalMin.toFixed(1)} 分鐘，真太陽時是 ${d.trueSolarTime}。</li>
      <li><b>子時換日</b>：本報告採用「23:00 換日」。真太陽時落在 23 點後，屬於子時，日柱算翌日（即 3 月 1 日的庚申日），時柱為丙子。</li>
    </ol>
    <div class="callout"><b>差別在哪裡？</b>若照鐘錶時間 01:02 排，時柱是丁丑；校正後是丙子。年、月、日三柱不變，時柱的十神由「正官」變成「七殺」，地支由丑土變成子水，對五行力量和晚年運的看法都有影響。本報告以真太陽時為準。</div>
    <h3 class="toc-h">目錄</h3>
    <ol class="toc">
      <li><span>八字命盤</span><i></i><b>3</b></li>
      <li><span>五行力量與喜用神</span><i></i><b>4</b></li>
      <li><span>大運與未來十年</span><i></i><b>5</b></li>
      <li><span>八字分項解讀：性格・事業・財運・感情・健康</span><i></i><b>6</b></li>
      <li><span>紫微斗數命盤</span><i></i><b>8</b></li>
      <li><span>命宮與三方四正</span><i></i><b>9</b></li>
      <li><span>十二宮解讀</span><i></i><b>10</b></li>
      <li><span>大限與 ${d.ziwei.horoscope.year} 流年</span><i></i><b>11</b></li>
      <li><span>術語白話小詞典</span><i></i><b>12</b></li>
    </ol>`,
  );

  // 3 八字命盤
  add(
    "八字命盤",
    `${h2("八字命盤", "FOUR PILLARS")}
    <p class="lead">四柱八字以日柱天干為「日主」，代表你自己。字的顏色代表五行：${(["木", "火", "土", "金", "水"] as WuXing[]).map((e) => `<b style="color:${EL_COLOR[e]}">${e}</b>`).join("・")}。</p>
    ${pillarTable(d)}
    <p class="meta">日主 <b>${colored(d.dayMaster.gan)}${d.dayMaster.wuXing}</b>　｜　日柱旬空 <b>${d.kong.join("")}</b><span class="plain">（落在這兩個地支的事，常有想了沒做的感覺）</span>　｜　生肖 ${d.liunian.natal.shengXiao}</p>
    <h3>盤中重點</h3>
    <div class="patterns">${t.baziPatterns
      .map((p) => `<div class="pat"><b>${p.name}</b><span class="plain">${p.plain}</span><p>${p.read}</p></div>`)
      .join("")}</div>`,
  );

  // 4 五行、強弱、喜用
  const v = d.verdict;
  add(
    "五行力量與喜用神",
    `${h2("五行力量與喜用神", "FIVE ELEMENTS")}
    ${strengthChart(d)}
    <p class="method">算法：天干每字 1 分；地支藏干按本氣 1、中氣 0.5、餘氣 0.3 計；月支是「月令」，影響最大，整支乘 1.5。字數是天干地支表面的五行個數，只作對照。</p>
    <div class="verdict-row">
      <div class="vbox"><small>日主強弱</small><b>${v.level === "偏弱" ? "身偏弱" : v.level === "偏強" ? "身偏強" : "中和"}</b><span>月令：庚金在寅月為「${v.season}」</span></div>
      <div class="vbox fav"><small>喜用神</small><b>${v.favorable.map((e) => `<span style="color:${EL_COLOR[e]}">${e}</span>`).join("・")}</b><span>土生金（印），金幫身（比劫）</span></div>
      <div class="vbox bad"><small>忌神</small><b>${v.unfavorable.map((e) => `<span style="color:${EL_COLOR[e]}">${e}</span>`).join("・")}</b><span>火剋金（官殺），木生火（財）</span></div>
    </div>
    <h3>總論</h3>
    <p class="verdict">${t.baziOverview.verdict}</p>
    ${t.baziOverview.body.map((b) => `<p>${b}</p>`).join("")}
    <div class="callout soft"><b>喜用神怎樣用？</b>土、金對應的顏色是米黃、啡色、白色、金色；方位是中央、西方；行業如地產、建築、金融、機械、工程、法律、管理。這些是傳統對應，當作生活上的小參考就好，不必為此勉強自己。</div>`,
  );

  // 5 大運流年
  add(
    "大運與未來十年",
    `${h2("大運與未來十年", "LUCK CYCLES")}
    <p class="lead">陰年出生的男命，大運逆行。約 ${d.liunian.startAge.years} 歲 ${d.liunian.startAge.months} 個月起運，每十年換一步。底色標示的是 ${d.ziwei.horoscope.year} 年所在的大運。</p>
    ${daYunTable(d, t)}
    <h3>未來十年流年（${d.liunian.nextTen[0].year}–${d.liunian.nextTen[9].year}）</h3>
    ${nextTenTable(d)}
    <p class="method">流年按民俗常用的沖、刑、害、破太歲與沖日支判斷，只標示要多留意的年份，不代表凶吉定數。年齡用虛歲。</p>`,
  );

  // 6–7 分項解讀
  add("八字分項解讀", `${h2("八字分項解讀", "READING")}${t.baziSections.slice(0, 2).map(sectionBlock).join("")}`, "mtn-p");
  add("八字分項解讀", `${t.baziSections.slice(2).map(sectionBlock).join("")}`);

  // 8 紫微命盤
  add("紫微斗數命盤", `${h2("紫微斗數命盤", "ZI WEI DOU SHU")}${ziweiGrid(d)}<p class="method">星曜旁的小字是亮度（廟、旺、得、利、平、陷）；彩色小方塊是生年四化。每宮底部：左為長生十二神與博士十二神，中為大限年齡，右為宮名與宮干支。</p>`, "zw");

  // 9 命宮與三方四正
  add(
    "命宮與三方四正",
    `${h2("命宮與三方四正", "LIFE PALACE")}
    <p class="verdict">${t.ziweiOverview.verdict}</p>
    ${t.ziweiOverview.body.map((b) => `<p>${b}</p>`).join("")}
    <h3>${t.sanFangNote.title}</h3>
    <p class="plain-box">${t.sanFangNote.plain}</p>
    <ul class="sf-list">${t.sanFangNote.body.map((b) => `<li>${b.replace(/^(.+?)：/, "<b>$1</b>")}</li>`).join("")}</ul>
    <h3>生年四化</h3>
    <div class="nm">${natalMut(d)
      .map(({ k, star, palace }) => `<div class="nm-c">${mut(k)}<b>${star}化${k}</b><small>${palace}</small><p>${t.natalMutagenNotes[k] ?? ""}</p></div>`)
      .join("")}</div>`,
  );

  // 10 十二宮
  const order = ["命宮", "兄弟", "夫妻", "子女", "財帛", "疾厄", "遷移", "僕役", "官祿", "田宅", "福德", "父母"];
  add(
    "十二宮解讀",
    `${h2("十二宮解讀", "TWELVE PALACES")}
    <div class="palaces">${order
      .map((name) => {
        const p = d.ziwei.palaces.find((q) => q.name === name)!;
        const stars = [...p.major, ...p.minor].map((s) => s.name + (s.mutagen ? `<sup style="color:${MUT_COLOR[s.mutagen]}">${s.mutagen}</sup>` : "")).join("・") || "空宮";
        return `<div class="pc"><div class="pc-h"><b>${name === "命宮" ? "命宮" : name + "宮"}</b><span>${p.stem}${p.branch}</span></div><div class="pc-s">${stars}</div><p>${t.palaceNotes[name] ?? ""}</p></div>`;
      })
      .join("")}</div>`,
  );

  // 11 大限、流年
  const decRows = [...d.ziwei.palaces]
    .sort((a, b) => a.decadal[0] - b.decadal[0])
    .map((p) => `<span class="dl ${p.index === d.ziwei.horoscope.decadal.index ? "cur" : ""}"><b>${p.decadal[0]}–${p.decadal[1]}</b><small>${p.name}・${p.stem}${p.branch}</small></span>`)
    .join("");
  add(
    `大限與 ${d.ziwei.horoscope.year} 流年`,
    `${h2(`大限與 ${d.ziwei.horoscope.year} 流年`, "DECADES & YEAR")}
    <p class="lead">${d.ziwei.fiveElementsClass}，6 歲起大限，陰男逆行，每十年移一宮。</p>
    <div class="declist">${decRows}</div>
    <div class="mts">${mutagenTable(d, `大限四化（${d.ziwei.horoscope.decadal.stemBranch}）`, d.ziwei.horoscope.decadal.mutagen)}${mutagenTable(d, `${d.ziwei.horoscope.year} 流年四化（${d.ziwei.horoscope.yearly.stemBranch}）`, d.ziwei.horoscope.yearly.mutagen)}</div>
    <h3>${t.decadalNote.title}</h3>${t.decadalNote.body.map((b) => `<p>${b}</p>`).join("")}
    <h3>${t.yearlyNote.title}</h3>${t.yearlyNote.body.map((b, i) => `<p class="${i === t.yearlyNote.body.length - 1 ? "verdict" : ""}">${b}</p>`).join("")}`,
  );

  // 12 術語、聲明
  add(
    "術語白話小詞典",
    `${h2("術語白話小詞典", "GLOSSARY")}
    <dl class="gloss">${t.glossary.map(([k, v2]) => `<dt>${k}</dt><dd>${v2}</dd>`).join("")}</dl>
    <div class="closing">
      ${seal("巫", 12)}
      <p>天機有跡，萬象有序。<br>命盤是一張地圖，路還是要自己走。</p>
      <p class="fine">排盤：八字以 lunar-typescript、紫微斗數以 iztro 推算，時間經真太陽時校正、23:00 換日。解讀為傳統命理的白話整理，只講傾向，不作定論。健康、法律、財務問題，請諮詢相關專業人士。報告編號 ${d.reportNo}。</p>
    </div>`,
    "mtn-p",
  );

  return `<!DOCTYPE html><html lang="zh-Hant-MY"><head><meta charset="utf-8"><title>${esc(d.name)}・八字紫微命理報告｜巫·天機序</title>
<style>
@font-face{font-family:WSerif;font-weight:400;src:url("${fonts.serif400}")}
@font-face{font-family:WSerif;font-weight:600;src:url("${fonts.serif600}")}
@font-face{font-family:WSerif;font-weight:900;src:url("${fonts.serif900}")}
@font-face{font-family:WSans;font-weight:400;src:url("${fonts.sans400}")}
@font-face{font-family:WSans;font-weight:700;src:url("${fonts.sans700}")}
${CSS}
</style></head><body>${pages.join("\n")}</body></html>`;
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
.gloss{display:grid;grid-template-columns:24mm 1fr;row-gap:2mm;column-gap:3mm;font-size:9pt}
.gloss dt{font-family:WSerif;font-weight:900;color:var(--ink);border-right:0.3mm solid var(--goldsoft)}
.gloss dd{color:var(--soft);line-height:1.6}
.closing{margin-top:9mm;display:flex;flex-direction:column;align-items:center;text-align:center;gap:3mm}
.closing p{text-align:center;font-family:WSerif;font-weight:600;font-size:11pt;letter-spacing:.1em}
.closing .fine{font-family:WSans;font-weight:400;font-size:7.6pt;color:var(--muted);letter-spacing:0;max-width:150mm;line-height:1.7}
`;
