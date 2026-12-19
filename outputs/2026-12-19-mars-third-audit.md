# Mars in the Third House — 2026-12-19

| Check | Pre-publication result | Evidence |
| --- | --- | --- |
| Availability | Local page generated; public HTTP pending deployment | `site/guides/mars-in-third-house/index.html` |
| Core Web Vitals | LCP, CLS and INP unavailable before publication; public measurement pending | No public URL measurement or field data retrieved |
| Accessibility | One H1, image alt, six scoped column headers, focusable scrolling region and viewport in source. Body contrast 13.27:1, link contrast 7.08:1 on the specified background. Rendered and real-phone checks unavailable | HTML/CSS source; WCAG relative luminance calculation |
| SEO | Title, description, canonical and one sitemap entry checked in source | Page HTML and sitemap; sitemap builder discovers guide directories |

The worksheet separates the topic, actual response, intention, feedback, clarification and chart context. It states Equal House is the only supported setting. No planetary coordinates are invented.

Contextual links were added to the Mars sign and third-house guides. Original files are retained in `ops/backups/20261219-mars-third/`; removing each inserted paragraph reproduced the original file exactly.

## Post-deployment verification

[Actions 50415657545](https://github.com/lewisslee/horoscopetools-automation/actions/runs/50415657545) succeeded. Run created 2026-12-19 00:07:42 UTC, updated 00:08:18 UTC. Exact first-online time unavailable; these are workflow timestamps.

Live page returned HTTP 200 with title, worksheet and Equal House text. Sitemap contains exactly one target entry. Both contextual body links from Mars sign and third-house guides returned HTTP 200 and were present in main. Original SVG returned HTTP 200.

PageSpeed mobile API returned HTTP 429; LCP, CLS and INP not obtained. Contrast ratios above are calculated from CSS colors, not rendered testing. Real-phone traffic verification was not performed. Chrome access to GSC failed twice with Windows access denied; index, clicks and ranking comparison could not be retrieved.