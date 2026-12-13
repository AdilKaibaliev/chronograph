# Startup performance review — 13 December 2026

Baseline: production commit 8e91c91e38992bd6ced25c7be1d6510160638194.

## Changes

- Load ancient boundary records, 609/610 continuity shapes and legacy empire geometry by dated use. Preserve original coordinates and inclusive/exclusive date conventions.
- Intern repeated prose in the compressed transfer format; restore all three languages before runtime initialization. Do not share mutable catalogue objects.
- Fetch the selected map and metadata concurrently, retaining the four-request limit, retries and successful partial downloads.
- Load regional language detection asynchronously. Explicit or saved language choices do not wait for it; otherwise allow a bounded two-second lookup concurrently with map loading.

## Measurements

| Packaged resource bytes | Before | After |
| --- | ---: | ---: |
| Compressed startup metadata | 6,261,363 | 3,594,086 |
| Startup assets including runtime JS and loader | 7,603,421 | 4,944,413 |
| Decoded metadata JSON | 36,438,151 | 21,570,628 |
| Largest selected-year package including bootstrap map | 11,362,691 | 9,124,543 |

These are build artifact sizes, not a promise of a specific download time. Browser/CDN compression and network caching affect actual transfer. A production observation and localhost observation are not a controlled timing comparison.

## Validation

- `node scripts/seo/build.cjs`: exact full catalogue/coordinate round trip, 32 pages, no asset over 1 MB.
- `node scripts/seo/test.cjs`: 1,538 internal links, metadata, immutable assets, script ordering and hashes.
- `node scripts/seo/loading-test.cjs`: 1,417 annual world maps, 518 ancient/continuity dates, active legacy empire shapes, cold caches, gzip/older-browser fallback, full language restoration, failure/retry and latest-year selection.
- Regional lookup checks: successful Kyrgyz default, unavailable service, explicit Russian language, saved Kyrgyz preference; no lingering timers.
- Packaged-site browser checks: direct 500 BCE link, 609 → 610 transition, 2026 map, Russian/Kyrgyz/English switching, future events. No browser console errors in these flows.

No historical content or coordinate precision was reduced for this optimization. The existing Vercel release gate remains enabled.
