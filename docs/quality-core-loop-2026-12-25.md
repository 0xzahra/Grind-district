# Core-loop QA · 25 December 2026

**Scope:** isolated browser preview based on main `388c26a8bd6a9d273d4d0fb5413ad7f26f408c0d`. Fresh disposable guest state, real WebGL2 city, no network API, accounts, production tracking or real money. Production-flag sparse-media build, not full deployment.

| Journey | Viewport | First lesson ready (ms from navigation) | First reward (ms) | Private sample and next lesson (ms) |
| --- | --- | ---: | ---: | ---: |
| Baseline | 390×844 | 13758 | 22627 | 23893 |
| Baseline | 1280×800 | 8484 | 32234 | 34089 |
| Text preference candidate | 390×844 | 17361 | 25626 | 26808 |
| Text preference candidate | 1280×800 | 8598 | 32375 | 34449 |

All four completed actual city entry, visible first lesson shortcut, text option, deliberately incorrect first decision followed by correct retry, three graded decisions, first-pass CV, a rejected unsafe invitation, verified independent-contact answer, private practice sample validation and next lesson. Candidate additionally verifies the next lesson continues in the chosen text mode and explicit Watch lesson switches back. Zero page errors and horizontal overflow. Local software graphics and rapid scripted interaction are not human completion or physical device performance benchmarks.

Observed first pass: $10 play-money course bonus after the missed decision, $25 one-time stipend, +5 base reputation, +5 existing city course-event reward and +3 existing Inspired bonus. The direct starter path in earlier tests recorded +5 reputation with no city listeners; the route difference deserves a reward-policy review, but this candidate does not rebalance existing players' reputation, rank or money. The practice case introduced no further funds or reputation.

**Correction:** choosing text-only reading now persists in this browser session through the first-pass CV and next lesson; Watch lesson explicitly changes it. Existing low-data/translated routing still takes precedence. No account metadata or saved progress format changes.

**Evidence:** `tests/quality-fresh-city-loop.browser.mjs`; TypeScript, core-quality and Vite sparse build passed. Cumulative 148 targeted completed browser scenarios, not 148 full-game plays or real players. Remaining: physical lower-end Android, signed-in account/notifications, remaining owned mentor film pairs, actual retention and movement/camera assist hypothesis. No production promotion.

## Returning to Campus and changing study mode

Additional final browser journeys at 390×844 and 1280×800 completed the same fresh city challenge and then reopened the Money lesson through the Campus list and actual city shortcut (mobile Campus dock; desktop Learn menu). After reloading the page and re-entering as the same guest, the explicit text choice survived, the Internet lesson and single private practice record remained, and only one course-pass reputation record existed. Switching via Watch lesson and the film's real Exit lesson control returned to city; reopening Money stayed in film mode. Both final journeys had zero page errors or horizontal overflow. These are session/reload checks on a single tab, not persistence across a new browser session or real-user retention.

| Viewport | First lesson ready (ms) | First reward (ms) | Case saved (ms) | Return and mode switch completed (ms) |
| --- | ---: | ---: | ---: | ---: |
| 390×844 | 13931 | 22347 | 23128 | 38663 |
| 1280×800 | 11386 | 33478 | 34207 | 66668 |

Two final completed targeted scenario groups bring the cumulative count to 150; earlier interrupted harness attempts excluded. The candidate gameplay code remains unchanged from the previous text-continuity commit. The regression is recorded in `tests/quality-city-return.browser.mjs`; no production or backup promotion.
