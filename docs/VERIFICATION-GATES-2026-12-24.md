# Verification gates — 24 December 2026

This is a test candidate, not authorization to activate real payments, on-chain mainnet issuance or actual device alerts.

## Credentials
- Production: one existing, genuinely issued founder-owned legacy course certificate was looked up from its authorized record. Its verifier JSON, public page, PNG and metadata each returned HTTP 200. Invalid syntax returned 400, unknown serial returned 404. No new production credential or on-chain record was created; the certificate's on-chain claim is not confirmed.
- The isolated Studio database had no `certificates`, `cert_passes` or `cert_exam_papers` tables. Applied the three existing schema migrations only there; RLS enabled for each, anon/authenticated grants revoked and service role narrowly granted. No production data copied. Hosted Studio valid-format unknown serial now returns 404 rather than 503.
- New section credentials require all server-graded lesson passes, not just a client save. Added an in-memory test for missing passes, successful section issuance, idempotency and JSON verification. No synthetic record goes into a hosted database. Actual section issuance and mainnet mint still require an authentic signed-in learner and verified passes; no on-chain action was performed.
- Exam replay protection and failed-attempt limiting fail closed if their storage is unavailable. Both production and isolated Studio tables were confirmed present before this code change.

## Playground observation
`practice_start` and `practice_complete` now include an allowlisted lab ID and its canonical course. Standalone metrics count distinct anonymous browsers, deduplicate re-renders and button repeats, require a start before a completion, and report observed lesson-complete → practice-complete → later CV-view sequence separately from the existing first-visit funnel. A completion is a meaningful practice action (e.g. completing a replay candle, submitting a graded drill, performing simulated trade, or finishing a case); it is not an exam pass or credential. No typed answers, names, wallet data, prices, amounts, or score values are collected. Prior unobserved activity remains unknown rather than zero. Test analytics are isolated in the preview database; production figures must never be seeded. Production `/stats.html` will need fresh observations after approval.

## Notification routing
Recognize only same-origin, root-level `alert=balance`, `alert=party`, or valid DM username routes from existing service-worker notifications. The actual balance/party delivery patch remains on Studio only: generic privacy-safe payload, previous opt-in device, two-minute recipient/type cooldown, expired device pruning; synthetic transport tests do not send a real push. A consenting actual Android device must verify notification display, cold and warm app routing, and opt-out before enabling the new event triggers live.

## Dependencies
A fresh production-only npm audit of the prior locked release found 7 high and 6 moderate advisories. No force upgrade or downgrade is permitted. A non-forced compatible lock update upgrades the SDK/OG patch releases and Vite/semver build tooling; remaining upstream branches require separately scoped migration, cross-browser auth, Solana and image regression checks. Remeasured compatible candidate: production-only audit 1 high and 6 moderate (7 total, down from 13); full audit 4 high and 6 moderate, zero critical. Review full audit as well because some server imports reside in the dev dependency group. The application does not treat app-level bounds checks as equivalent to fixing an upstream CVE. Keep real checkout and mainnet issuance off.

## Still needs external evidence
- Actual low-end Android (cold open, 30s walk, interior scene, FPS on Auto, weak network, installation), Firefox Google/Privy auth timing and true notification delivery. Browser emulation and local mocks cannot substitute for these checks.
- Independent payment security review, actual section credential with consenting learner, chain confirmation, live conference load test, user retention outcomes, and additional art/content work. No real funds, mass notifications, fake metrics or fabricated certificates.
