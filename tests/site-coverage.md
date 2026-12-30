# Site and Bus Diagnostics CI traceability

Baseline audited: upstream main `07253a17d9e6947810ed245fd01c9f66dee46eae` (2026-12-30).
The existing Bus Diagnostics validation job remains the release gate. This document
maps public behavior, not JavaScript statement/branch coverage. A new dependency
must have a corresponding functional test, not just a CI trigger.

## New browser contracts (run in browser-site-regression.py)

| ID | Files primarily exercised | User-visible contract | Before |
|---|---|---|---|
| SITE-L01 | index.html, main.js, en.js, field.js, navigation.js, portable.js, portfolio.js | zh/ja/en direct URL and live switch, localized menu/search/action labels and destinations; reload preserves chosen language | Partial: V14/V15 language selection only |
| SITE-N01 | navigation.js, navigation.css, index.html | Directory toggle/ARIA, Escape/focus restoration, keyboard open, outside click/focus close | Gap: only href counts |
| SITE-N02 | navigation.js, field.js, swe.js, swe.html, index.html, map.css | Existing menu and shortcut hashes resolve, note expands, search gains focus, SWE.1–6 route and legacy entry | Gap |
| SITE-M01 | navigation.css, index.html, field.css, map.css, portfolio.css | 320/390/768 CSS-pixel viewport × three languages: usable 44px menu controls/links, menu width, note link and nonclipped toolbox entries | Partial: single 390px toolbox layout in browser-v15-review.py |
| SITE-S01 | field.js, navigation.js, portfolio.js, main.js, en.js, swe.js | Slash focus, no result/empty reset in all three languages, note/PWM result actions, BP3 query and V14/V15 search actions | Gap |
| SITE-S02 | field.js, swe.js, field.css, map.css, navigation.js | BP result opens correct SWE evidence record; coverage lab opens from directory; C1 75% → 100% using boundary sample | Gap |
| SITE-F01 | main.js, field.js, swe.js, field.css, index.html | PWM ON/OFF/edge/reset and independent learning vs evidence follow-up; synthetic local record survives reload | Gap |
| SITE-F02 | panorama.js, panorama.css, ai-weeks.json, field.js | Published journal record count/titles match source in all languages; journal search locates the right section | Gap |
| SITE-V01 | navigation.js, field.js, portfolio.js, bus-diagnostics.html, workbench.js, workbench.css | Actual directory V14 selection preserves bench DOM; V15 opens in requested language (zh-CN is valid); actual back link restores V14, language and URL | Partial: toolbar click/back/shortcut href, not directory clicks in each language |
| SITE-O01 | portable.js, index.html, navigation.js/css, main.js, en.js, field.js/css, panorama.js, ai-weeks.json, swe.html, workbench*.js/css, v15-v14-core.js, START_LOCAL.cmd | Actual public ZIP integrity and required files, excludes synthetic private marker; file:// homepage and journal/search/V14 in 3 languages without HTTP; file:// V15 explicitly disables Worker input | Partial: V14/V15 offline diagnostic workflows present, not offline navigation/search/journal ×3 |

| SITE-O02 | offline.html, portable.js, editor.html, main.js, panorama.js, ai-weeks.json | Legacy offline snapshot loads; exports the actual journal; local editor language selection, invalid file rejection and fictional JSON round-trip | Gap |

All new cases create isolated browser contexts, use fictional data only, reject
external requests, and fail on uncaught JavaScript exceptions. Failures are printed
with IDs and a nonzero process exit. Existing tests are NOT replaced.

## Preserved diagnostic acceptance suites

| ID / executable | Primary files | Key regression scope |
|---|---|---|
| regression.cjs, p0-regression.cjs, integration.cjs | portfolio.js, report.js, tests/fixtures/** | CAN/LIN parsing, DBC/LDF, TRC/ASC/BLF, cycles, decoding, XLSX, integration |
| incident-regression.cjs, incident-integration.cjs, release-safety.cjs | incident.js, portfolio.js, report.js, tests/fixtures/** | ZIP, channel/revision binding, traceability, malicious/bad input, caps |
| independent-golden.py + independent-golden.cjs | portfolio.js, independent fixture files | Independent python-can/cantools/ldfparser/vblf reference |
| browser-validation.py, browser-release.py, browser-boundary.py, browser-offline.py | index.html, portfolio.js, incident.js, report.js, portable.js | Intake, waveform, workbook, persistence, 64 MiB/300k boundary, local-only and offline |
| v14-regression.cjs, v14-review-fixtures.py, v14-independent-review.cjs | signal-diagnostics.js, portfolio.js | Rule semantics, signal evidence, temporal gaps, LIN scheduling and reference comparisons |
| browser-v14-dev.py, browser-v14-review.py | portfolio.js, signal-diagnostics.js, incident.js, report.js, portable.js | Explicit DB/rules, no stale evidence, workbook, independent source traces, multilingual, file:// |
| generate-v15-core.cjs --check, v15-regression.cjs, v15-review-fixtures.py, v15-independent-review.cjs, v15-review-workbook.py | v15-v14-core.js, workbench-core.js, scripts/generate-v15-core.cjs, report.js | Immutable parser parity, multi-log, A/B alignment, segmentation, 70 MiB, provenance, workbook |
| browser-v15-dev.py, browser-v15-review.py | workbench.js, workbench-worker.js, workbench-core.js, workbench.css, bus-diagnostics.html, portable.js | Real Worker, multi-capture, cancellation, export, localized entry, offline loopback and no HTTP upload |

## CI trigger / explicit limitations

- All files on the original push branch allowlist now trigger validation (no path filter).
- Pull requests targeting main also trigger validation; manual dispatch stays enabled.
- All root JS files receive syntax checking. The existing Windows runner, dependency
  versions, time limit and every original acceptance step are kept.
- No-Internet means no external request by the tested workflows. V15 needs local HTTP
  due to Worker restrictions; direct file:// V15 is expressly tested as unsupported.
- Responsive checks use Chromium viewport sizes, not physical mobile Safari hardware.
- This matrix does not assert complete coverage of every feature, data format,
  third-party link, translations' semantic quality, or formal ASPICE compliance.
  START_LOCAL.cmd actual Windows launch, every toolbox module, exhaustive editor
  input validation, and Phase 2 future functionality are not fully
  qualified by these new site cases. They still trigger CI. Extend the matrix when
  requirements for those features change.
