# 巫·天機序

天機有跡，萬象有序。為馬來西亞華人而做的中文民俗命理網站，內容僅供娛樂與參考。

## 技術

Next.js 16（App Router、Cache Components）、TypeScript、Tailwind CSS 4、Motion、Supabase（Postgres，全部表開 RLS）。
八字用 [lunar-typescript](https://github.com/6tail/lunar-typescript)（MIT）。

## 本機開發

```bash
npm install
cp .env.example .env.local      # 填入資料庫連線與密鑰
psql "$DATABASE_URL" -f supabase/migrations/20261213000000_init.sql
npm run dev
```

本機沒有 Supabase 時，可用任何 Postgres 16，先執行 `tests/integration/auth-stub.sql` 建立模擬的 `auth` schema。

## 測試

```bash
npm test          # 單元測試＋整合測試（整合測試需要 TEST_DATABASE_URL 指向一個可清空的 Postgres）
npm run build
```

測試涵蓋：節氣交界、子時換日、閏月、1982 年前出生（西馬 UTC+7:30）、清 cookie、並發扣次、跨月重置、求籤重抽只扣一次。

## 字型子集化

```bash
python3 -m pip install fonttools brotli
npm run fonts     # 按網站實際用字重新產生 public/fonts/*.woff2
```

新增文案或籤詩後要重跑一次。

## 重要規則

- 時間一律按出生地的 IANA 時區歷史換算；網站的換日、換月按 `Asia/Kuala_Lumpur`。
- 扣次只在伺服器透過 `consume_quota` 原子完成，看到結果才扣，同一結果重開不扣。
- 茭杯與籤號由伺服器用 `crypto.randomInt` 決定。
- 出生日期時間、問事文字不存進資料庫、不進網址、不進分享圖。
- 密鑰只放伺服器端環境變數。
