# Uranus in the Third House — release audit

Date: 2027-01-01 (Tokyo)

## Pre-publication checks

- Opened the live sitemap before drafting; no dedicated Uranus-in-third-house URL was present.
- Directly opened the target URL before release; it showed the site's Page Not Found page.
- Read the Uranus in the first house guide, Uranus sign guide, third-house overview, and Mars/Mercury third-house guides. The new worksheet focuses on separating a novel idea from an observable, reversible change in routine.

## Release evidence

- URL: https://horoscopetools.com/guides/uranus-in-third-house/
- PR #5 merged by squash at `2fe2885147cf563c1590c8fa1014c60c6b5bb58e`.
- GitHub Actions run 53059986451 completed successfully (2027-01-01 00:08:48–00:09:15 UTC).
- Chrome rendered the production article and original SVG. Exact numeric HTTP status was not captured.
- The live sitemap includes the canonical URL with `<lastmod>2027-01-01</lastmod>`.
- Two contextual body links were verified:
  - `/guides/3rd-house-astrology/`: “For a Uranus-specific exercise, the Uranus in the third house worksheet records a baseline, a small reversible test and its observable result.”
  - `/guides/uranus-sign/`: “For a house-specific check, use the Uranus in the third house worksheet to separate a new idea from an observable change in an everyday routine.”
- Exact first-online timestamp was not captured; deployment completion is the available release evidence.

## Four-row audit

| Item | Result | Evidence / limit |
|---|---|---|
| Opens | Production page rendered in Chrome after successful Actions deployment. | Live browser rendering observed; exact HTTP response code was not captured. |
| Core Web Vitals | LCP, CLS, and INP values were not obtained. | No valid PageSpeed report was available in this session; no numeric values are asserted. |
| Accessibility | One H1, column-scoped table headers, a labeled keyboard-focusable scroll region, and descriptive image alt text are present. Manual contrast calculations: body ink/paper 12.48:1; paragraph text/paper 7.44:1; link/paper 7.20:1; muted text/paper 5.38:1; answer text/wash 11.38:1; white text/deep panel 9.64:1. Decorative orange SVG arrow/wash is 3.57:1 and is not text. | Ratios calculated from source CSS colors using relative luminance; no automated contrast tool result. Real-phone cellular viewport was not tested. |
| SEO basics | Title, description, canonical URL, H1, live sitemap entry, and two contextual body links verified. | Sitemap entry has lastmod 2027-01-01. Exact HTTP code and first-online timestamp were not captured. |

## Content and change record

The new guide opens with a direct answer, states that the site's chart uses Equal House only, and contains no invented chart placements. Its blank worksheet has seven fields—Starting routine, New signal, Reversible test, Audience and context, Observable result, Keep/revise/undo, and Chart confidence—with field-by-field fill rules and error consequences. An original SVG accompanies it.

The two existing guides were saved before modification. Each received one contextual body paragraph containing one link to the new page; their prior body paragraphs were otherwise left unchanged. The exact inserted paragraphs are quoted above.

Real-phone cellular validation remains unverified.
