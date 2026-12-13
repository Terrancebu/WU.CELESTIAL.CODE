/**
 * 全站美術集中在這裡。現在都是程式畫的暫代圖，
 * 素材到位後只要換掉對應元件的內容（編號對照素材文件 P1–P9、C1–C5）。
 *
 * P1/P2 首頁背景        → InkLandscape（wide / 手機）
 * P3    祥雲            → XiangYun
 * P4    求籤殿內        → TubeStage 背景（ritual/games.tsx）
 * P5    廟埕地磚        → JiaoStage 背景（ritual/games.tsx）
 * P6    頁尾遠山        → FooterHills（site-footer.tsx）
 * P7    拿督公神龕      → ShrineArt
 * P8    財庫與元寶      → TreasuryArt
 * C1    標誌字          → site-header.tsx 文字標誌
 * C2    直排標語        → home/hero.tsx 右側
 * C3    問天機          → home/hero.tsx 標題
 * C4/C5 功能名          → home/qian-slips.tsx
 */
export { InkLandscape, CharReveal, CloudRule } from "@/components/ink/ink-landscape";
export { XiangYun, TempleRoof } from "@/components/ink/xiangyun";
export { ShrineArt, TreasuryArt, IncenseStick, Ingot, Burner } from "./ritual-art";
