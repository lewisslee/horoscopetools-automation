# -*- coding: utf-8 -*-
"""Generate sitemap.xml with source-derived lastmod dates."""
import itertools
import os
import re
import subprocess
from datetime import date

ROOT = os.environ.get("SITE_ROOT", "/workspace/site-audit")
SITE = "https://horoscopetools.com"
BUILD_DATE = os.environ.get("SITE_BUILD_DATE", date.today().isoformat())
SIGNS = ["aries","taurus","gemini","cancer","leo","virgo","libra","scorpio","sagittarius","capricorn","aquarius","pisces"]

PAGES = [("/report/", "0.7", "monthly"), ("/", "1.0", "daily"), ("/zodiac-signs/", "0.9", "weekly"), ("/chiron-calculator/", "0.7", "monthly"), ("/lilith-sign-calculator/", "0.7", "monthly"), ("/rising-sign-calculator/", "0.8", "monthly"), ("/moon-and-rising-sign-calculator/", "0.8", "monthly"), ("/vedic-astrology-calculator/", "0.8", "monthly"), ("/contact/", "0.4", "yearly"), ("/composite-natal-chart/", "0.7", "monthly")]
for path in ("/about/", "/privacy/", "/terms/", "/disclaimer/", "/refund-policy/"):
    PAGES.append((path, "0.4", "yearly"))
for sign in SIGNS:
    PAGES.append((f"/zodiac-signs/{sign}/", "0.8", "weekly"))
for sign in SIGNS:
    PAGES.append((f"/horoscope/{sign}/daily/", "0.7", "daily"))
PAGES.append(("/compatibility/", "0.8", "weekly"))
for sign in SIGNS:
    PAGES.append((f"/compatibility/{sign}/", "0.7", "monthly"))
for first, second in itertools.combinations(SIGNS, 2):
    PAGES.append((f"/compatibility/{first}-{second}/", "0.6", "monthly"))
PAGES.append(("/natal-chart", "0.9", "monthly"))
PAGES.append(("/guides/chiron-in-sagittarius/", "0.7", "monthly"))
PAGES.append(("/horoscope/2027/", "0.8", "yearly"))
PAGES.append(("/numerology/personal-year-2027/", "0.8", "yearly"))

for collection in ("guides", "stellium", "composite-chart", "saturn-return-meaning", "lilith-placement", "north-node-sign", "chiron-placement", "north-node", "north-node-calculator"):
    collection_root = os.path.join(ROOT, collection)
    if not os.path.isdir(collection_root):
        continue
    for dirpath, _dirnames, filenames in os.walk(collection_root):
        if "index.html" not in filenames:
            continue
        rel = os.path.relpath(dirpath, ROOT).replace(os.sep, "/")
        PAGES.append((f"/{rel}/", "0.7", "monthly"))

seen = set()
PAGES = [page for page in PAGES if not (page[0] in seen or seen.add(page[0]))]


def read_commit_dates():
    """Map tracked paths to their most recent real commit date (ISO YYYY-MM-DD)."""
    repo = os.environ.get("GITHUB_WORKSPACE") or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    try:
        raw = subprocess.run(
            ["git", "log", "--format=%cs", "--name-only"], cwd=repo,
            check=True, capture_output=True, text=True
        ).stdout
    except (OSError, subprocess.CalledProcessError) as exc:
        raise RuntimeError(f"Could not read Git history for sitemap lastmod: {exc}") from exc
    dates = {}
    current = None
    for line in raw.splitlines():
        line = line.strip()
        if re.fullmatch(r"\d{4}-\d{2}-\d{2}", line):
            current = line
        elif line and current:
            dates.setdefault(line.replace(os.sep, "/"), current)
    if not dates:
        raise RuntimeError("Git history did not return source modification dates.")
    return dates


COMMIT_DATES = read_commit_dates()


def latest_source_date(paths, loc):
    found = []
    for path in paths:
        if path in COMMIT_DATES:
            found.append(COMMIT_DATES[path])
            continue
        prefix = path.rstrip("/") + "/"
        found.extend(modified for name, modified in COMMIT_DATES.items() if name.startswith(prefix))
    if not found:
        raise RuntimeError(f"No tracked source date for sitemap URL {loc}: {paths}")
    return max(found)


def source_paths(loc):
    """Return tracked source inputs for a static/generated route; dynamic pages use BUILD_DATE."""
    if loc.startswith("/horoscope/") or loc == "/numerology/personal-year-2027/" or loc.startswith("/compatibility/"):
        return None
    if loc == "/guides/":
        return ["gen/build_guides.mjs", "site/guides"]
    if loc == "/zodiac-signs/":
        return ["gen/build.py", "gen/build_hub.py", "gen/signs_data.py"] + [f"gen/content/{s}.json" for s in SIGNS]
    match = re.fullmatch(r"/zodiac-signs/([a-z-]+)/", loc)
    if match and match.group(1) in SIGNS:
        sign = match.group(1)
        return ["gen/build.py", "gen/signs_data.py", f"gen/content/{sign}.json"]
    if re.fullmatch(r"/stellium/house-\d+/", loc):
        return ["gen/build_stellium_signs.py"]
    if loc == "/":
        static = "site/index.html"
    elif loc == "/natal-chart":
        static = "site/natal-chart.html"
    elif loc.endswith("/"):
        static = "site/" + loc.lstrip("/") + "index.html"
    else:
        static = "site/" + loc.lstrip("/")
    if static in COMMIT_DATES:
        return [static]
    if loc.startswith("/stellium/"):
        return ["gen/build_stellium_signs.py"]
    raise RuntimeError(f"No source mapping for sitemap URL {loc} (checked {static}).")


xml = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
for loc, priority, frequency in PAGES:
    sources = source_paths(loc)
    lastmod = BUILD_DATE if sources is None else latest_source_date(sources, loc)
    if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", lastmod):
        raise RuntimeError(f"Invalid lastmod {lastmod!r} for {loc}")
    xml.extend(["  <url>", f"    <loc>{SITE}{loc}</loc>", f"    <lastmod>{lastmod}</lastmod>", f"    <changefreq>{frequency}</changefreq>", f"    <priority>{priority}</priority>", "  </url>"])
xml.extend(["</urlset>", ""])
out = os.path.join(ROOT, "sitemap.xml")
with open(out, "w", encoding="utf-8") as handle:
    handle.write("\n".join(xml))
print(f"✅ sitemap 已生成：{len(PAGES)} 个 URL -> {out}")
print("✅ 每个 URL 均写入对应页面的最后源文件更新时间或动态生成日期")
