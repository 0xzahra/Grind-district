# Branch consolidation review – 23 December 2026

Baseline: production main `43e9cdb72bb5ca77ffecfada0431137d6f476a2e`. Reviewed all 45 non-main remote refs using commit ancestry, history, and changed-path object comparison. Ahead/behind counts are relative to that baseline, not a claim that a cherry-picked or revised feature is missing. A branch tip with zero ahead commits is already in main history. No force pushes, branch deletion, or fake “ours” merges.

This is the first-pass inventory, not a claim that all 45 branches have been fully integrated. Large divergent previews require individual feature and test review. The current production experience, certificates, free play, 3D city and payment safety take priority.

| Branch | Behind / ahead | Disposition | Evidence / action |
|---|---:|---|---|
| `ccr-d3c2787a-2aydeu` | 349 / 0 | Already in main ancestry | Exact branch tip is reachable from main. |
| `chore/bitgo-readiness` | 11 / 3 | Selective port | General security/contribution docs and verified ws patch; no BitGo/WalletConnect integration or alternate EAS schema. |
| `cleanup` | 349 / 9 | Already incorporated | Cleanup commits 91ef818, 4ecdf54, 50bde06 plus current replacement assets; no old deletions. |
| `docs/city-help` | 219 / 1 | Already incorporated | ef0ac2d and 612b6c7; preserve latest help. |
| `docs/current-city-and-roadmap-dec18` | 216 / 3 | Superseded | December 18 images and roadmap older than the current Studio GDD. |
| `docs/desktop-layout-release` | 224 / 1 | Already incorporated | 640d071; later Studio layout supersedes. |
| `docs/desktop-profile-settings-release` | 231 / 1 | Already incorporated | c28b6cb and 56ee09f. |
| `docs/mcp-live-guide-and-catalog` | 226 / 1 | Already incorporated | 2f279e4, 5e66876 and bca0748. |
| `docs/realty-trading-visual-release` | 229 / 1 | Already incorporated | adcc844; newer city assets and GDD. |
| `docs/web3-learning-loop` | 221 / 1 | Already incorporated | 4e4c6af; preserve current docs. |
| `entry-screen` | 330 / 0 | Already in main ancestry | Exact branch tip is reachable from main. |
| `entry-screen-fixes` | 329 / 0 | Already in main ancestry | Exact branch tip is reachable from main. |
| `feat/anomapay-privacy-lab` | 203 / 2 | Hold: explicitly separate | Source commits explicitly say not for main; unreviewed new dependency and external integration. |
| `feat/campus-patterns-smc` | 144 / 1 | Already incorporated | 4bfcc67 and current Academy films; newer course data. |
| `feat/grindos-ui` | 144 / 3 | Superseded | deb7d3d then deliberate revert bd1b43c; modern Studio redesign must not be overwritten. |
| `gasless-paymaster` | 498 / 0 | Already in main ancestry | Exact branch tip is reachable from main. |
| `learn-and-no-seasons` | 349 / 3 | Already incorporated / superseded | 85dae13 and db3aace are present; later user asked for seasonal climate features, so never reapply old removal. |
| `lesson-art` | 128 / 181 | Deep review required | 181 unique historical commits; 390 branch-only changed paths and 147 divergent files at snapshot; compare features individually, including server/data changes. |
| `multichain-certs` | 412 / 0 | Already in main ancestry | Exact branch tip is reachable from main. |
| `preview/robot-city-path-dec18` | 236 / 75 | Deep review required | 75 unique commits; 193 branch-only paths and 182 divergent; do not enable preview bot access or replace current Studio controls. |
| `qa/market-production-smoke-20261218` | 215 / 1 | Selective review required | QA-only branch contains market-practice modules and checks; inspect current Playground for gaps rather than copy release harness. |
| `refinement/first-impression` | 235 / 0 | Already in main ancestry | Exact branch tip is reachable from main. |
| `release/desktop-controls-dec18` | 218 / 2 | Already incorporated | Current desktop controls and wider messages; old verification-only config not a production release. |
| `release/desktop-layout-panels` | 225 / 1 | Already incorporated | Latest Studio desktop study layouts; preserve newer panels; test artifacts need separate review. |
| `release/desktop-messages-dec18` | 217 / 1 | Already incorporated | 0aa8613; old isolated build config not needed. |
| `release/desktop-profile-settings` | 232 / 1 | Already incorporated | 56ee09f; desktop layout expanded further. |
| `release/desktop-quests-needs-atlas` | 225 / 1 | Already incorporated | 519280b. |
| `release/help-beside-move` | 220 / 1 | Already incorporated | 612b6c7; current help dock supersedes old layout. |
| `release/live-mcp-catalog` | 227 / 1 | Already incorporated | 5e66876. |
| `release/live-mcp-guide` | 228 / 2 | Already incorporated | bca0748 and newer mobile controls. |
| `release/mcgrind-and-quiet-vehicles` | 223 / 1 | Already incorporated | b16b52f; preserve newer vehicle/architecture upgrades. |
| `release/realty-trading-visuals` | 230 / 1 | Already incorporated | adcc844 and newer realty/trading interiors. |
| `release/simple-intro-and-wide-boutique` | 222 / 1 | Already incorporated | 227f41e; Studio intro and Boutique supersede old art. |
| `release/verified-city-polish-20261217` | 233 / 0 | Already in main ancestry | Exact branch tip is reachable from main. |
| `remove-nearby-chat` | 349 / 1 | Already incorporated | 14ffa32. |
| `review/featured-lesson-shortcut-20261218` | 216 / 1 | Already incorporated | 98492f5; newer Studio dock and tests. |
| `review/mobile-ui-1218` | 216 / 1 | Already incorporated | af794ad and newer annotated mobile fixes. |
| `security-and-funnel` | 349 / 5 | Already incorporated | 2be977a, 4696b9a, c2457a6 and 4240fd1; do not reintroduce old auth / data logic. |
| `skill-passport-solana` | 349 / 6 | Already incorporated | 3c83552, 7225e95, d609be3, 7df5615, 1fd1a95; preserve latest passport. |
| `studio-redesign` | 0 / 2 | Release candidate | Two fast-forward commits at audit snapshot: District Explorer, gated EAS test proof; subsequent wallet pricing commit 8df2db1. EAS remains test-only. |
| `support-tip` | 349 / 2 | Hold for verification | Optional real ETH/USDC destination; do not restore old financial destination without validating current owner-controlled address / approved UI. |
| `t-swap` | 349 / 5 | Hold / intentional change | Influencer Row tribute and old Hub shell conflict with current Chain Gallery; no automatic replacement. |
| `topup-ui-polish` | 419 / 0 | Already in main ancestry | Exact branch tip is reachable from main. |
| `uniswap-base` | 334 / 0 | Already in main ancestry | Exact branch tip is reachable from main. |
| `verify/harbour-shortcut-dec18` | 217 / 1 | Already incorporated | 2676c66. |

