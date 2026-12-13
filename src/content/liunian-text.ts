/** 流年大運的標籤與注意事項（原創白話）。伺服器與畫面共用，不含計算。 */

export type FlagCode = "zhiTaiSui" | "chongTaiSui" | "xingTaiSui" | "haiTaiSui" | "poTaiSui" | "chongDay" | "tianKeDiChong" | "jiaoYun";

export const FLAG_LABEL: Record<FlagCode, string> = {
  zhiTaiSui: "本命年（值太歲）",
  chongTaiSui: "沖太歲",
  xingTaiSui: "刑太歲",
  haiTaiSui: "害太歲",
  poTaiSui: "破太歲",
  chongDay: "沖日支",
  tianKeDiChong: "天剋地沖",
  jiaoYun: "交運年",
};


/** 每種情況的注意事項（原創白話） */
export const FLAG_ADVICE: Record<FlagCode, { area: string; text: string }> = {
  zhiTaiSui: { area: "心態與作息", text: "本命年習俗上講「坐太歲」，容易覺得事情多、心定不下來。重要的決定多問一兩個人，作息盡量規律。" },
  chongTaiSui: { area: "變動與出行", text: "沖太歲的年份，生活比較容易有變動，例如換工作、搬家、遠行。不是不能動，而是動之前多做準備，合約和證件多看一次。" },
  xingTaiSui: { area: "人際與口舌", text: "刑太歲講的是摩擦。這一年說話留三分，和同事、家人有意見時先冷一冷再談，少替人作保。" },
  haiTaiSui: { area: "人際與健康", text: "害太歲講的是暗中的小損耗：小人、小病、小破財。身體有不舒服早點看醫生，錢財往來寫清楚。" },
  poTaiSui: { area: "計劃與錢財", text: "破太歲講的是計劃容易被打亂。大筆開銷和投資放慢一點，留一筆備用錢。" },
  chongDay: { area: "感情與家庭", text: "流年沖到日支（夫妻宮），感情和家裡比較容易有起伏。多花時間陪伴，有事好好講，不要冷戰。" },
  tianKeDiChong: { area: "整體", text: "天干相剋、地支相沖，是民俗裡比較需要小心的組合。這一年凡事穩一點，高風險的活動和投資能免就免。" },
  jiaoYun: { area: "轉換期", text: "交運年是換大運的一年，常常覺得環境或心態在轉。給自己一點適應時間，不要急著一次改變太多。" },
};

