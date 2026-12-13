#!/usr/bin/env bash
# 下載 Noto Serif TC / Noto Sans TC 原始字型，按網站實際用字子集化成 woff2。
# 需要：python3 -m pip install fonttools brotli
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p .font-cache public/fonts
fetch() { # family spec, weight, out
  local url
  url=$(curl -fsS "https://fonts.googleapis.com/css2?family=$1:wght@$2" -A "Wget/1.0" | grep -o 'https://[^)]*\.ttf' | head -1)
  [ -f ".font-cache/$3.ttf" ] || curl -fsS -o ".font-cache/$3.ttf" "$url"
}
fetch "Noto+Serif+TC" 900 serif-900
fetch "Noto+Serif+TC" 600 serif-600
fetch "Noto+Sans+TC" 400 sans-400
fetch "Noto+Sans+TC" 700 sans-700
npx tsx scripts/collect-chars.ts > .font-cache/chars.txt
for f in serif-900 serif-600 sans-400 sans-700; do
  python3 -m fontTools.subset ".font-cache/$f.ttf" \
    --text-file=.font-cache/chars.txt --unicodes="U+0020-007E,U+00B7,U+2014,U+2026" \
    --flavor=woff2 --layout-features='*' --no-hinting --desubroutinize \
    --output-file="public/fonts/$f.woff2"
done
ls -la public/fonts