## First release result

The first verified batch was fast-forwarded to public main at 34cdddebf09ff38c025a914a07eeddb93feb4f4a and the private backup reached the same commit. Vercel production is ready with release.json exact. The reviewed missing QA market order-book/market-maker/venue practice has been selectively ported on review/market-venues-consolidation, commit d261546d8a60785d5c00b89b7580a9d45701078f; unit and local interface tests passed at both screen sizes. It remains a separate review candidate, not live. Large historical branch comparison continues.

## Required review gates

- Do not merge experimental agent identity/auth or test billing into the public game.
- Do not restore expired preview-only assets, disabled payment paths, old UI, city labels or earlier lesson duplicates.
- Verify selective ports with type checks, regression tests and the actual mobile/desktop preview before main.
- Document what remains deliberately held instead of marking branch tips as merged without integrating their content.

## Deeper review after Summit release

The approved gameplay release `d82d74397e80c7e0c5bef7e83ed596175ebb8f71` and its documentation follow-up remain the production baseline. The two large old sources are `lesson-art` tip `b995e1303fb664e2bc7e877e1ba5ce5eb0ab3924` and `preview/robot-city-path-dec18` tip `5eaff19adb8d94bc066304d20269f6e8ebefbd93`. Their added source paths were compared against the current tree, not merely their commit counts.

