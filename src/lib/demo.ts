/**
 * 預覽模式（DEMO_MODE=1 且沒有 DATABASE_URL 時才開）：
 * 給還沒接資料庫與 Turnstile 的部署（例如 Vercel 預覽）看版面與玩流程。
 * 結果照樣由伺服器亂數決定，但不扣次、不存檔；全站會掛「預覽版」提示。
 * 一旦設了 DATABASE_URL 就自動關閉，正式站不會跑到這裡。
 * 值在 next.config 建置時寫死，伺服器與瀏覽器讀到的一樣。
 */
export const DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "1";

/** 預覽模式每項功能顯示的剩餘次數（不會真的減少） */
export const DEMO_REMAINING = 2;
