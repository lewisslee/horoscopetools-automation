# 2026-12-24 — Queue research and GSC

## Publication
All ten owner-approved entries in 2026-12-09-planet-house-queue.md have already been verified live. No new owner-designated US monthly volumes were supplied. No article or deployment was initiated today. The Dec 23 monetization deployment is separate from the article count.

## Live research
Fetched the live sitemap: 253 URLs. All 98 guide pages returned successfully. Queried Google US/English public autocomplete for planet/house phrases and checked exact normalized phrase matches in guide text and dedicated slugs across the sitemap. Unmatched suggestions include sun in second house, sun in fourth house, moon in twelfth house, saturn in third house, pluto in fourth house, neptune in fifth house, uranus in seventh house, and venus in eleventh house. These are leads, not approved keywords or verified volumes. A lack of exact match does not establish absence of overlapping intent. Full query responses and matches are in horoscope-research-20261224.json. Source: https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us

## Search Console
The domain property's indexing report was last updated 2026-12-18: 156 indexed, 167 not indexed (41 alternate canonical, 38 redirects, 88 discovered not indexed). The indexed count equals the 156 baseline. The report date is after Dec 9, but the sitewide count cannot attribute changes to the seven articles.

For 2026-12-15–21, the property showed 0 clicks, 20 impressions, average position 49.4. Filtering to the seven Mars/Mercury URLs showed 0 clicks and 0 impressions; the displayed position 0 is not meaningful without impressions. The interface reported its last update 3 hours earlier. Direct URL inspections on Dec 24 confirmed Mercury third and Mars seventh discovered not indexed, Mercury first and tenth Google does not recognize the URL. Other individual results were not fully rechecked today; see Dec 23 for prior results. No indexing request was submitted.

## Verification of the Dec 24 brief (read-only)

Live checks at 2026-12-24:
- `https://horoscopetools.com/` returned HTTP 200. The page source did not contain `fo-verify`. P0 remains unresolved.
- `https://horoscopetools.com/sitemap.xml` returned HTTP 200 with 253 `<loc>` entries and zero `<lastmod>` entries. P1 requirement remains unresolved.
- Report path and the home, Guides, birth-chart tool and report pages returned HTTP 200. The requested route links are present, but the three specified CTA anchor strings are not exact: Guides uses “birth chart report launch list”; the birth-chart tool uses “full birth chart report”; the report back-link uses “Free birth chart calculator”. Home includes “full birth chart report — join the $19 early-reader list”.
- The report page has seven visible FAQ headings and no `FAQPage` JSON-LD block. P3 parity and schema-validation requirement remains unresolved.
- Search Console indexing report now shows last update 2026-12-21, 156 indexed and 174 not indexed: alternate canonical 38, redirects 32, discovered not indexed 98, crawled not indexed 6. This supersedes the brief's Dec 18/167-not-indexed snapshot. Seven-page URL inspection today: Mars first/seventh/tenth and Mercury first/seventh/third are “Discovered - currently not indexed”; Mercury tenth is “Google does not recognize this URL”. All seven remain not indexed.
- Performance report updated 3 hours before inspection, for 2026-12-16–22: property 0 clicks, 10 impressions, average position 36.2. Filtered to the seven Mars/Mercury URLs: 0 clicks, 0 impressions; displayed position 0 is not meaningful with no impressions.
- No content or deployment change was made during this verify-only run. Publication count today: zero new pages. The approved ten-page queue is complete.