| Older feature group | Disposition |
| --- | --- |
| `chartContext`, `chartContextData` | Selective Studio port: independent fictional evidence exercise (sample heat map, margin bands, sentiment/macro). The current real OHLCV Chart Lab and order-book practice remain intact. The exercise uses its own fictional chronology, never the real chart clock. |
| `brandPractice`, `nftMarketplace`, `makerStudio`, `cityVr`, `playgroundWorkspaces`, trade actions and notification shelf | Compare by behavior: current personal-brand lab, NFT Marketplace practice, Token Studio, AI lab, District Explorer, Playground spaces and notification inbox are newer implementations. No blanket duplicate or older UI replacement. |
| `tokenResearchPractice` / supply, FDV, depth and unlock evidence | Selectively restored in Studio as a four-decision classroom exercise accessible from Token Studio and Playground. Independent from the CoinGecko catalog; recorded supply, market cap, max-supply FDV, depth, unlocks and permissions are fictional. Live Trade analysis also distinguishes missing data and reported turnover from actual market depth. |
| `speakingRehearsal` (local quiet/speak/write modes) | Candidate for Summit speaker preparation or Careers. Review local-only speech and recording requirements; do not introduce microphone capture by default. |
| `privateRoleFinder`, `privateCvNotes`, `privateRolePdf` | Hold for explicit privacy and account-slot review, including device storage, telemetry masking, document parsing and third-party data. Existing earned CV must not be altered. |
| `campusCrossing`, `carMotion`, catalog material and celebration/day recap art | Review against current upgraded city motion, storefront assets and existing recap behavior; preserve current visuals and progression. |
| `_accountSave`, `_agentAccess`, `_previewRobotIdentity`, `_robotCity`, agent connection, old weekly-email and payout changes | Deliberately held. Do not replace current authorization, agent-access constraints, opt-in email or payment routes with old preview behavior. |

The first safe port is visible only in Studio until the founder approves a later release. Unit checks cover the fictional clock, exclusion of future trades and all six modeled positions; actual Chart Lab browser interaction at phone and desktop sizes verified heat-map snapshots, liquidation settings, evidence-answer feedback and return to the original chart. The old branch refs remain intact.

## Token research port

The original comparison and evidence exercises now use the current light/dark theme and local text-only guidance. Compare two equally priced fictional assets, inspect permissions and audit scope, then complete four supported-evidence decisions; no account, grade, wallet, or real balances changed. The all-market catalog is still available separately. Corrected misleading live Trade analysis labels: unknown FDV and supply remain unavailable; volume alone is not liquidity and missing contract records do not prove a native coin or safety. Tests cover formulas, unknown data, decisions, and mobile/desktop interaction. This remains Studio-only pending founder approval.

## Manual driving and conference practice

The older car-motion module supplied the grip bound and brake-before-reverse idea. Ported only manual car controls into the current vehicle renderer without changing the travel speed scale or collision geometry. The existing automatic route follower, cabs, watched auto-race and boats retain their previous steering and brake behaviors. Manual steering keeps the slow parking radius and bounds implied lateral acceleration; holding reverse after stopping takes 0.24 seconds. The manual motion tests cover multiple step sizes, speeds and grip conditions, and the existing route tests still exercise automatic driving.

The separate scripted Conference practice Space now clearly identifies its simulated audience (four NPC listeners) rather than claiming a live event or 42 listeners; the local interview and question-choice exercise remain available. No real event registration, payment, recordings or external communications are enabled.

## Celebration keepsakes and market provenance

The historical celebration art has been adapted into the existing Profile → Persona & birthday calendar (not another recap tab). The player explicitly opens a keepsake and then previews their own current full-body avatar; no name, age, personal birthday date, wallet or progress enters the 1080×1350 PNG. Birthday availability follows the existing local birthday calendar. Bitcoin Genesis and Ethereum Frontier milestone notes retain their historical sources. Download and native share are explicit actions, never automatic. The card module loads only on request. Account changes and progress resets invalidate the preview and revoke its temporary URL; the birthday gift and Daybook/Wrapped logic are unchanged.

Also repaired the existing default-pair Chart Lab feed: the proxy identifies the actual exchange and quote currency; the visible chart source includes the UTC candle-open timestamp, even on mobile. Observed zero volume stays zero, missing volume stays unavailable, and historical replay does not invent intrabar volume. The CoinGecko path retains explicit unavailable history/volume and the same asset ID on provider errors. The default exchange fallback remains clearly labelled as synthetic practice rather than real history.

Other reviewed candidates: current speaking practice and private typed mock interview already cover much of the older rehearsal; do not enable microphone capture or duplicate the drills. The old issuance-cap template may be useful as a distinct future exercise, but the existing Token Studio already covers supply, mint authority, allocation and code. The older baked gadget art is optional, not a missing gameplay feature; compare against current Studio product art before replacing it. The older crossing logic cannot safely be copied without integrating current traffic and pedestrian signal phases. Retain those branch refs intact for future review.


## Founder-approved production rollout
The reviewed Studio gameplay batch `256c82ed88e2d9efe072a25ca606f4d0f07abc18` was approved for production on 23 December. This selectively restores the verified market catalog, market evidence, token research, manual driving, scripted conference rehearsal and private celebration cards. The inherited main branch is preserved; obsolete branches remain intact for history; real checkout, real summit hosting and mainnet credentials are not activated.
