#!/usr/bin/env bash
python3 gen/build_stellium_signs.py
# ─────────────────────────────────────────────────────────────
# horoscopetools.com 每日重建
#
#   src/  →  build/  →  (Cloudflare Pages)
#
# 每天做的事：
#   1. 把 site/ 拷进 build/（页面源文件不会被重生成）
#   2. 重算 12 个 horoscope daily 页（真实星历）
#   3. 重算 79 个 compatibility 页（真实星历 + 透明计分）
#   4. 重建 sitemap
#   5. 校验；失败即中止，不部署
#   6. Wrangler 推送（未配置凭据时自动跳过）
#
# 路径全部相对脚本自身目录，可任意位置运行。
# ─────────────────────────────────────────────────────────────
set -euo pipefail

if [ "${1:-}" = "--no-deploy" ]; then
  export SKIP_DEPLOY=1
fi

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$HERE"

SRC="$HERE/site"
BUILD="$HERE/build"
DAY="$(TZ=Asia/Tokyo date +%Y-%m-%d)"
STAMP="${DAY}T06:00:00Z"
export SITE_ROOT="$BUILD"
export SITE_BUILD_DATE="$DAY"

echo "════════════════════════════════════════════"
echo "  每日重建  $DAY"
echo "════════════════════════════════════════════"

# ── 1. 准备构建目录 ──────────────────────────────
echo "▸ 准备 build/"
rm -rf "$BUILD"
mkdir -p "$BUILD"
cp -r "$SRC/." "$BUILD/"
# build_hub.py / build.py 从已生成的星座页取 CSS
mkdir -p "$BUILD/zodiac-signs"

# ── 2. 12 星座页 + 聚合页 ─────────────────────────
echo "▸ 13 星座内容页"
( cd gen && python3 build.py )
( cd gen && python3 build_hub.py )

# ── 3. 12 个 daily 页（真实星历）─────────────────
echo "▸ 12 个 daily 页"
( cd eph && BUILD_DATE="$STAMP" node build_daily.mjs )

# ── 4. 79 个 compatibility 页 ─────────────────────
echo "▸ 79 个 compatibility 页"
( cd eph && BUILD_DATE="$STAMP" node build_compat.mjs )

# ── 4b. guides 目录页 ─────────────────────────────
echo "▸ guides 目录页"
( cd gen && node build_guides.mjs )

# ── 5. sitemap ────────────────────────────────────
echo "▸ sitemap"
( cd gen && python3 build_sitemap.py )

# ── 6. 校验（失败即中止，绝不部署坏版本）───────────
echo "▸ 校验"
FAIL=0
( cd eph && node vd.mjs | tail -2 ) || FAIL=1
( cd eph && node vc.mjs | tail -2 ) || FAIL=1
GUIDES_DIRS=$(find "$BUILD/guides" -mindepth 2 -maxdepth 2 -name index.html | wc -l)
GUIDES_LINKS=$(grep -o 'href="/guides/[^" ]*/"' "$BUILD/guides/index.html" | wc -l)
if [ ! -f "$BUILD/guides/index.html" ] || [ "$GUIDES_LINKS" -ne "$GUIDES_DIRS" ]; then
  echo "❌ guides 目录数量不匹配，终止部署。"
  exit 1
fi
URLS=$(grep -c '<loc>' "$BUILD/sitemap.xml")
LASTMOD=$(grep -c '<lastmod>' "$BUILD/sitemap.xml")
if [ "$LASTMOD" -ne "$URLS" ]; then
  echo "❌ sitemap lastmod 数量 $LASTMOD 与 URL 数 $URLS 不一致，终止部署。"
  exit 1
fi
for path in /horoscope/2027/ /numerology/personal-year-2027/; do
  file="$BUILD${path}index.html"
  if [ ! -f "$file" ]; then
    echo "❌ 缺少页面产物：$file"; exit 1
  fi
  if ! grep -Fq "<loc>https://horoscopetools.com$path</loc>" "$BUILD/sitemap.xml"; then
    echo "❌ sitemap 缺少 $path"; exit 1
  fi
  if ! grep -A1 -F "<loc>https://horoscopetools.com$path</loc>" "$BUILD/sitemap.xml" | grep -Fq "<lastmod>$DAY</lastmod>"; then
    echo "❌ $path 的 sitemap lastmod 不是构建日 $DAY"; exit 1
  fi
done

DAILY=$(find "$BUILD/horoscope" -path "*/daily/index.html" | wc -l)
COMPAT=$(find "$BUILD/compatibility" -name index.html | wc -l)
SIGNS=$(find "$BUILD/zodiac-signs" -name index.html | wc -l)
echo "   daily: $DAILY · compatibility: $COMPAT · zodiac-signs: $SIGNS"
echo "   sitemap URL 数: $URLS"
if [ "$DAILY" -ne 12 ] || [ "$COMPAT" -ne 79 ] || [ "$SIGNS" -ne 13 ] || [ "$URLS" -lt 107 ]; then
  echo "❌ 产物数量不正确，终止部署。"
  exit 1
fi
if [ -e "$BUILD/_DONOT_UPLOAD" ] || [ -e "$BUILD/index.html.bak" ]; then
  echo "❌ build/ 含禁止上传文件，终止部署。"
  exit 1
fi
if [ "$FAIL" -ne 0 ]; then
  echo ""
  echo "❌ 校验未通过，终止部署。线上保持旧版本。"
  exit 1
fi

# ── 7. 部署 ───────────────────────────────────────
if [ -n "${SKIP_DEPLOY:-}" ]; then
  echo ""; echo "✅ 构建完成（未部署）· build/ 目录就绪"
  exit 0
fi

if [ -z "${CLOUDFLARE_API_TOKEN:-}" ] || [ -z "${CF_ACCOUNT_ID:-}" ]; then
  echo ""
  echo "⚠ 未配置 CLOUDFLARE_API_TOKEN / CF_ACCOUNT_ID —— 跳过部署"
  echo "   build/ 已就绪，可手动上传或稍后配置凭据"
  exit 0
fi

echo ""
echo "▸ 部署到 Cloudflare Pages"
CLOUDFLARE_ACCOUNT_ID="$CF_ACCOUNT_ID" \
npx --yes wrangler@3 pages deploy build \
  --project-name="${CF_PROJECT:-horoscopetools-com}" \
  --branch=main --commit-dirty=true

echo ""
echo "✅ 完成 · 今日 Sun/Moon 见上方脚本输出"
