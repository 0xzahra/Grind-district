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

## Mobile controls — joystick relocation and camera steering

Eight more completed targeted scenario groups (two initial layout runs, two extended camera-steering runs, two corrected-layout runs and two final corrected-layout/lesson-return runs) bring the cumulative count to 158. Intermediate failed assertions and interrupted runs are excluded. Tested 320×568 and 390×844 disposable guests on successful WebGL city startup, using actual CDP touch gestures and existing read-only position observation. The initial joystick remains lower-right. Dragging its existing handle left mirrors the mini-button arc; tap reset restores the original coordinates. Five shortcut centres remain hittable and 44px circular targets remain separated. Actual forward moves changed position; release stopped movement. A single touch drag over exposed scenery on the left did not trigger tap-to-walk and redirected the next forward joystick move by 0.8164 / 0.9932 radians respectively.

**Reproduced defect:** moving the joystick toward the top-right on the original 320px layout placed Gallery and Camera underneath the initial Campus shortcut, making their centres untappable. The implementation chose an overlapping arc even when no clear upper placement existed. The candidate tries a clear lower arc and below-joystick compact row as alternatives and does not select an overlapping placement as its final fallback. At 320px the row sits below the joystick, at 390px beside it; both preserve the first-lesson action and original 44px controls. Actual camera panel opened and closed, first-lesson action opened the real lesson and Exit returned to the same custom joystick position. Reset and subsequent camera/joystick movement passed. No character motion, steering physics, learning state, economy, or production change. Earlier bounding-box-only test was corrected to compare circular targets.

TypeScript, core-quality and Vite sparse production-flag build passed. Regression: `tests/quality-joystick-layout.browser.mjs`. Actual screenshots inspected at both widths. Browser viewports are not physical phone benchmarks; no human one-handed ergonomic rating claimed. Short landscape and physical Android remain separate checks.
