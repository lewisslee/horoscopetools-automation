
# 2027-01-02 — Mars in the Ninth House release audit

Production URL: https://horoscopetools.com/guides/mars-in-ninth-house/

Evidence:
- PR #7 merged as commit 33e975e2facc5ba536d48d7db7c06e34e0c8d940.
- GitHub Actions run 53221347001, run number 243, completed successfully including build, artifact checks, Cloudflare Pages deploy, and post-deploy smoke test.
- Chrome rendered the page body and the original SVG at the canonical production URL.
- Live sitemap: https://horoscopetools.com/sitemap.xml; the canonical URL is present. Its lastmod is 2027-01-02.
- Contextual in-body inbound links rendered on https://horoscopetools.com/guides/mars-sign/ and https://horoscopetools.com/guides/astrology-houses/.

| Item | Result | Evidence |
|---|---|---|
| Open / production response | The canonical URL rendered the complete article in Chrome. Numeric HTTP status was not exposed by the browser capture. | Chrome rendered page at the production URL; Actions run 53221347001 post-deploy smoke test succeeded. |
| Core Web Vitals / performance | PageSpeed Insights mobile Lighthouse: performance 100; FCP 0.8 s; LCP 0.8 s; TBT 0 ms; CLS 0. CrUX field data: no data. INP was not supplied by the lab report. These are lab results, not real-user measurements. | PageSpeed Insights report: https://pagespeed.web.dev/analysis/https-horoscopetools-com-guides-mars-in-ninth-house/t0xte1x1htx0hdouk94qn9?form_factor=mobile, created 2027-01-02 09:15 JST. |
| Accessibility | Lighthouse accessibility score 100. Source color-pair checks: body 11.86:1, links 7.77:1, table headings 10.21:1, figure caption 7.01:1, SVG labels 6.15:1. A physical phone on cellular data was not tested; the PSI mobile run is an emulated Moto G / throttled 4G lab run. | PSI Lighthouse report and contrast ratios calculated from the page's declared foreground/background colors. |
| SEO basics | Lighthouse SEO score 100; page has a title, meta description, canonical URL and one H1. Canonical URL is in the live sitemap and two contextual body links were verified. Structured data was not separately validated. | PSI report, rendered production HTML, live sitemap, /guides/mars-sign/, /guides/astrology-houses/. |

The sitemap confirms the publication date but does not provide the exact first-online time. This audit does not claim a real-phone viewport check.
