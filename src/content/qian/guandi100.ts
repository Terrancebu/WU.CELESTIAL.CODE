/**
 * 關帝靈籤一百首
 *
 * 籤文必須取自已核實的公有領域版本，並在 SOURCE 註明出處。
 * 版本未核實前不放任何籤文，介面會顯示「籤詩待補」，避免用來路不明的文本。
 * 白話解讀（plain）全部原創撰寫。
 */
export interface QianPoem {
  number: number;
  grade: string;
  poem: string[];
  story?: string;
  plain: { topic: string; text: string }[];
}

export const QIAN_SET = { code: "guandi100", name: "關帝靈籤", count: 100 } as const;

/** 待核實：版本名稱、刻印年代、館藏或掃描來源 */
export const SOURCE: string | null = null;

export const POEMS: Record<number, QianPoem> = {};

export function getPoem(n: number): QianPoem | null {
  return POEMS[n] ?? null;
}
