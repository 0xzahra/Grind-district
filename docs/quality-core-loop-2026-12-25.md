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

## Touch landscape and orientation round-trip

Seven additional completed targeted scenario groups bring the cumulative number to **165** (158 prior, one complete original 568×320 journey, two corrected landscape journeys, two extended corrected landscape camera/rotation journeys, and two portrait movement regressions). The initial 844×390 assertion failure and premature resize assertion are excluded.

The original 568×320 layout allowed the first-lesson card to partially cover the relocated joystick near the middle (card bottom 148px, joystick top 126px). At 844×390 the original CSS hid the mobile dock and drag handle entirely. The isolated candidate keeps the touch HUD on short landscape screens even above 820px, moves only the short-landscape first-step card upward (to y=68, bottom 114), and adds a mirrored compact row on the right if a left-positioned joystick cannot fit a tall arc. Original portrait and fine-pointer desktop rules remain in place.

At 568×320 and 844×390 the real guest city remained WebGL2; default, dragged-left, raised-right, and reset layouts retained five separated 44px shortcut targets, accessible joystick/handle, dock and first-lesson card without overlap. Opened the actual camera panel and tapped Face the camera, entered the first lesson and exited to the same saved joystick placement. After reset, switched the browser viewport to portrait and back, allowing responsive layout to settle; controls remained reachable and no horizontal overflow or page errors occurred. Separate fresh 320×568 and 390×844 runs replayed joystick drag/reset, first lesson exit, movement and camera direction with no page errors. Screenshots at both landscape sizes visually inspected. This is not physical-device rotation or ergonomic validation.

TypeScript, core-quality suite and Vite sparse production-flag build passed. Regression: `tests/quality-landscape.browser.mjs` and existing `tests/quality-joystick-layout.browser.mjs`. No camera assistance feature added, no main/backup/production promotion. Actual low-end Android, real one-hand playtesting, authenticated progress/push and remaining media verification still open.

## Simultaneous mobile movement and camera control

Two more completed real WebGL guest browser journeys (320×568 and 390×844) bring the cumulative count to **167** targeted scenario groups. On the isolated candidate, held the right joystick forward, added a separate left-scene touch, dragged it without releasing movement, and observed heading changes of 0.7742 and 0.9668 radians against the initial travel direction. Explicit pointer capture logs confirmed separate joystick and canvas pointers. Released only the camera pointer; the avatar continued moving with the joystick held. After releasing the joystick, position remained exactly stationary across repeated samples. No page errors or horizontal overflow.

The first attempt used the wrong CDP touch-end identifier (released the joystick instead of the camera); that harness failure is excluded from the count. Regression: `tests/quality-dual-touch.browser.mjs`. TypeScript, core-quality and sparse production-flag Vite build passed. No gameplay code change or live promotion required. Browser-generated multi-touch is not physical-device or human ergonomic verification; simultaneous touch on real Android remains to be checked.

## Doorway action after repositioning the joystick

Fresh WebGL guests entered the actual starter home through the city menu and free-walk option. A left-positioned joystick was used to back up toward the genuine exit until the existing Go outside action appeared. Two defects reproduced: a backward joystick pulse ending over the move handle generated a click on that handle despite pointer-down occurring on the nub, clearing the saved custom position. After preserving that position, the 320px action panel triggered an attempted move above it but the minimum vertical clamp let the panel cover the drag handle.

The isolated candidate arms a reset only from an actual handle pointer-down (or keyboard activation), declines the accidental synthesized reset, and checks both above and below action panels with the handle's complete height. It prefers the saved horizontal position and uses an alternate horizontal slot only if necessary; the saved preference is not rewritten. No avatar motion logic, door trigger, progression, economy or learning changes.

Final 320×568 and 390×844 button-centre checks verified that the joystick, drag handle, five shortcut targets and the existing Go outside button were reachable simultaneously. Saved custom position stayed unchanged through the actual backward joystick gestures. The action was tapped and the avatar returned to the street at x=29.85, z=32 in both runs. Screenshots visually inspected; zero page errors/overflow. Initial walk-through crossed the automatic exit and is excluded, as are the earlier attempts with a lost saved position or blocked handle. Regression: `tests/quality-proximity.browser.mjs`. TypeScript, core-quality and sparse production-flag Vite build passed.

The unchanged joystick layout test additionally passed at both portrait widths, including intentional handle tap reset, first-lesson return, camera steering and stop without drift. The unchanged short-landscape test passed at 568×320 and 844×390, including camera options, first-lesson return, intentional reset and rotation round-trip. No page errors. Six completed targeted scenario groups (two doorway, two portrait regression, two landscape regression) bring the cumulative count to **173**. No physical-device test, human ergonomic rating or production promotion.
