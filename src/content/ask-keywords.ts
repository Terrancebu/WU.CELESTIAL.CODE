import type { Feature } from "@/server/quota/store";

/**
 * 問事關鍵字表：問題裡出現這些字，就推薦對應功能。
 * 比對只在瀏覽器裡做，問題文字不送出、不記錄。
 */
export interface AskRule {
  words: string[];
  topic: string;
  suggest: { feature: Feature; why: string }[];
}

export const ASK_RULES: AskRule[] = [
  {
    topic: "工作",
    words: ["工作", "換工", "轉工", "老闆", "升職", "加薪", "面試", "辭職", "打工", "事業", "公司", "生意"],
    suggest: [
      { feature: "qian", why: "求一支籤，看這件事的走向" },
      { feature: "bazi", why: "排八字，看自己適合怎樣的工作節奏" },
    ],
  },
  {
    topic: "錢",
    words: ["錢", "財", "收入", "投資", "股票", "債", "借錢", "存款", "買屋", "買車", "貸款"],
    suggest: [
      { feature: "qian", why: "求一支籤，問這筆錢的事" },
      { feature: "jieku", why: "向財神爺借庫，順便許個存錢的小承諾" },
    ],
  },
  {
    topic: "感情",
    words: ["感情", "他", "她", "男朋友", "女朋友", "老公", "老婆", "結婚", "分手", "復合", "桃花", "對象", "喜歡", "婚"],
    suggest: [
      { feature: "qian", why: "求一支籤，看這段緣分" },
      { feature: "jiaobei", why: "心裡已有答案，擲茭問一下可不可以" },
    ],
  },
  {
    topic: "讀書考試",
    words: ["考試", "讀書", "孩子", "小孩", "成績", "大學", "入學", "SPM", "UEC", "統考", "功課"],
    suggest: [
      { feature: "qian", why: "求一支籤，問讀書的事" },
      { feature: "qiuzi", why: "向拿督公求一個字，給孩子打打氣" },
    ],
  },
  {
    topic: "家宅出行",
    words: ["搬家", "搬屋", "裝修", "出國", "旅行", "出門", "家裡", "屋子"],
    suggest: [
      { feature: "jiaobei", why: "擲茭問一下這個安排好不好" },
      { feature: "qian", why: "求一支籤，看整體的走向" },
    ],
  },
  {
    topic: "流年大運",
    words: ["流年", "大運", "今年", "明年", "哪一年", "幾歲", "犯太歲", "太歲", "要小心", "注意"],
    suggest: [{ feature: "liunian", why: "看流年大運，找出要小心的年份和月份" }],
  },
  {
    topic: "性格命盤",
    words: ["命", "八字", "性格", "運氣", "運勢", "紫微", "命盤"],
    suggest: [
      { feature: "bazi", why: "排八字，看性格的底色" },
      { feature: "ziwei", why: "排紫微命盤，看各方面的走勢" },
    ],
  },
  {
    topic: "可不可以",
    words: ["可不可以", "要不要", "該不該", "好不好", "能不能"],
    suggest: [{ feature: "jiaobei", why: "是或不是的問題，最適合擲茭" }],
  },
];

export const ASK_EXAMPLES = ["今年適合換工作嗎？", "這個月財運怎樣？", "我和他還有沒有機會？", "孩子明年考試順不順？"];

export function matchAsk(question: string): { feature: Feature; why: string }[] {
  const q = question.trim();
  if (!q) return [];
  const out: { feature: Feature; why: string }[] = [];
  for (const rule of ASK_RULES) {
    if (rule.words.some((w) => q.includes(w))) {
      for (const s of rule.suggest) if (!out.some((o) => o.feature === s.feature)) out.push(s);
    }
  }
  return out;
}
