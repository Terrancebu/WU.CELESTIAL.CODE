import type { Jiao } from "@/server/ritual/random";

export const JIAO_TEXT: Record<Jiao, { name: string; shape: string; meaning: string }> = {
  sheng: { name: "聖茭", shape: "一平一凸", meaning: "神明點頭了，可以。" },
  xiao: { name: "笑茭", shape: "兩面都是平的", meaning: "神明笑一笑。可能問題不夠清楚，或時候未到，換個說法再問。" },
  yin: { name: "陰茭", shape: "兩面都是凸的", meaning: "先不要，再想一想。" },
};
