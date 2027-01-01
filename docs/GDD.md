<p align="center"><img src="../public/brand/logo-new.png" alt="Grind District" width="420"></p>


<h1 align="center">Grind District: Game Design Document</h1>

<p align="center"><b>Current release revision, 30 December 2026; earlier notes retained as history</b><br>
City, Career, Skills, CV<br>
<a href="https://www.grinddistrict.app">www.grinddistrict.app</a> · free, in the browser, phone or desktop</p>

## 1 January 2027 — Mobile controls and lesson readability

Founder-requested release: use the top/left Move control layout with Menu, Gallery, Camera, Mentor and Metas. Keep game controls out of open sheets. Sign in, Sign up, entry and age selection share the same light/dark palette; the first Internet mission uses matching high-contrast panels and controls. Preserve lesson content, grading, rewards and account behaviour. Physical-device verification remains a separate gate.

## 30 December 2026 — Market data continuity (v5.8)

Founder-approved transition from the expiring Analyst API access; isolated preview `3afc386a454b` verified. CoinLore provides free commercial-use reference quotes, the searchable coin directory, native daily catalog candles, market totals and meme rankings. The Ethereum Lists MIT registry supplies EVM network names; inclusion does not establish activity. Original curated NFT art remains; the extended live NFT directory and DEX pool metrics are temporarily unavailable. Direct chain checks remain available, but no pool-dependent practice orders execute without verified prices and pools. Existing holdings with unverified provider identity are preserved and may be temporarily unavailable to trade. City, lessons, grading, CV, credentials, play-money balances and native exchange charts are unchanged. The fallback is explicitly attributed and does not require an API subscription. See [market data continuity](MARKET-DATA-CONTINUITY.md). Earlier provider descriptions are historical.

## 30 December 2026 — Cinematic city, manager challenge and Campus cutouts (v5.7, historical)

Founder-approved Studio revisions `c4149e4` and `c9b5823`, selectively applied to the current production baseline. Civic edges, non-playable terrain relief, golden-hour light, High desktop haze and peripheral Raceway motion blur refine the city; mobile and reduced-motion paths stay lightweight. McGrind adds a replayable English/Hausa fictional business decision challenge, with no real-money mechanic. Campus dynamic illustrations use transparent narration-timed cutouts and accurate blockchain logos; recorded films and existing progress are retained. The newer mentor-free scene edition and People & Stories are preview-only, and certificate account recovery and resale remain separate.

## 30 December 2026 — Public interiors and Raceway (v5.6)

Founder-approved Studio revision `0250f764fdb8`: residents follow clock-controlled venue visits, with animated, collidable walkers in 14 public rooms and nine upstairs floors. Each room uses bounded, validated paths and waits rather than pushing through furniture or players; only the active room updates. Trading workstations have accessories and a real doorway into the glass office. Circuit-only steering and throttle response are smoother, touch controls are centered in two compact rows with at least 44px height, with the exit action and joystick clear of the racing buttons, driver/chase camera switches with C on PC, and illuminated track edges remain legible at night. The local 390px and 1280px geometry and collision tests exercised 46 room/layout combinations and both actual 3D racing views, controls and practice-only recovery at 360, 390, 768 and 1280px. The two-lap circuit and five-lap time trial, race rules, ordinary city cars, bills, credentials, player data and learning remain unchanged. Physical Tecno and cross-device certificate QA are separate.

## 29 December 2026 — Campus narration and presentation (v5.5)

Founder-approved lesson-only revision: the English recording manifest covers all 862 authored Watch beats across 70 lessons. Illustrated lessons use subject-specific standing, seated and walking Campus mentor cutaways with spoken keyword emphasis positioned independently of the diagrams. All 32 recorded masterclass films, existing lesson checks, progress, guest paths, wallet and credential behavior remain intact. This is not a set of 70 individually rendered films. Physical Android and cross-device real account verification remain separate.

## 29 December 2026 — Sunset-first slideshow (v5.4)

Founder-approved revision: remove Campus entrance close-up and wide terrain from the rotation, with actual sunset first on both aspect ratios. Twelve unique actual city scenes verified in compiled 390 × 844 and 1280 × 800 browsers. Initial CSS paint and orientation-specific preloads match the same sunset scene. Nine remaining original populated venues, daylight moon and night aurora are preserved. The other images stay as historical assets; no gameplay, progression or account change. Current phone and desktop title captures refresh the demo, guide and README. Five guest first-lesson entry routes (demo, guide, Discover, title and public watch-to-play) also passed locally: actual Internet mission, exactly $40 play-money credit, CV receipt and persistence after reload. Physical Android and actual signed-in credential delivery still require verification.

## 29 December 2026 — Opening slideshow (v5.3, historical)

Founder-approved Studio preview `fa6fc1ac6d3b`. The opening rotates through 14 actual-game captures, preserving the original ten populated venues and adding the wider city and mountains, daytime moon, sunset, and aurora with the Milky Way. It uses independent 1920 × 1080 landscape and 1080 × 1920 portrait WebP files, sequential lazy loading and the existing pause, Data Saver and reduced-motion behavior. The 3D engine does not start until the player enters the city. Actual phone (390 × 844) and desktop (1280 × 800) browser tests confirmed all 14 scenes decode, rotate, and pause/resume; no page errors, horizontal overflow, startup WebGL or opposite-size downloads. All 28 preview assets decoded at native sizes, and the eight new files matched their exact approved Git blobs. No gameplay or account changes. Physical Android and signed-in credential delivery remain separate.

## 29 December 2026 — Celestial sky (v5.2)

Founder-approved Studio preview `007c44fd8e9c`. The outdoor sky now follows the city’s day, dusk and night settings: sun and visible moon by day and dusk, stars, Milky Way and soft aurora at night. Drag the outdoor camera upward to look at the sky. This procedural visual layer adds no dynamic lights and preserves gameplay, ownership and lessons. Tested actual compiled guest gameplay at 390 × 844 and 1280 × 844 across day, dusk and night without page or shader errors or horizontal overflow. Actual world rendering preserved the original 18 lights. Physical Android Firefox and signed-in credential delivery remain separate QA; the NPC routine expansion is not part of this release.

## 28 December 2026 — Natural terrain and mountain scenery (v5.1)

Founder-approved Studio preview `af9b74a1c259`. Natural soil and grass now form one continuous terrain, with irregular local road branches, natural lawns and a distant mountain range beyond the existing city. The surrounding land remains scenic; playable terrain, shoreline, player homes, training, and ownership rules are unchanged. Wide camera depth precision was corrected to prevent striped paving at long range. Actual local browser tests at 390 and 1280px passed full city overview, center reset and return to player; a user-style desktop camera drag captured the mountain range. Isolated 390/1440 WebGL observed 201/224 scenic structures, up to 177.51m relief in the desktop test, 14 outer instanced meshes and zero additional dynamic lights. No new playable land or new player data is represented.

## 28 December 2026 — Surrounding infrastructure and transport (v5.0)

Founder-approved preview `b262e313d6d4`. The expanded city surroundings contain up to 224 scenic structures on high graphics and 201 on low graphics in the verified browser scenes. Residential, commercial, civic and service blocks, parks, crossing markings and street fixtures extend the view without adding dynamic lights. Open City overview and choose Surroundings; Whole city returns to the central view. These are scenic structures, not new enterable or player-owned homes. Raceway adds responsive steering, handbrake and practice recovery; recovery does not qualify for records or rewards. Metro and street traffic use smoother, bounded speeds. Both hoodie rigs and local NPC/furniture collision handling were refined. The original course, economy, EAS and ownership rules are unchanged. Actual mobile (390px) and PC (1280px) full-city browser camera and return-to-avatar checks passed. Rendering uses 13 additional instanced meshes and no additional dynamic lights for outer scenery. The metro test observed 17.405 m/s on the route and a correct stop (27 m/s game cap); not a claim of real-world high-speed rail. Physical Android Firefox and signed-in certificate delivery remain unverified.

## 28 December 2026 — Gallery collision, visual quality and map access (v4.9)

Founder-approved preview `6162c02071bc`: architectural sliding glass entrances have matched physical side panes and automatically open both ways for walking; the Meme Gallery floor surface and avatar support now agree. High desktop graphics retains fixed light visibility across the day/night transition, restrains bloom to local highlights, uses lighter HDR multisampling and immediately renders a direct fallback on a detected blank frame. In both mobile and desktop actual local city browser tests, searching NFT finds the free 3-floor museum directly, and Players & home invites links to the existing online player/invitation interface. Graduation remains a Campus activity, not a distinct map stop. The waterfront museum exterior is wider (25 × 12m shell), with lift signage and a new ground-floor catalog access point. Underlying 44 × 32m three-level interior, original art and certificates remain intact. Full build and physics regression checks passed; isolated actual 1280px WebGL day/night/low/high switches produced nonblank frames. Physical device or account-specific behavior is not independently verified. No new real-money, account, location-sharing or EAS changes.

## 28 December 2026 — Gallery architecture and accessibility release (v4.8)

Founder-approved batch: three existing galleries now combine curated exhibits with pageable, read-only CoinGecko catalogs; no arbitrary image URLs, wallet calls, transactions or financial advice. Two physical relief displays in Chain and Meme Gallery retain the original sculptures; the new three-level glass Art Gallery (44 × 32m interior) has a revolving entrance, working glass elevator, original 18 curated works and 80 visible collection plaques across two exhibition floors. It uses representative provider thumbnails and reuses verified curated NFT artwork where available; unavailable imagery is labeled, not invented. Artwork remains attributed to its creators. A provider listing or 24-hour volume sort does not prove active social communities, the health of a chain or safety.

Sky House, the highest-priced in-game property, now has stepped window glazing, a furnished rooftop infinity pool at elevation 116.2m and a three-level glass elevator; existing lower terrace and economic gates remain. The Notes house building and map stop are removed; its original study activity and prior progress remain available via Campus → Review course notes. Study Rhythm uses readable light-theme surfaces independent of the global theme; no changes to data collection or Wrapped artwork.

The exact reviewed preview `aa2ce3b43873` passed full build/typecheck, real local desktop/mobile WebGL gallery and Sky House lift/pool tests, scoped contrast checks, lazy image tests, and public read-only catalog/thumbnail endpoints. Actual physical phone and signed-in certificate delivery remain unverified. No EAS, authentication, real transactions, lesson films or gameplay economy changes. The earlier founder-approved city controls and Career Reality Lab release (v4.7) remains intact.

## 28 December 2026 — Mentor masterclass release (v4.6)

Founder-approved lesson-only release: 32 refreshed English mentor films with 720p HD and portrait Data Saver versions, 32 corresponding posters, kinetic keywords, varied standing/seated/walking scenery and optional full spoken captions positioned below the frame. Existing original audio, lesson checks, fallbacks and downloads remain available. The city loader, skyline, controls, economy and authentication are unchanged from the preceding production baseline. The remaining Studio city and Career Reality Lab work are excluded from this release.

## 28 December 2026 — Prior production (v4.5)

The founder approved [bb4fc19b90e4](https://github.com/0xzahra/Grind-district/commit/bb4fc19b90e4e690a83ef5803fb2f06e4853eaa2) for both production domains. This supersedes earlier current-release statements; the approved 27 December night lighting and brand kit remain intact.

- Same-tab city reload uses a successful-city marker tied to the current player slot; new visits, explicit lesson routes and account switches retain normal entry. Five live guest Internet mission routes previously opened the same task; the $40 reward and CV receipt, passed skill, and single stipend persisted across reload. Actual exact built WebGL guest entry and reload passed at 1280×800 and 390×844 without page errors.
- Four existing NPC routines now use genuine venue thresholds and nearby static obstacles. Metro side windows reveal the actual scenery while seated; five station routes passed local boarding, cabin visibility, next stop and alighting checks. Beach seating and residents improve the original camera views. Both orientations of Metro and Beach were recaptured from the real game, retaining all ten scenes. Wider daily routines and full exterior/interior continuity remain open.
- Privacy page responsive redesign retains exact legal text; captions clear the scrubber and the next-day Scam Inbox objective is clearer. The full 70-second masterclass review cut was private at this earlier release; the separately approved 32 standalone masterclass films are documented above.
- A local-only cohort planning prototype validates aggregates, optional illustrative quotes, CSV and print; it has no player data, authenticated admin, checkout or production database connection. No live payments, registration, withdrawals or mainnet EAS issuance activated.
- Full exact local build and 242 certificate regression checks passed. Physical Android and real signed-in cross-device transfer, notifications, production credential issuance and real payment/entitlement validation remain unverified. The updated actual captures are linked in the README; source-level fixes do not change economy, rank, or brand artwork. Both production domains were verified on 28 December at release bb4fc19b90e4: 12 public routes per domain returned HTTP 200 (including the legacy privacy redirect), the 20 opening stills and seven brand-kit files matched the approved Studio preview byte-for-byte, and the existing game link image was retained. The public aggregate snapshot was 2,982 all-time visitors, 119 registered players, 56 learners, 115 lesson passes, 48 certificates and 0 active today. These are live aggregate counters, not a unique-user cohort or proof of signed-in journeys.

## 27 December 2026 — Previous production and release maintenance

The previous approved production release [d0e403af8d1b](https://github.com/0xzahra/Grind-district/commit/d0e403af8d1b48f743d83dc3d345187ca31499b6) was confirmed on both production domains on 27 December. The [live release manifest](https://www.grinddistrict.app/release.json) now reports the overnight release above. The preceding approved Studio release was 3b02909d50d0; the 754e3fb23db0 follow-up restores slideshow playback compatibility and adds the public brand kit, 2803736c904c refines brand clear space, mascot portraits and the retired slogan, and the founder-approved brand kit revision 5 retains the unchanged original green shrimp and green lettering on pure white or black backgrounds, with generous clear space. The white mentor bubble, original primary artwork and approved icons remain unchanged. The current approved night release follows the brand-only release [1cc1401dc547](https://github.com/0xzahra/Grind-district/commit/1cc1401dc54753139cce7a09c70db4c7866d0476) and changes city lighting only. This supersedes earlier current-release statements while preserving historical design records.

- **City and visuals:** nine original opening views recaptured at 1920×1080 and 1080×1920 with actual furnishings and residents; the occupied Metro cabin is retained as view ten. Bright neutral-white night lighting is visible through public building windows from outside, with private opaque residential glazing. The approved night release adds 14 collision-screened verge streetlamps, increasing the city total from 30 to 44, with a more readable ring, residential lane and civic/commercial frontage. New bright white pooled light, window glow and terrace fittings retain the existing real-time light budget (one active pooled point light in light performance mode; 15 active including existing fixed lights in high detail) and keep daytime and separately loaded enclosed-room reflections/bloom stable. No gameplay/economy/progression changes. Campus and conference reception/occupancy adjustments retain existing interactive rooms; ongoing NPC routines and full exterior/interior continuity need further interactive QA.
- **Controls and access:** grouped Profile without CV/certificate duplication, back/return navigation, climate button contrast, owned Boutique filter, compact mobile joystick and readable light/dark HUD, privacy redirects, single-floor starter home, Immersion floor alignment, aerial city overview and wider roads. Existing game and progression rules retained.
- **Learning and proof:** Corporate Intelligence practice includes company registry, statements and audit notes; the Internet mission has consistent routes and an explicit earned receipt separating up to $15 course bonus and $25 one-time Campus stipend. Six financial independence milestones are earned independently of rank. Study Rhythm is local observed activity; Wrapped reports aggregates. Existing certificate history is readable and targeted defensive quality improvements preserve checks. No new XP, real withdrawals, checkout, mainnet EAS issuance, live registration or shared DB changes.
- **Evidence:** full local exact build and 242 certificate checks passed; local browser slideshow rotation verified at 390×844 and 1280×800. Canonical production returned HTTP 200 for root, demo, guide, how-it-works, Discover, resources, privacy, stats.html and its public aggregate endpoint. Twenty live slideshow assets matched exact reviewed files. Earlier responsive guide and nine-chapter demo tests passed on phone/PC viewports; live desktop guest entered the city and opened the visible playable Internet mission. Simulated Data Saver and reduced-motion phones decoded a new frame; physical hardware, signed-in flows, whole-session movement/persistence and the separate masterclass pilot remain open. Actual local Studio scene captures for white-lit Campus and streets are linked in the README; a local desktop guest reached the city and selected GN night, and the exact Studio build/room lighting/verge tests passed. The full interactive screenshot timed out in software rendering; no physical-device FPS claim. Independent Muse QA confirmed all ten scenes rotate and noted desktop privacy styling, sparse beach and dark Metro windows for future polish. Those targeted areas were improved in the approved 28 December release.
- **Slideshow recovery and brand kit:** on-demand still rotation supports data saver and reduced motion without disabling the opening; pause/resume is available in More. Public Brand Kit includes the original green identity and pure black and white background variants of the unchanged original green shrimp and lettering with clear space, traced primary vectors, white circular Zahra Mentor bubble and distinct actual notification icon and status badge, sharper brand mascot renders from the official rig with corrected eye color spill, current typography, colors, real captures and a public ZIP. No private founder image is published. The former slogan is removed from current brand material and the financial independence ladder heading, without changing any milestones. The founder-approved fifth brand kit revision passed 15 visible images and 23 downloadable links at 390 and 1280px with no overflow or page errors. The original SVG path was preserved without recoloring, PNGs use original artwork composited onto the solid backgrounds, and both production domains served the exact seven changed files. No gameplay change in the preceding brand-only release, and the current night release does not alter the approved kit.
- **Post-release maintenance:** refresh game and portfolio link-image from the real populated Campus capture, use current README screenshots, retain accurate public stats rather than hardcoding, verify demo and guide, Discover and related pages, authorized social bios and promotional materials, main/private backup and both GDD copies. Record actual checks separately from outstanding items. The new game link image, portfolio project poster and public brand assets were verified served byte-for-byte. Social platform caches may still show older cards. Public aggregate snapshot on 27 Dec evening: 2,982 all-time visitors, 118 registered players, 56 learners, 115 lessons passed, 48 certificates, 2 active today; visits are not unique learners.

## 25 December 2026 — Mentor and core-quality release

The founder-approved production release is [4ab05ff](https://github.com/0xzahra/Grind-district/commit/4ab05ff4dea9904bbc9507ec97e8bcb18e5b0915), verified at www.grinddistrict.app. The private backup has the identical source tree for this release. No further gameplay changes are included in this documentation revision.

- **Mentor:** Zahra’s original rig, face and recorded narration remain; the modest shirt and green headscarf fit, lip appearance and light ivory portrait backing are refined. The opening Internet lesson has refreshed native HD and standard video versions with the original audio, caption timing and teaching content. The other 31 film pairs and four presenter sets are unchanged and still available; their outfit refresh is pending.
- **Guest access:** the main 3D game stays intact. The independent script-free first-lesson reader is a recovery path for failed bundles or disabled JavaScript; it does not award saved credit, progress or certificates. Video can recover from an HD load failure to the standard version while preserving the learner’s explicit play intent and location.
- **Actual gameplay and accessibility:** verified compact Playground and Chart Lab mentor placement, depleted-cash feedback, next-day scam case resumption, starter-home listing and one-time claim, real room movement and stair transitions, actual avatar portrait, Profile/CV, and keyboard focus/return in modal sheets. Existing play-money rewards, authentication, credential and payment rules remain unchanged.
- **Verification:** 139 completed targeted browser scenario groups across mobile-sized and desktop browser sessions, including actual WebGL and media decoding; these are not 139 players or complete playthroughs. Physical lower-end Android FPS and install, Firefox/Privy authentication, signed-in avatar and account-backed CV, actual push delivery and learner retention still require independent evidence. See [quality-loop test record](quality-loop-2026-12-24.md) and [media status](studio-campus-media.md).
- **Next priority:** a coherent first-five-minute playable loop, useful feedback and voluntary replay, not new buildings or vanity features. Real-money checkout, mainnet EAS issuance and real withdrawals remain disabled; practice balances are nonwithdrawable.

## 24 December 2026 — Progressive Web App and connection recovery

The browser-first title and Settings → Support include an explicit install control (native prompt when available, browser-menu instructions otherwise). The original 3D game remains the main route; no low-graphics entry button is introduced. The manifest retains standalone mode, icons and root scope. After the first successful online visit, the service worker precaches an offline safety reader, gives an offline state on public navigation failure, and caches a bounded set of versioned public scripts/styles/fonts. No private HTML, API responses, account data, wallet data, live prices or progress are cached. A connection warning appears in the open game. Reconnect to return to the normal city; offline reading does not award progress or credentials. Existing push handlers remain intact. Local mobile browser tests verify registration, install control, offline navigation and reconnect; the original WebGL guest path remains intact. Physical phone installation and push delivery remain unverified.

## Current release status — 23 December 2026

This section supersedes dated historical snapshots and old token or NEAR proposals elsewhere in this design history. The 23 December core-quality and First Day release is based on verified Studio candidate **30b97754df4a** and founder approval; it retains the earlier **256c82e** market gameplay and **741d04c** resource-only releases. Transparent public architecture, glossy private residential glazing, refined interiors, compact HUD, all 32 native HD mentor films and all three Grind Immersion simulators are live. District Explorer uses the true existing city renderer; it is verified on hosted Studio Preview and included in production, with five landmarks, first-person touch/keyboard controls, comfort mode and restored player state. The updated live practice wallet displays network-native simulated ETH, SOL, POL, BNB and USDC with real reference quotes from CoinGecko; no real wallet calls, transfers or new payment privileges. The dedicated EAS test proof is Base Sepolia only, with a configured test issuer and privacy commitment, not a transferable token. The public Base Sepolia schema is registered and verified ([registration transaction](https://sepolia.basescan.org/tx/0xef62dd8026beb343761db84b0075b6c72da1028ffa0e3fdbf4feffdf2525ab45)); the dedicated issuer and isolated preview login/database are configured for Studio Preview only; the hosted guest endpoint correctly refuses issuance without sign-in. No real learner credential has been fabricated or issued and no mainnet issuance is enabled. The proposed $5 USDC → 10,000 nonwithdrawable credits pack (2% included) remains disabled for real money. Physical Android baseline observed by the founder was 15–21 FPS before the latest optimizations. Post-release real-device FPS and higher-fidelity art remain unverified targets. Steam, OpenSea and BitGo are deferred; OSO PR awaits review. The 45-branch [consolidation review](BRANCH-CONSOLIDATION-2026-12-23.md) distinguishes existing and genuinely missing changes.

**23 December market and city-practice release.** The approved gameplay commit [256c82e](https://github.com/0xzahra/Grind-district/commit/256c82ed88e2d9efe072a25ca606f4d0f07abc18) is in production. The CoinGecko catalog is searchable in the relevant Playground activities and Chart Lab; USD quotes and supported candles load on demand. Exchange charts identify the actual venue, pair and UTC candle time. Missing volume stays unavailable; independent Market Evidence and Token Research exercises are fictional classroom examples. Manual driving has grip and deliberate brake-to-reverse controls; Conference Space is scripted practice, not a live event. Profile → Persona & birthday offers private, opt-in 1080×1350 Bitcoin, Ethereum and birthday keepsakes at their applicable dates. No real orders, payment or summit registration are enabled.

**Market venue practice is now live.** Playground → Trading → Spot → Order book vs liquidity pool. Players compare price-time order matching (market/limit, partial and no fills) with simulated AMM fills, observe market-maker spread and inventory effects, then add/trade/remove practice liquidity. The local WebGL phone and desktop journeys passed before release; production release and mirror SHA were independently verified. No real trades or blockchain signatures.

- [Market venue phone](../public/screens/studio/market-venues-phone.webp) and [desktop](../public/screens/studio/market-venues-desktop.webp)
- [District Explorer mobile](../public/screens/studio/explorer-campus-phone.webp) and [desktop](../public/screens/studio/explorer-plaza-desktop.webp)
- [Practice wallet mobile](../public/screens/studio/replay-wallet-phone.webp) and [desktop](../public/screens/studio/replay-wallet-desktop.webp)
- [Interactive demo Wallet](https://www.grinddistrict.app/demo#wallet) and [Arcade](https://www.grinddistrict.app/demo#arcade)
- [EAS test proof details](eas-certificate-proof.md)


**Studio release (23 December 2026):** approved production release d82d743 includes transparent architecture, premium furnishings, three arcade simulators, native-token practice wallet pricing, 11-stage replay and guidance. The first-pass branch review and nonfinancial EAS testnet proof are documented separately.

**Studio Preview (test only, 23 December 2026).** [Open the stable test site](https://grind-district-git-studio-redesign-zahra-projects.vercel.app/). Preview does not promote to production without Zahra’s approval.

**Core quality increments (approved production rollout).** Daily course-based career rechecks use the existing rank ladder; six synthetic analyst/moderator cases grade decisions, optionally save private local work samples and recommend review dates. Wallet Basics is a separate earned section, and Careers explains its full requirements. The non-WebGL overhead study route and text-only reader keep actual graded lessons and existing CV progression. Six Hausa draft text translations are available for the internet, money, Web eras, review, red flags and wallet safety; not independently language-reviewed and not Hausa films/narration. Inbox reminders are heuristic, not a safety score; nearby AI chat rejects external links and credential solicitation. Campus and Bank furnishings refine existing footprints and preserve routes. The serial verification endpoint requires configured certificate data; it returns unavailable on isolated preview, never fake validity. Real payments, mainnet EAS and real summit registration remain disabled.

**First Day: A familiar name (approved production rollout).** The optional first city mission connects the canonical Internet pass to the existing Scam Inbox’s familiar-contact case, a player-authored private practice sample, then the next unlocked Campus lesson. The direct guest starter receipt offers a city mission route; Profile and Campus provide resumable access, and the private portfolio can be opened, exported or deleted before the career paths unlock. English first; no new XP, rank, money, credential or wallet call. The 390px low-data browser test verifies the real lesson’s grading and the existing case decisions, rejection of too-short work, local evidence and unchanged post-lesson balance/reputation. This is not a physical-phone benchmark.

**Free field guides (production).** [Three free illustrated PDF guides](https://www.grinddistrict.app/resources), 21 pages total: Web3 & Trading, AI Evaluation, Wallet Safety. No sign-in, payment, mandatory engagement or wallet.

- Local verified mobile-size captures: [Hausa text reader](../public/screens/studio/quality-hausa-reader-phone.webp) · [English text reader](../public/screens/studio/quality-english-reader-phone.webp). This is not a physical-phone FPS benchmark.

- **Opening and movement:** the original green shrimp logo and *Learn by playing.* sit over the Campus view. **Enter the City** uses a short, skippable 3D arrival; reduced-motion players keep the still. **Try First Lesson** opens *What the internet is* as a guest after the age choice, without sign-in. The touch joystick defaults to the lower right and remembers its position. **Campus**, **Playground** and **Profile** stay in the dock. Resident dialogue opens on tap; Wallet and Needs share one menu row.
- **Places and exhibits:** McGrind and the terrace form one compact restaurant with glass doors, a walk-up window, furnished seating and NPCs. The 3D counter boards and pickup list use matching food artwork, with the same in-game prices. **Carbon Desk** has three expandable projects and a shortcut to **Seasons & climate**, also in **Settings → Appearance**. Season and El Niño / La Niña view controls do not change the economy. Gallery entrances have revolving glass doors; Meme Gallery and Trading are brighter inside. The physical Ladder board is hidden; rank progression still works.
- **Zahra and lessons:** the 3D mentor, portrait and starter thumbnail artwork use Zahra’s official white-and-green Grind District outfit with her green hijab. Studio Preview has 32 new English field-note films rendered with the game rig and the original recorded narration and captions. The original full demonstrations remain available under Film options. All 32 standalone Studio films offer native 1080×1920 HD at 24 fps with the exact recorded audio, caption timing and graded decisions preserved. Data Saver retains the lower-bandwidth edition, including automatic first choice on constrained networks.
- **City details:** public entrances have illuminated limestone canopies with champagne edging. Park rides use detailed carousel mounts and enclosed Ferris cabins; their controls, seats and play-money fares are unchanged. Zoo habitats have separate furnishing and movement patterns per species. Slatted benches and limestone planters preserve existing seating and pavement footprints. Refined stone mouldings, emerald glazing, champagne edging and detailed palms use shared materials and texture geometry. Six playable public buildings have furnished storeys: Campus, Conference, Trading, Hospital, Grind Bank and Supper Club. The former standalone Mempool practice desk is now inside Meme Gallery. Lift routes return to the existing ground room, with collisions and the existing panels preserved. Decorative skyline buildings are scenery.
- **Player and transport:** walk, jog and run blend with aligned foot contacts. Residents slow before stops and face the player during dialogue. Cars keep chase view and add a driver position, working instruments, steering and brake feedback. Exiting prefers the driver’s side, checks other clear spaces, and leaves the player inside when the car is boxed in. Metro coaches follow the track on two bogies; doors open on the platform side at a stop. Rounded coach seats, two-tone finishes and compact fixed-mesh groups bring the same palette inside. Cars have refined wheel and light details. Character motion adds a subtle anticipatory head turn and shoulder tilt; close garment textures add fine weave.
- **Dedicated AI-agent avatar assets (future-controlled access):** registered and linked agents can use one of three original, labelled humanoid forms, [Haven](../public/screens/studio/agent-skins/haven.png), [Forge](../public/screens/studio/agent-skins/forge.png) and [Stride](../public/screens/studio/agent-skins/stride.png). They complement the existing agent identity and permissions; human player avatars are not substituted, and Unit 4 stays in the teaching material rather than roaming the city.
- **Expanded meme library:** 22 curated coin histories across five themes (dogs, cats, frogs and toads, other animals, internet/community) and selectable networks. DOGS, Ponke and Coq Inu are research-only history additions, not new tradable assets. Grind Realty is a compact open-air luxury property stand with scale models and an adviser, not a separate office. [Actual stand capture](../public/screens/studio/premium-realty-stand.webp).
- **EAS credential proof (test preview, disabled until setup):** optional revocable Base Sepolia attestation of a completed, server-graded Campus section using a certificate commitment, section ID and issue time. No raw personal data or transferable token. User consent and verified linked wallet are required. The schema is now registered on Base Sepolia and the dedicated preview test issuer is configured; mainnet issuance remains disabled. [EAS credential design](eas-certificate-proof.md).
- **Separate real wallet and game-credit packs:** the Studio balance screen offers an explicitly read-only, session-verified Privy Base address with public USDC/ETH balances and a Base receive address. Solana external-wallet sign-in is separate. The Buy game balance preview starts at $5 USDC for 10,000 in-game dollars, including the displayed 2% fee. It reviews and simulates a purchase without moving funds, issuing a transferable token or altering saved balances. The optional isolated Base Sepolia client, test ledger and catalog debit have passed local and rolled-back preview database tests. They remain disabled without dedicated test credentials and test payee; no real payment or live entitlement is enabled. [Wallet safety and payment design](studio-wallet-packs.md). [Test checkout on a phone](../public/screens/studio/premium-wallet-test-390.webp) · [desktop](../public/screens/studio/premium-wallet-test-1280.webp).
- **Interactive replay:** the practice Marketplace, guest CV and completed-section screen use the current game layouts with sample data. A lesson pass is evidence on the CV, not an automatic certificate. No account or wallet is connected from the replay.
- **Performance approach:** shared geometry, materials and mesh instances carry the extra detail. New Studio sessions begin at High. Auto reacts only to sustained slow active gameplay, preserves an intentional 30 Hz mobile pace and ignores intro, idle and menus; Full never changes the selected tier. Mobile and desktop still use the same 3D world and saved controls. See the test results for measured coverage; local software rendering is not a physical phone benchmark.
- **Scope:** the video library, building interiors and walk/drive paths continue to have a mix of original and refreshed assets. Older assets remain available in the codebase.

**Premium visual captures (actual 3D engine):** [Campus exterior](../public/screens/studio/hd/furnished-campus-entrance-premium-l.webp) · [Metro cabin](../public/screens/studio/premium-metro-cabin.webp) · [Upper hospital floor](../public/screens/studio/premium-hospital-upper.webp) · [Bank research floor](../public/screens/studio/premium-bank-upper.webp) · [Supper Club lounge](../public/screens/studio/premium-supper-upper.webp) · [City traffic fleet](../public/screens/studio/premium-traffic-fleet.webp).

![Actual Studio city, Bank upper floor, cars and Metro](../public/screens/studio/clear-document-world.jpg)

![Actual Studio mobile opening, HD mentor frame and simulated wallet pack checkout](../public/screens/studio/furnished-document-learning.jpg)

**Native HD frames:** [Zahra’s first lesson](../public/screens/studio/premium-mentor-frame.webp) · [Money lesson](../public/screens/studio/premium-money-frame.webp).

**Preview captures:** [phone opening](../public/screens/studio/furnished-opening-phone.webp) · [desktop opening](../public/screens/studio/furnished-opening-desktop.webp) · [McGrind pickup](../public/screens/studio/mcgrind-pickup.webp) · [Carbon Desk](../public/screens/studio/carbon-desk.webp) · [playable city, phone](../public/screens/studio/clear-walk-phone.webp) · [playable city, desktop](../public/screens/studio/clear-walk-desktop.webp). The older screenshots below document earlier production layouts.

**23 December Studio fixes (test-only):** The city hardware remains emerald and champagne in Light mode while reading panels remain ivory. Mobile daylight palm shadows use shared instanced geometry rather than enabling full shadow maps. The Boutique portrait rotates directly without three extra buttons. The Mall is shown at its true east district location, not over the Marina ticket stand. [Current light-mode city capture](../public/screens/studio/emerald-hud-light-phone.webp) · [Boutique](../public/screens/studio/boutique-compact-phone.webp) · [Mall map](../public/screens/studio/mall-map-location-phone.webp).

**Clear architectural glass (23 December, now in production 43e9cdb).** Dark mirror-like panes on shared and major bespoke building façades are now translucent; opacity masks keep the stone and mullions solid. Real floor plates, circulation cores and lightweight exterior-view fittings give the façades depth. Interactive rooms retain their original layouts and collisions. Fully furnished interiors visible from all exterior windows remain a future refinement. Actual 390 × 844 and 1280 × 800 guest-entry checks passed without page or shader errors or horizontal overflow. [Current Campus exterior](../public/screens/studio/hd/furnished-campus-entrance-premium-l.webp) · [phone gameplay](../public/screens/studio/clear-walk-phone.webp) · [desktop gameplay](../public/screens/studio/clear-walk-desktop.webp). The link preview, first slideshow frame, affected glass-building scenes and interactive replay have fresh game-engine captures.

**Interior finish pass (23 December, preview-only).** Furnished exterior-view study and lounge bays, rounded upholstery, stone work surfaces, walnut cores, brass strips and pendant fittings use existing regional geometry batches. Estate lounge and property shells, hotel and Mall displays receive matching fittings. Enterable rooms use shallow wall-mounted timber and champagne reveals, and house coats use actual garment meshes and hangers. Existing seat/reward bounds and player progression are unchanged. The mobile all-time visitor pill is now a rounded rectangle with green blinking indicator (static with reduced motion); green proximity cards retain readable ivory text in both themes. Production unchanged.

**Grind Immersion VR arcade (23 December, live in 43e9cdb).** A new walkable, glass-fronted luxury simulator pavilion in Grind Park features illuminated pod seats, a visitor desk and waiting benches. Players approach one of two pod interactions, Orbit Run (orbital passage) or Reef Drift (underwater passage), and complete a 42-second first-person 3D lane-steering activity with twelve gates. It is free and session-only, with touch buttons/swipe, keyboard arrows, pause/exit, and reduced-motion comfort mode. No wallet, payment, headset, networked rewards or changes to the learning progression. The renderer is lazy-loaded only on start and released on exit; the city renderer pauses behind the open simulator. The map includes the arcade location.

**District Explorer preview experiment.** The new central pod opens a first-person visit to the real city while preserving the player's parked avatar and game state. The player can walk and turn with collision-safe movement on the existing street layout, choose Plaza, Campus, Trading Floor, Chain Gallery or McGrind, use a slower comfort mode, and exit to the arcade. The experience reuses the existing renderer; it is independent of wallet, payment, rewards and learning progress.

![Actual District Explorer city view on desktop](../public/screens/studio/explorer-plaza-desktop.webp)

[Phone view](../public/screens/studio/explorer-campus-phone.webp)

![Actual Grind Immersion arcade gameplay scene](../public/screens/studio/hd/vr-pavilion-l.webp)

**Changelog**

- **20 December 2026, Playground labs and mentor bubble (live through `8b1c889`).** The Playground hub opens Chart Lab, Wallets and Trading, with all practice spaces below: Trading (Spot, Perps and DeFi), Wallets, NFT Marketplace, Token Studio, Smart Contracts and the other practice spaces. Wallets has Hot wallet, Cold wallet (GRIND KEY) and a Safe-style Multisig tab, with six practice chains: Base, Ethereum, Solana, Arbitrum, Polygon and BNB Chain. The NFT Marketplace is OpenSea-style, with Explore, Studio / Create and Profile. Trading opens Spot and Perps desks with an order book, and the DeFi Practice Lab with Liquidity (pools and impermanent loss), Staking and Lending (Health Factor). Token Studio covers token creation and tokenomics with Builder, Code and Launchpad. Smart Contracts adds the Smart Contracts Explorer (Solidity and Rust examples explained line by line) and the Transaction Builder (six practice networks, recipient checks, ABI functions, calldata and hex, simulate before a practice signature). Zahra Mentor appears as a round draggable bubble beside the joystick. Every lab shows `Practice only · Play money`.
- **19 December 2026 · Welcome and guidance (live reference `6e7d561`).** The opening uses the full Campus cast photo with a compact headline and controls on phone and desktop. Links still unfurl with the overhead city artwork. More → Updates is a public archive, not a new phone alert. The interactive replay illustrates the steps without creating a session; the guided tour opens the actual 3D city.
- **19 December 2026 · Campus and Playground.** The 49 Campus lessons have new visual openings for eligible English readers; full captioned mentor scenes and offline packages cover selected lessons only. Wallet safety and Custody have additional simulated decisions. The Playground separates Chart Lab, Wallets, NFT Marketplace and Token Studio. A live market reference, an example contract, a mock approval or a practice launch never moves player funds.

- **17 December 2026 · Help beside Move (release `612b6c7`).** Zahra’s portrait opens local movement, camera and room tips on phone and desktop. It works for guests without an AI service.
- **17 December 2026 · Simpler intro and wider desktop Boutique (release `227f41e`).** The title screen explains lessons, exercises and the play-money sandbox. Clothes, Gadgets and Liabilities use more desktop space; items, prices and phone layouts are unchanged.
- **17 December 2026 · Tap-first McGrind and quieter streets (release `b16b52f`).** Use the kitchen equipment directly with touch, mouse, or keyboard. Cooking times and shift pay are unchanged. Moving vehicles are quieter, and the old drone ring no longer follows the player.
- **17 December 2026 · Desktop city panels (release `519280b`).** Daily quests, Needs & mood, and both the Chain Atlas list and detail views use more space on desktop. Phone layouts, quest rewards, and lesson links are unchanged.
- **17 December 2026 · MCP connection guide and catalog (releases `bca0748`, `5e66876`).** The in-game MCP panel is wider on PC, and the connection guide distinguishes 14 public reads from six registration and robot tools. The read-only JSON catalog mirrors the same 20 tools. Existing robot connections and actions are unchanged.
- **17 December 2026 · Realty, Trading Room and lesson polish (release `63b69eb`).** Grind Realty uses in-game photos for its four listings. Free viewings and prices are unchanged. The Trading Room is brighter even at night; exterior lighting is unchanged. The Campus display title is **Blockchain trilemma**; lesson IDs, questions and existing certificates retain their original records.

- **17 December 2026 · Desktop Profile and Settings (release `56ee09f`).** Both panels now use two columns on supported desktop layouts, up to 760 px wide. Profile keeps the portrait and name beside the existing disclosures. Expanded Settings sections span both columns, and Close stays within reach while scrolling. Phone layouts, account behavior, and CV visibility are unchanged.

- **17 December 2026 · City and learning interface.** Control Centre adds Phone and Desktop views of the same game apps. Profile puts the CV first, with a downloadable guest copy. A one-time $1,000 **play-money** receipt appears in the avatar creator and Wallet only after the existing grant is confirmed. Tap Listen or Stop on resident tips; background music and city sound dip during dialogue. Main city and lesson keys show pressed feedback with less movement when requested.
- **Campus and Playground.** Lesson tools group playback, sharing and practice. Zahra offers tips during lessons and nine optional labs. The NFT creator and AI workshops are simulations. Human Interactions lets learners compare twelve conversation outcomes with captioned character gestures. This release preserves production authentication, certificate eligibility, reward and payment rules. Guest learners should download proof before signing in. Igbo and Nigerian Fulfulde UI translations remain in beta.
- **Discovery and public pages.** City Updates groups dates and adds a calendar. The guest lesson race shows anonymous scores. The interactive demo uses a replay and links to the 3D guide or first lesson. Six pages share the new 3D plaza link artwork. About and Support link to the founder portfolio and an optional Base tipping address.

- **3.2.1 — 16 December 2026.** The sun beside More switches the opening and menus to light mode. The moon returns to dark mode. The music button plays or pauses the same track, retaining its position within the session. Both preferences use Settings and persist on this device where storage is available. City lighting stays independent. More now labels the sample certificate correctly.

- **3.2 — 16 December 2026, local review build.** The opening pairs BUILD. EARN. OWN. with jobs, play-money trading and the CV. More holds the lesson and language counts. The layout leaves room for the city, keeps sign-in clear of the footer and allows scrolling on short screens. Demo and menu icons respond to interaction when motion is enabled. The first gold prompt names Campus and the internet lesson. The city poster, age paths, saved progress, rewards and certificate rules are unchanged.

- **3.1 — 12 December 2026.** Everything live on grinddistrict.app as of today (commit `3c83552`). **McGrind, round one:** McGrind and the Grind Café beside it are one McGrind. The front has a glass show window in two bays (the kitchen and display case on one side, a take-away coffee hatch on the other with two staff and customers waiting), more crew inside, and a wide window on the west wall over the bay. The café's menu and daily market board are served at McGrind, and the terrace runs on across the old café plot. The old glass pavilion stays built but hidden (`SHOW_GRANT_CAFE = false` in `src/cafeFlag.ts`); nothing was deleted. With the café hidden, the daily board is the **McGrind board**, and the daily task, career duty, quiz and guide lines say McGrind too (old saves keep working). **McGrind, round two:** a normal single door, 1.3 m wide with green panels either side, and a single leaf inside, instead of a 3.3 m gap. The menu has ten items, each with its own drawn picture and the price on a Buy button: coffee $3, tea and chin chin $2, smoothie $3.50, boba tea $3.50, cold drink $1.50, hamburger $4, loaded fries $4.50, shawarma $4.50, meal deal $5 (a burger, fries and a cold drink) and meat pie $4. On a shift every menu item can be cooked, on five stations: Fryer (fries and loaded fries), Grill, Shawarma, Drinks (cold drink, smoothie, boba) and a new **Coffee, tea and oven** station (coffee, tea and chin chin, meat pie). Orders show as plain-words tickets, the stations that still have something to make glow, the first customer asks for one easy thing, patience is set by how long the order takes to cook, and three perfect orders in a row start a streak that adds 5% tip for each further perfect order, up to 25%. Sound cues play for every result, with warnings for a new customer and a customer running out of patience, and a ten second countdown at the end. Drink button labels are smaller on narrow phones. **Voice chat:** Settings has a **Voice chat** section. Nothing listens until you tap **Join voice chat**. Players in the same place within about 20 m hear each other, quieter the further away they stand, up to five other players at once. A small chip on screen shows Mute and Leave. A **mic test** shows a live level bar, with an optional **Hear myself** switch (use headphones). Calls go straight between browsers (peer-to-peer WebRTC, audio only), with public STUN and an optional TURN relay when one is configured. **Also since 3.0:** a new opening screen on every fresh page load for players who are not signed in (the logo, one line, a big **Enter the City** button, *Already have an account? Sign in*, a large tappable sample of the real certificate, and an *Every lesson, three ways* card: Listen, Read or Watch). The certificate is a 3D card that tilts, with a foil sheen, a seal and a short confetti burst. The seasons system and the Grind Pass are gone (weekly challenges stay; former season looks are available without a pass). The Career button in the menu is now **Learn**. Nearby chat bubbles are gone; players talk through private Messages, and now by voice chat. The Holders Room is gone. Certificates mint on Base only. **Grind International Airport** is hidden behind `SHOW_AIRPORT = false` in `src/metroRoute.ts` (no metro branch or station, no map pins, no prompts; nothing deleted), and the Chain Gallery on its grounds is off the map with it. On computers, **C** turns on mouse look with no button held. A gold marker on the ground and a ground arrow point to Campus. The DeFi Swap desk shows a live Uniswap v3 quote on Base and a link that opens the swap in the Uniswap app, where the player signs with their own wallet. Free Will keeps paying for hours away. **Enter the City** answers the tap at once. The walk-through no longer introduces Zahra twice. Lesson banners show the whole picture on a black backdrop with a cream-gold frame, and the ten Life skills lessons have their own pictures. Player-facing text no longer uses World or chapter numbers. The **Skill Passport** moved to Career > Passport: a gold stamp for every passed course, with its certificate, read from the save on the device; the old NEAR testnet passport contract is retired. NEAR sign-in, the NEAR top-up and the NEAR certificate mint are hidden behind `NEAR_ENABLED = false` in `src/nearGate.ts`, so they can come back later.
- **3.0 — 4 December 2026.** The places of worship are gone from the city (the owner's call: the city stays on Web3 and recreation). The **Chain Atlas** stands where the church stood: 14 chains with their blocks arriving live, and TVL. The **Builders Hub** stands where the masjid stood: who is who in Web3, the slang, and a quiz that matches your Web2 skills to a Web3 role. The Boutique's street building is gone too; the Boutique opens from its menu key and from the Atelier in Grind Mall. **Learn your way**: every lesson can be read, heard in Zahra's voice, watched as a film that waits for her voice on each card, or done as a group with an invite link. The **Rug Radar**: three brand-new Solana tokens a day, calls locked in, results read again the next day. The **Class quiz**: at the Teach desk a teacher makes a quiz (by hand, or from a Word, text or CSV file) and runs it live while mentees join with a code. **Needs and mood** opens on a mood ring with the one thing to do next. Zahra greets new players on a welcome card in her recorded voice. **Hebrew** joins the languages (14 in all); Arabic and Hebrew read right to left. Panels are frosted glass with raised keys. Screens say each thing once (a locked World says what opens it at the top, not on every lesson; no repeated Free or LIVE labels), and the gold light to the first lesson carries a *First lesson* sign. The map no longer marks buildings that are gone.
- **2.9 — 2 December 2026, evening.** Trade has two groups: **Markets** (Spot, Perps, Convert, P2P, Stake, DeFi) and **Chains** (Solana and Base, each with its own tokens and memecoins; Base adds Coinbase's tokenized stocks with the price on Base next to the share's reference price, and a check read from CoinGecko and the contract on Base mainnet). New lessons: *Tokenized stocks* (World 4) and, in Life skills, *Introvert, Extrovert, Ambivert*; Life skills has its own key in the menu (44 lessons on the path, 10 life skills). **Ask Zahra**: questions inside a lesson answered by NEAR AI's private inference, switched on by the owner's key. AI agents can join with a **Binance Agent ID** (name.ai) as well as email or ERC-8004. The MCP server has 20 tools. The camera key holds first or third person, zoom, look round, turn your body and Face me, each with a word under it; the menu's **Shortcuts** key lists the keyboard keys. Chart timeframes (15m, 1H, 6H, 1D). The game refreshes itself when an update lands mid-play.
- **2.8 — 2 December 2026.** The Solana token safety desk (now Trade > Chains > Solana): trending and brand-new Solana tokens from CoinGecko's on-chain data, each with a safety check read from CoinGecko and straight from the token's mint account on Solana mainnet, a swap receipt and practice trades with earned in-game cash. A new lesson, *Check a Solana token* (44 lessons on the path). Any coin CoinGecko lists can be searched and practised in Spot, Convert and Perps. The MCP server lets any AI use the city, the lessons and the Solana check. One avatar per account across devices. The front card carries the 1-minute tour and AI agents · MCP. View and body turning moved to the camera key; the online count moved to the Players key; Free Will costs $100 on the Needs page; long treks across the city take a Cab or Premium ride. Section 22 describes the Solana token safety desk and market data.
- **2.6 — 28 November 2026.** Live on grinddistrict.app (commit `947bd81`). First-visit onboarding uses the title line *Walk out with a CV, Resume and Portfolio*, one gold *Go to the Learning Center* card, and the CV and certificate opening after the first lesson. Lessons give instant right-or-wrong feedback, Zahra reacts, a wrong pick gets a free retry, first-try answers earn a share of the course's $15 in-game bonus, and a soft lesson streak is kept (no hearts or XP). The Chain Gallery, a glass hall beside the airport, has seven display slots, with NEAR, Base and Solana filled (display only). The certificate mint screen lists Base, Arbitrum, OP Mainnet, Robinhood Chain, Polygon, BNB Chain, NEAR testnet and Solana devnet. Solana writes a soulbound certificate record, not a token NFT, automatically after the exam, free. UI polish from the same day: a smaller resident card, separate gadget cards, Buy / Equip / Pocket on drones, glasses and jewellery visible on the figure, feet kept on the ground, a tidier settings grid, map travel to Grind Park, the mall, the metro and the masjid, and arriving at the plaza no longer clipping into the kiosk. Live counts at 09:42 WAT: 1,648 visitors, 95 registered, 48 learners, 90 lessons passed, 36 certificates.
- **2.5 — 24 November 2026.** Competitor research (section 24) and the design intent for the title line and first-lesson proof, now live in 2.6.

---


### Summit venue, merged Meme Gallery and privacy glazing — release d82d743

The existing Conference Centre was expanded, not duplicated. It now has 1,008 modeled auditorium seats (28 instanced rows), a stage, panel room, workshop and a registration lobby. Future partner events use authenticated organizer drafts and publication, consented free reservations, cancellations, check-in and approved streaming links. The isolated database verified a 1,000-ticket cap and idempotency; 1,000 concurrent streams or players have not been verified. Registration and live provider access stay disabled in production. Existing practice events, talk rewards and stage actions remain.

Mempool is merged into the original Meme Gallery as a walkable market practice desk, preserving the existing order book, educational history and legacy navigation. All personal-home glazing now conceals interiors from the street, while public gallery and office glazing remains genuinely transparent. The visitor pill displays the real all-time public aggregate, aligned in the phone HUD and desktop lesson row. Desktop icon contrast is corrected; mobile Auto rendering reduces the pixel budget and throttles redundant scene work. Real-device post-release FPS remains to be measured.

The original 5 test-USDC transaction is finalized on Base Sepolia. An explicitly reconstructed, isolated historical fixture validated exactly-once 10,000-credit fulfillment, duplicate receipt rejection and a 540-credit simulated item debit, leaving 9,460 fixture credits. The original ephemeral order is unavailable; there is no hosted entitlement or second transfer. Real-money checkout remains disabled until security, compliance and authenticated hosted verification pass.

[Actual Summit exterior](../public/screens/studio/summit-exterior-1280.jpg) · [Actual auditorium](../public/screens/studio/summit-auditorium-1280.jpg) · [Registration interface](../public/screens/studio/summit-registration-1280.jpg) · [Merged gallery](../public/screens/studio/meme-gallery-merged-1280.jpg) · [Mobile HUD](../public/screens/studio/hud-fixed-390.jpg).

![Actual game-engine Summit auditorium, 1,008 modeled seats](../public/screens/studio/summit-auditorium-1280.jpg)

These are actual local browser WebGL captures, not concept art; debug frame rates represent the software-rendered test environment, not physical mobile performance. See [technical venue notes](STUDIO-SUMMIT.md).

## Contents

1. [Overview](#1-overview)
2. [Design pillars](#2-design-pillars)
3. [Core loop](#3-core-loop)
4. [How to play](#4-how-to-play)
5. [The city](#5-the-city)
6. [Characters](#6-characters)
7. [Learning: Campus and the six worlds](#7-learning-campus-and-the-six-worlds)
8. [Careers and progression](#8-careers-and-progression)
9. [Practice trading and the Playground](#9-practice-trading-and-the-playground)
10. [In-game economy](#10-in-game-economy)
11. [Proof: CV, certificates and on-chain credentials](#11-proof-cv-certificates-and-on-chain-credentials)
12. [Social](#12-social)
13. [AI agents](#13-ai-agents)
14. [Art, audio and UX](#14-art-audio-and-ux)
15. [Technology](#15-technology)
16. [Safety, honesty and compliance](#16-safety-honesty-and-compliance)
17. [Metrics](#17-metrics)
18. [Roadmap](#18-roadmap)
19. [Whitepaper (summary)](#19-whitepaper-summary)
20. [Tokenomics (draft, not launched)](#20-tokenomics-draft-not-launched)
21. [Risks](#21-risks)
22. [Solana token safety and market data](#22-solana-token-safety-and-market-data)
23. [Appendix](#23-appendix)
24. [Competitor research](#24-competitor-research)

---

## 1. Overview

| | |
| --- | --- |
| **High concept** | A free Web3 learning game. Players take short lessons, answer exercises, and practise what they learned in a sandbox with play money. Completed lessons go on an in-game CV. The 3D city is where this happens. |
| **Genre** | Life simulation and learning game (social, light RPG progression) |
| **Platform** | Web browser on phones and desktops; optional PWA installation, no download required. |
| **Audience** | People new to crypto ("Normies") and people already in it ("Homies") who want proof of skill. Junior Campus (under 13), Teen Campus (13–17) and the full city (18+); mobile-first, with emerging markets in mind. |
| **Business model** | Free to play. Optional premium cosmetics and paid ranks, bought with in-game balance; paid ranks need a real top-up first (USDC or ETH on Base). No pay-to-win: lessons, certificates and the CV are always free. |
| **Status** | Live at grinddistrict.app. Certificates are minted on Base mainnet only, after a server-graded exam. Certificates minted on NEAR earlier are shown read-only (legacy). |

**One-line pitch.** Learn Web3 from scratch, try it in a sandbox with play money, and show what you learned on your in-game CV.

**What makes it different**

- **Learning leaves proof.** Completed lessons go on the in-game CV. A guest’s first proof stays on that device; a registered player can share eligible certificates. Optional Base minting has a separate assessment.
- **A place, not a quiz app.** Lessons happen in a living city with real-looking people, homes, a trading floor, a Chain Atlas where every big chain's blocks arrive live, a Builders Hub, a gym and a conference centre.
- **Safe by design.** Practice actions use play money; some views use live price or public-chain data as a reference. The Playground never asks for a recovery phrase or requires signing a real transaction. Scam awareness is taught before trading.
- **Built for phones.** Low, Medium and High graphics, a joystick and big 3D buttons, light and dark themes.

<p align="center"><img src="../public/screens/dec20/city-desktop.webp" alt="The live 3D plaza with Grind Ring, the Lessons button and the round Zahra Mentor bubble" width="820"></p>

---

## 2. Design pillars

1. **Learn by living.** Every lesson is tied to a place and an action in the city. You learn spot trading at the trading floor, scams before wallets, careers at the career board.
2. **Proof over points.** Reputation and ranks motivate; there is no XP or points on screen. What you keep is a CV, certificates and on-chain credentials.
3. **Zero to Whale.** Everyone starts equal at Shrimp. Ranks are earned by learning and showing up; buying a rank never skips a lesson.
4. **Safe practice.** Real skills with practice money. The game never asks for a seed phrase, and nothing can be withdrawn.
5. **Phone first.** It loads fast and plays with one thumb.

---

## 3. Core loop

```mermaid
flowchart LR
  A[Learn<br>one-minute lesson] --> B[Prove<br>CV + certificate]
  B --> C[Work<br>daily job task]
  C --> D[Earn<br>in-game balance]
  D --> E[Practise<br>Spot · Perps · Convert · P2P]
  E --> F[Spend<br>needs · home · wardrobe · pass · rank]
  F --> G[Rise<br>reputation · Shrimp → Whale]
  G --> A
  B -.mint.-> H[Certificate on Base]
  H -.unlocks.-> I[Verified mark]
```

- **Session loop (5 to 10 minutes):** check in for the daily reward, top up a low need (eat, sleep, shower, greet someone), do your job's task at the right building, pass one lesson, make a practice trade.
- **Weekly loop:** finish a world for its badge, complete weekly challenges in Career, attend an event at the conference centre.
- **Long loop:** climb six ranks, rise through ten job levels, collect certificates, build a CV worth sharing.

---

## 4. How to play

### First ten minutes

0. **Opening screen.** The full Campus group photo introduces the city. Choose **Enter the City**, **Interactive demo** or **Sign in**. Returning players see **Continue** and the account label. **More** contains AI agents & MCP, Updates, Stats and Class quiz.
1. **Choose an age group.** Under 13 opens Junior Campus and ages 13–17 open Teen Campus. Adults can enter the full city as guests. Choosing a path needs no birth date.
2. **Find Campus.** Tap **Lessons** beside **Online** to open the next unlocked lesson. Follow the gold beam to walk there, or open **Menu → Map** and select Campus for travel options. The [guide](https://www.grinddistrict.app/how-it-works) links to a playable 3D tour.
3. **First lesson.** In *What the internet is*, watch Zahra’s captioned clips or read the explanations, then answer the decisions. The lesson stays playable without signing in.
4. **After a pass.** Open your Profile to find the CV and certificate. Sign in to keep your progress with your account. On-chain minting is optional and has a separate assessment.

<p align="center"><img src="../public/demo/replay-enter.webp" alt="Mobile welcome with the Campus cast photo, new headline and Enter the City" width="220"> <img src="../public/demo/replay-path.webp" alt="Mobile age-path chooser over the current Campus welcome" width="220"></p>

*Welcome and path captures: exact production release in a mobile-sized browser. The [screen replay](https://www.grinddistrict.app/demo) does not record age choices or change a save.*

*Earlier title and onboarding screens, retained for comparison.*

<p align="center"><img src="screenshots/title-mobile.webp" alt="Title screen: Walk out with a CV, Resume and Portfolio" width="220"> <img src="screenshots/onboarding-before-after.webp" alt="Before and after the first-visit Learning Center card" width="420"></p>

<p align="center"><img src="screenshots/zahra-tour.jpg" alt="Zahra's welcome tour" width="240"> <img src="screenshots/zahra-campus.jpg" alt="Zahra at the Campus steps" width="240"> <img src="screenshots/campus.jpg" alt="Campus: worlds and missions" width="240"></p>

### Controls

| Action | Phone | Desktop |
| --- | --- | --- |
| Move | Joystick, bottom left | W A S D or arrow keys |
| Run | Push the joystick further | Shift |
| Look around | Drag the screen | Drag, or press C for mouse look (no button held; Esc or C again gives the pointer back) |
| Zoom | Pinch, or the camera keys | Scroll wheel |
| Use / enter / talk | The gold action button | E |
| Walk to a place | Tap the ground (a walk, never a run), or Map → a place | Click the ground |
| Map / go home | Map and Home in the menu | M / H |
| Chat | Chat button | Enter |
| Menu and panels | ☰ (top right) | Esc closes a panel |
| Screenshot | Camera key | Camera key |
| Fly the drone | The stick flies it, hold ▲ ▼ to climb and descend (keys at the bottom left) | W A S D, R climbs, F descends; drag to turn |
| Camera glasses | Walk and look as usual; shutter and record at the bottom | The same |
| Drive | Gas, Brake and Horn at the bottom centre, the stick steers | W A S D or arrows |

### The menu

**Learn** comes first: a green card with the first lesson ("Learn at Campus · about a minute · it goes on your CV") or the next one. Until the first lesson is passed, the only next-step card is the gold *Go to the Learning Center* card. Every key shows from the start. Top to bottom, the same on phones and computers: the four quick keys (Messages · Notifications · Map · Home) in one row, then the Wallet and Needs cards, then the round keys with room for every label: Profile · Daily quests · Learn · Rug Radar · Life skills · Chain Atlas · Builders Hub · Class quiz · Players · Boutique · Settings · Shortcuts. The Wallet card opens the wallet (balance, recent trades with their prices, assets and watched wallets); the Needs card opens your mood, each need and Maslow's pyramid. Main keys are in the logo's green; red is kept for delete and reset.

**Profile** is four sections under the portrait and nameplate: *CV, certificates and skills*; *Your Web3 persona and birthday* (traits with what each measures, best-fit roles once there is enough play to judge, the calendar and, for fun, your star sign); *Today, status and ranks* (rank, reputation and streak tiles, the day's quests with where to go, status unlocks, the rank road and the staff intercom); and Books, Invite and share.

### Settings

Graphics **Low / Medium / High** · time of day **GM day / Dusk / GN night** or **Auto** (the city opens in GM day and stays there; only Auto lets the day run) · theme **Dark / Light** · voices, music and city sound with volumes · **Voice chat** (Join voice chat, Mute, and a mic test with a live level bar and *Hear myself*) · notifications · replay Zahra's tour · account (sign out, change email, delete account, reset progress).

---

## 5. The city

A walkable district built around a central plaza, with interiors you enter through real doors.

| Place | What you do there |
| --- | --- |
| **Plaza and the Grind Ring stand** | The meeting point. A staffed drinks stand, benches, residents passing through. |
| **Campus** | Six worlds of lessons. Zahra waits at the steps. |
| **Trading floor** | A crypto chart wall (BTC, ETH, SOL, heatmap, depth, movers, ticker), 14 desks with triple monitors and ergonomic chairs. Opens the Trade screen. |
| **Influencer row (studio)** | Content work: backdrop, softbox set, podcast table. |
| **Conference centre** | Enlarged auditorium with 1,008 modeled seats, stage, lectern, screen, registration lobby and workshop. Existing practice events and speaker jobs remain; real registration is staged and disabled. |
| **Members' lounge** | Walnut, leather and brass. Stations unlock by rank. |
| **Boutique** *(its menu key, and the Atelier in Grind Mall)* | Free everyday clothes on real hangers, the premium runway collection, fine jewellery with studio renders, two Featured bundles a day at 20% off, and a makeup kit. Your figure stands on a light studio backdrop and turns as you drag. |
| **Homes** | A house you live in: gas cooker, fridge with food, utensils, bathroom, laundry, garden, a tiled pool with a teak deck, a bed to sleep in, work from home. |
| **Market hall** | Own a business: buy a licence, name it, stock it and set your price. Residents pay from their own wallets. |
| **Wellness house** | A walk-in building: a salon (two styling chairs at one long real mirror, stylists at work, a hood dryer, a wash basin, product shelves), a counselling room (armchairs, a low table, a lamp, books) and a skin and dental clinic (treatment bed, dental chair, cabinet), each with its staff and clients. They restore needs. |
| **Chain Atlas** | Every big blockchain in one place: what it is, how fast it runs, what people build and earn there, and its blocks arriving live. |
| **Builders Hub** | Who is who in Web3, the slang, and a quiz (pick several answers) that matches your Web2 skills to a Web3 role, with a result to share. |
| **McGrind** | McGrind and the old Grind Café are one building. Outside: a glass show window with a take-away coffee hatch, staff and customers, and a normal 1.3 m single door. Inside: a restaurant job behind the counter on five stations (Fryer, Grill, Shawarma, Drinks, and Coffee, tea and oven), with animated hands; every menu item can be cooked, orders show as plain-words tickets, and the stations still needed glow. Pay and tips for speed and quality, with a tip bonus for a streak of perfect orders. The counter and hatch sell the menu: coffee, tea and chin chin, smoothie, boba tea, cold drink, hamburger, loaded fries, shawarma, the $5 meal deal and meat pie, each with its own picture. The daily market board is the McGrind board. A wide window inside looks over the bay, and a terrace of diners runs outside. |
| **Grind Café** *(hidden, merged into McGrind)* | The glass pavilion by Campus is kept in the code but hidden (`SHOW_GRANT_CAFE = false`); its menu and daily board now live at McGrind. |
| **Etiquette House** | Seven short classes in manners, presence and a steady mind. |
| **Collectors' Gallery** | Your album of 27 District Cards. |
| **Raceway** | A five-lap time trial against the clock. No bets, no prize money. |
| **Sweet Tooth** | A confectionery: chin chin, chocolates and cake. |
| **Your street** | Corner store, pharmacy, bakery and laundromat by your home: food, care and clean clothes for in-game dollars. |
| **Hospital** | A daily check-up, a free ward bed when you are exhausted, physio. |
| **The Velvet Room** | A casino front, closed for good. Its door opens a card on how gambling and trading differ, with helplines. No game of chance exists in the city. |
| **Gym, Dealership, Marina, Beach** | Daily life: workouts, rest, cars, the waterfront and the sea. |
| **Grind Metro and Grind Cab** | Metro stations with a ticket hall (machines and gates) at the foot of real stairs to the platform. Grind Cabs (green, a lit roof sign) pick you up at the kerb, queue behind traffic and keep to city speed. |
| **Chain Gallery** | A glass hall beside the airport forecourt (its map pin is off while the airport is hidden). Seven display slots; NEAR, Base and Solana are filled, the rest stay dark. Display only: nothing here connects a wallet or sends a transaction. |
| **Grind International Airport** *(hidden)* | Hidden behind `SHOW_AIRPORT = false` (12 Dec): no metro branch or station, no map pins, no prompts; nothing deleted. By metro, east of the city: a glass terminal, check-in by cabin, gate lounges, the Grind One Lounge, airliners on their stands, a runway over the sea, and the Grind Orbital spaceport past the runway. |
| **The Grind Grand** *(after the deadline)* | A hotel tower west of the city: a marble lobby, a suite for the night, and a lift to a rooftop infinity pool and sky bar. |
| **Grind Mall** *(after the deadline)* | East of the city, glass from the street as from inside: two floors round an atrium with an escalator and a glass lift; the Grind Fresh supermarket with stocked gondola shelves (cereal, tins, oil, milk, rice, jam) and trolleys; fashion, tech, a pharmacy, a food court; and a raked cinema showing *Night Market*, an original short film drawn frame by frame. |

<p align="center"><img src="screenshots/city.jpg" alt="The city from above" width="720"></p>

<p align="center"><img src="screenshots/chain-atlas.jpg" alt="The Chain Atlas on the plaza" width="360"> <img src="screenshots/wellness.jpg" alt="The Wellness house salon" width="360"></p>

<p align="center"><img src="screenshots/mall.jpg" alt="Grind Fresh in Grind Mall" width="240"> <img src="screenshots/cinema.jpg" alt="The cinema" width="240"> <img src="screenshots/metro.jpg" alt="A Metro ticket hall" width="240"> <img src="screenshots/cafe.jpg" alt="Grind Café" width="240"></p>

<p align="center"><img src="screenshots/plaza.jpg" alt="Plaza" width="240"> <img src="screenshots/trading-floor.jpg" alt="Trading floor" width="240"> <img src="screenshots/home.jpg" alt="Home" width="240"> <img src="screenshots/boutique.jpg" alt="Boutique" width="240"></p>

<p align="center"><img src="screenshots/street.jpg" alt="Corner store and pharmacy on your street" width="240"> <img src="screenshots/casino.jpg" alt="The casino front: gambling vs trading" width="240"> <img src="screenshots/boutique-racks.jpg" alt="Clothes on the rails" width="240"> <img src="screenshots/makeup.jpg" alt="Makeup kit" width="240"></p>

<p align="center"><img src="screenshots/chain-gallery.webp" alt="Chain Gallery: a glass hall with NEAR, Base and Solana on display" width="520"></p>

The map can send you to every listed place, including Grind Park, the mall, the metro and the Chain Atlas.

**Time and weather.** Day, dusk and night with matching light, street lamps and city sound (wind, traffic, footsteps, cups, passing cars).

**Seasons and climate** *(removed 5 December 2026).* The seasons system, the Seasons menu key and the climate previews are gone. As first built: seasons turn every two in-game days from the real season: spring blossom, summer light, autumn's orange trees and falling leaves, winter snow on the trees and streets. **Seasons & climate** in the menu shows any season now and previews 2050 and 2100 under low and high emissions (IPCC AR6 global figures): the waterline climbs the beach with sea-level rise (the 2100 high path floods it to the promenade), heat haze thickens, parks dry out, storms come more often, with what each future means and what helps. **El Niño and La Niña** years come round every few in-game years (a warmer, hazier year with sudden downpours, or a cooler, wetter one), explained with their real effects round the world, and either can be previewed.

<p align="center"><img src="shots-2026-11-15/season-winter.jpg" alt="Winter" width="200"> <img src="shots-2026-11-15/season-autumn.jpg" alt="Autumn" width="200"> <img src="shots-2026-11-15/climate-today.jpg" alt="The beach today" width="200"> <img src="shots-2026-11-15/climate-2100-high.jpg" alt="The beach in 2100 on the high-emission path" width="200"></p>

---

## 6. Characters

- **Zahra, Campus guide.** A young woman in a white veil. She runs the welcome tour, places new players as Normie or Homie and teaches first lessons. During a lesson she asks each question and reacts when the answer is right or wrong. Her lines are recorded with a natural neural voice, and her face appears on her card while she speaks. Players can talk to her any time at the Campus steps.
- **Residents.** Semi-realistic people with motion-captured walking, sitting and talking. Each has a name that fits them, a trait and a daily routine (for example Aisha, Chidi, Hana, Diego, Kenji). Walk up and they greet you, with a voice that matches them.
- **The server at the Grind Ring.** Greets you when you come to the counter.
- **Other players.** Shown in the city in real time, with name cards, chat and profiles.
- **AI agents.** Labelled robots that join through a prompt (see section 13).
- **Planned:** a host at the conference centre, built like Zahra, who presents events and introduces speakers.

---

## 7. Learning: Campus and the six worlds

58 courses on the current Campus path. Each course pass goes on the CV and earns up to $15 in-game, with additional section rewards where applicable. New certificates are issued only for completed eligible Campus sections; earlier issued certificates remain available. **Ask Zahra** sits in every lesson: the player types a question (or taps *Explain this more simply*, *Give me a real example*...) and Zahra answers about that lesson, read aloud on request. Answers come from NEAR AI Cloud's private inference (open models in sealed enclaves); signed-in players only, 20 questions a day, never financial advice, never a seed phrase. It stays hidden until the owner's NEAR AI key is set.

**Life skills** (their own key in the menu, and the last section of Campus): ten free extra lessons with Zahra's voice and a "your turn" answer: growth and career, discipline, consistency, psychology of the mind, beating procrastination, listening, conversation, public speaking, *Introvert, Extrovert, Ambivert* (where your energy comes from and how to plan a crypto grind around it), and high class and ethics. Reputation, not a certificate.

**Learn your way.** Start with the written explanations and decisions. Where available, use recorded narration, captions or a group invite. Eligible English lessons have a short visual opener; this is not the same as a full animated mentor edition. Selected English lessons have captioned Zahra clips. A signed-in player may download an offline package where the lesson, captions and media are available. Offline study does not record progress or award certificates.

| World | Theme | Missions | Reward |
| --- | --- | --- | --- |
| 1 | The Internet | What the internet is, what money is, the web eras | +$50, opens World 2 |
| 2 | The Scam That Taught Me | Red flags, P2P sharks, scams; the scam inbox | Scam Shield badge, unlocks wallet missions |
| 3 | Blockchain Basics | Blocks, traits, chain types, history; the blockchain trilemma | Chain Builder badge |
| 4 | Layers and Uses | Layer 1 and 2, apps, real uses; the right tool | Builder's Eye badge |
| 5 | The Earning Map | Ways to earn, Web2 skills, time, money and builder paths | Pathfinder badge, unlocks Careers |
| 6 | Your Career | Spot trading, risk, meme coins | The open city: jobs, careers and the trading floor |

**Lesson format.** Short cards (one or two sentences each), then quick graded questions. You see right or wrong as soon as you tap; Zahra reacts to each answer, and a wrong pick gets a free retry (it still counts for the CV, but that question earns no coins). First-try answers earn a share of the course's $15 in-game bonus. A soft lesson streak counts consecutive days with at least one lesson passed; it resets quietly if a day is missed. There are no hearts or XP. Some questions use sort, match or slider. A "final check" closes each world.

**Normie or Homie.** Three placement questions set the label. Everyone still plays World 1, so nobody misses the basics.

<p align="center"><img src="screenshots/lesson-before-after.webp" alt="Before and after instant lesson feedback" width="420"> <img src="screenshots/lesson-right.webp" alt="Zahra reacts to a right answer" width="280"></p>

---

## 8. Careers and progression

**Reputation and ranks.** Reputation is the only score on screen: +5 for a course pass, +3 for a campus talk, +2 for a gym set, more for events and job duties. There is no XP or points anywhere. Ranks still climb underneath, Shrimp → Crab → Fish → Dolphin → Shark → Whale, shown in the wallet as a medallion road with a progress bar and no numbers. They open lounge stations and status unlocks (private lounge, sky penthouse, grand tourer, yacht deck).

**Careers.** 16 tracks (prediction markets removed): Trading, Investing, Staking and DeFi, Airdrops, InfoFi, NFTs, Crypto gaming, Content creation, Web3 jobs, Building products, DAOs and communities, Grants and hackathons, Infrastructure. Jobs include event speaker, community manager, market analyst and researcher. Each job has daily duties done at a real place in the city.

**Job levels:** Intern → Junior → Associate → Mid-level → Senior → Lead → Principal → Head → Director → Partner.

**Daily and weekly.** Daily check-in (fixed reward that grows with the streak, up to $15). Weekly challenges in Career. The "Next step" button always says what to do next.

### Needs and mood

Needs give players a reason to come back each day. Nothing in them is random.

| System | How it works |
| --- | --- |
| **Needs** | Energy, hunger, hygiene and social fall slowly while you play; time away barely counts. The bed, cooker and fridge, shower, street shops, hospital, greeting people and events bring them back. A low need only nudges; nothing is lost. |
| **Maslow's pyramid** | The Needs sheet draws Maslow's hierarchy as it plays out in the city, each level filled from play: physiological (food, water, rest), safety (a home, savings), love and belonging (friends), esteem (reputation, certificates), self-actualisation (lessons passed) and self-transcendence (prayer, giving back). |
| **Mood** | With every need looked after you are Inspired: courses, jobs and events give +3 reputation, up to ten times a day. |
| **Weekly challenges** | Weekly challenges stay, under a Weekly tab. The season and the Grind Pass were removed on 5 December 2026; former season looks, tints, frames and house items are available without a pass. |
| **Featured today** | Two boutique bundles a day: a runway look with a matching piece of jewellery at 20% off, the same for everyone, with a countdown to midnight. |
| **Cash alert** | A short ka-ching whenever money comes in, at the game's sound level. |

<p align="center"><img src="screenshots/needs.jpg" alt="Needs and mood" width="240"></p>

### More to do

| Activity | How it works |
| --- | --- |
| **Etiquette House** | Seven classes of three cards and one question: introductions, the table, dress codes, conversation, thank-you notes, a steady mind, and how pressure tactics work so you can refuse them. +3 reputation each, +10 for all seven. Life skills, so no certificate. |
| **Raceway** | Hold to accelerate, lift for the red bends; take a bend too fast and the car slides wide. Five laps against par for a bronze, silver or gold medal. A clean run gives +2 reputation once a day. Cars you own are quicker than the club kart. No bets and no prize money. |
| **District Cards** | 27 collectible cards in five sets: Landmarks (visit places), Scholar (pass courses), Society (friends, classes, your business, hosting), Raceway (medals) and Founders. The Founders pack is $250 in-game and its four foil cards are shown before you buy. Nothing is random: no blind packs, no odds. A complete set gives +5 reputation. |
| **Dealership and gadgets** | Seven cars with smooth bodies, real wheel arches and alloy wheels: city saloon, executive saloon, sport saloon, grand tourer, electric coupé, V8 supercar and hypercar. Original designs, with no real badges. New computers: a pro laptop with an ARM chip, a mini desktop with a display, a pro tablet, a folding phone and a mixed-reality headset. Cars you own are quicker at the Raceway. **Cameras:** Grind Lens camera glasses (a first-person view with a recording light), a camera quadcopter that flies beside you and that you can fly anywhere over the city, and the phone (selfie, photo) and computer (screen recording). *Your cameras* in Gadgets opens each one; photos and videos save to My Gallery. |
| **Photo card** | A picture of your character with your name, reputation and an invite code to scan, shared from Profile. It shows no balance or wallet. |
| **Driving** | Your most valuable car waits by your house; every dealership car has a free test drive. One stick (up to go, back to brake or reverse, sideways to steer) and one button (Get out). Chase camera, rolling and steering wheels, an engine note; traffic gives way. |
| **Grind Raceway circuit** | A circuit south of the city with kerbs, barriers, a start gantry and a grandstand. Two laps against three rival drivers, a 3-2-1 start, gates and a gold arrow, your place live, a ghost of your best run, medals against par. |
| **Bay cruise** | A day cruiser from the harbour launch: seven pairs of buoys round a lighthouse rock, a wake, the bow lifting at speed. |
| **Grind Metro and Grind Park** | A three-car train on a raised line round the city, six stations, $2 a ride, "Get off at the next stop" on the gold button. It runs out to Grind Park and the airport. Grind Park: lawns, a lake, a fountain, a playground, an ice-cream kiosk, and seated rides: a roller coaster (chain lift to 22 m, a big drop, a tight turn, gravity-driven speed), a speed slide and a tube slide from a 14 m tower into a splash pool, a Ferris wheel and a carousel. A $100 day pass at the gate covers every ride and the zoo's safari tram; without it each ride has its fare. |
| **Grind Park west** *(after the deadline)* | A picnic lawn (sit down to a hamper, $12); **Grind Zoo**, giraffes, zebras and ostriches; elephants, hippos wallowing in the water hole and a crocodile on the bank; lions and cheetahs; flamingos; and a second row of rhinos (with a mud wallow), tigers (with a pool) and a family of gorillas (with a climbing frame), all walking about, and an open-top safari tram between them ($15); **Grind Golf**, three par-3 holes ($25) with a swing meter: aim is automatic, stop the marker in the gold zone, follow the ball, putt it in. |
| **Flights** *(after the deadline)* | Flight GA 101 from Grind International in **Economy ($40), Business ($140) or First ($380)**: pushback, taxi, take-off over the bay, a cruise far out over the sea in your own cabin with its service, back past the lighthouse, across the city at 150 m and a landing. **Grind One**, the party jet ($250): a DJ, an LED dance floor, a bar and a crowd in a lounge with panoramic windows while it circles the city. |
| **Party yacht** *(after the deadline)* | From the harbour ($150): a 30 m yacht with a DJ and guests dancing on the aft deck, string lights and live party music, out past the lighthouse and back. |
| **Society Masterclasses** *(after the deadline)* | Eight premium classes at the Etiquette House ($300 each, $1,800 for all) with real-world detail, a real situation and a three-question test: The Wealth Mindset; Quiet Luxury: Old Money, New Money; Signal, Tact and Larping (the levels of what you show, why faking wealth backfires, how to spot people who larp it, how to answer the money question); Fine Dining and Hosting; Working the Room at the Top; Presence and Voice; First Class Travel and Fine Hotels; Negotiation and Deals. +8 reputation each and the Society Masterclass diploma for all eight. |
| **Graduation** *(after the deadline)* | Pass every core course in the six Campus worlds (25) and graduate in the Great Hall: the class in caps and gowns, Zahra at the lectern, your name called, the walk up for your diploma to applause, the cap toss under confetti. The Diploma in Web3 Foundations downloads as an image or shares to X from Graduation by the Campus steps. |
| **Cliff climb and skydive** *(after the deadline)* | At the airport, guided step by step with a direction card and one big button. A 34 m sea-cliff climb ($35): harness, knot, helmet, then hold by hold with quickdraws, the crux and a shake-out, top out, abseil down. A tandem skydive ($250): briefing, the climb in the jump plane, the door, freefall with an altimeter, pull, the canopy check, steering to the target, flare. |
| **Grind Orbital** *(after the deadline)* | A rocket trip ($2,500), seated in the capsule: countdown, liftoff, stage separation, orbit 400 km up over a curved Earth with a thin blue atmosphere and stars, re-entry in a plasma glow, three parachutes and a splashdown off the city. Original rocket and company. |
| **Luxury homes** | Grind Realty sells a garden duplex ($9,500), a hillside mansion with an escalator, a glass lift, a roof infinity pool and a helipad ($32,000), the crown penthouse on the marina tower ($48,000) and the sky house on the 110 m Sky Tower ($90,000), each with a free viewing. Ten whole-room looks (try first, buy once), twelve premium pieces, and Arrange (tap a piece, tap where it goes). |

<p align="center"><img src="screenshots/cars.jpg" alt="The seven dealership cars" width="720"></p>

<p align="center"><img src="shots-2026-11-15/flypast.jpg" alt="GA 101 over the city" width="200"> <img src="shots-2026-11-15/first-class.jpg" alt="A First suite" width="200"> <img src="shots-2026-11-15/party-jet.jpg" alt="The party jet" width="200"> <img src="shots-2026-11-15/yacht-party.jpg" alt="The party yacht" width="200"></p>

<p align="center"><img src="shots-2026-11-15/rocket-liftoff.jpg" alt="Liftoff" width="200"> <img src="shots-2026-11-15/orbit.jpg" alt="In orbit" width="200"> <img src="shots-2026-11-15/zoo.jpg" alt="Grind Zoo" width="200"> <img src="shots-2026-11-15/hotel-rooftop.jpg" alt="The Grind Grand's rooftop pool" width="200"></p>

<p align="center"><img src="shots-2026-11-15b/masterclass-larping.jpg" alt="Signal, Tact and Larping masterclass" width="200"> <img src="shots-2026-11-15b/graduation-seated.jpg" alt="Graduation in the Great Hall" width="200"> <img src="shots-2026-11-15b/climb.jpg" alt="The sea-cliff climb" width="200"> <img src="shots-2026-11-15b/skydive-freefall.jpg" alt="Tandem freefall" width="200"></p>

<p align="center"><img src="screenshots/etiquette.jpg" alt="A class at the Etiquette House" width="220"> <img src="screenshots/raceway.jpg" alt="Raceway time trial" width="220"> <img src="screenshots/cards.jpg" alt="District Cards" width="220"> <img src="screenshots/photo-card.jpg" alt="Photo card" width="220"></p>

---

## 9. Practice trading and the Playground

Open **Menu → Playground** to rehearse a task away from the city wallet and the Trading floor. The **Practice only · Play money** badge marks the simulated tools.

| Space | What is live |
| --- | --- |
| **Chart Lab** | Read market candles and volume, use bar replay and optional indicators, and keep paper positions. Market data can be delayed or unavailable. |
| **Wallets** | Try hot-wallet sends and app approvals, compare transaction details on a simulated cold device, or try an approval threshold in Multisig. Nothing is signed or sent. |
| **NFT Marketplace** | Browse sample items and collections, inspect details, and try a mock buy, list or offer. It is separate from Token Studio. |
| **Wallets, chains and multisig** | The Wallets space has Hot wallet, Cold wallet (GRIND KEY, inspect the kit and set a PIN on a simulated device) and Multisig (a Safe-style Practice Safe where 2 of 3 or 3 of 5 owners must approve). Balances are shown across six practice chains: Base, Ethereum, Solana, Arbitrum, Polygon and BNB Chain. |
| **Trading, Spot and Perps** | Spot buys or sells the coin itself with a market or limit ticket. Perps go long or short with isolated margin and practice leverage (2x, 5x, 10x, 20x), an order book and an estimated liquidation price. |
| **Trading, DeFi Practice Lab** | Liquidity adds or removes play money from an LP pool and moves the price to show impermanent loss. Staking offers flexible and locked plans with rewards, fast-forward and compounding. Lending supplies collateral and borrows, with a Health Factor that warns before liquidation. |
| **Token Studio** | Token creation and tokenomics. Set supply, allocation and vesting in Builder, read example code in Code, and try the play-money model in Launchpad. These are learning aids, not a code audit, real launch or deployed token. |
| **Smart Contracts and Transaction Builder** | The Smart Contracts Explorer shows Solidity (EVM) and Rust (Solana, Anchor) examples for patterns such as token transfer, NFT mint cap, escrow vault and allowlist claim, with a plain explanation of each tapped line and links to Campus lessons. The Transaction Builder picks one of six practice networks, checks the recipient (wrong checksum and zero address warnings), chooses an ABI function, shows the calldata and hex, warns on unlimited approvals, and keeps the practice signature locked until the transaction is simulated. |
| **Zahra Mentor** | A round Zahra Mentor bubble sits beside the joystick and can be dragged anywhere on screen. Tap it for a short tip. |

<p align="center"><img src="../public/screens/dec20/playground-desktop.webp" alt="Live Playground hub on desktop with Chart Lab, Wallets, Trading and all practice spaces" width="820"></p>

<p align="center"><img src="../public/screens/dec20/wallet-hot-phone.webp" alt="Hot wallet with six practice chains" width="200"> <img src="../public/screens/dec20/wallet-cold-phone.webp" alt="GRIND KEY cold wallet" width="200"> <img src="../public/screens/dec20/wallet-multisig-phone.webp" alt="Safe-style Multisig tab" width="200"> <img src="../public/screens/dec20/nft-marketplace-phone.webp" alt="OpenSea-style NFT Marketplace" width="200"></p>

<p align="center"><img src="../public/screens/dec20/spot-desk-phone.webp" alt="Spot desk" width="200"> <img src="../public/screens/dec20/perps-desk-phone.webp" alt="Perps desk with practice leverage" width="200"> <img src="../public/screens/dec20/defi-liquidity-phone.webp" alt="DeFi Practice Lab, liquidity pools" width="200"> <img src="../public/screens/dec20/defi-lending-phone.webp" alt="DeFi Practice Lab, lending Health Factor" width="200"></p>

<p align="center"><img src="../public/screens/dec20/token-studio-phone.webp" alt="Live Token Studio builder with simulated supply, allocation, vesting and the play money badge" width="200"> <img src="../public/screens/dec20/contracts-explorer-phone.webp" alt="Smart Contracts Explorer, Solidity" width="200"> <img src="../public/screens/dec20/contracts-explorer-rust-phone.webp" alt="Smart Contracts Explorer, Rust" width="200"> <img src="../public/screens/dec20/contracts-builder-phone.webp" alt="Transaction Builder with calldata" width="200"></p>

*Live captures, 20 December 2026, as a guest on grinddistrict.app. Names, balances and prices are practice examples, not a launch or review of a real token.*

The Trading floor remains a separate in-city interface. No Playground action uses real money, places a live order or changes an on-chain balance.

One exchange-style screen in two groups, **Markets** and **Chains**, linked to the courses behind each desk. Prices are the live market (Coinbase) where there is a feed; you trade with in-game money only, and the DeFi desk and Perps use earned cash only, never top-ups.

- **Spot:** the portfolio card (value, open P&L, allocation), search across 31 coins and tokens, the selected coin's live price with a line or candle chart, a small 48-hour chart on every row of the market list, and a ticket by percentage or exact amount.
- **Perps:** long or short with leverage, liquidation price shown, earned balance only; any coin CoinGecko lists can be searched and opened as a perpetual at its live price.
- **Chains > Solana:** trending and brand-new Solana tokens (CoinGecko on-chain data), each with a safety check that reads the token's mint account on Solana mainnet (mint and freeze authority, Token-2022 fees and extensions) and CoinGecko's pool and holder data, a swap receipt, and practice trades with earned cash.
- **Rug Radar** (its own menu key): three brand-new Solana tokens a day. Call each one; the results are read again from CoinGecko the next day, with a streak and an accuracy score. Calls only, no money.
- **Chains > Base:** Coinbase's tokenized stocks (NVIDIA, Apple, Tesla and hundreds more) with the price on Base DEXs next to the share's reference price and the gap between them, plus Base's trending and new tokens; each checked against the contract on Base mainnet (owner, upgradeable proxy) and CoinGecko. Practice only; the real stock tokens are offered by Coinbase to eligible people outside the United States.
- **Charts:** line or candles, with 15m, 1H, 6H and 1D timeframes for live coins.
- **Convert:** swap one asset for another.
- **P2P:** pick from 34 local currencies (naira, cedi, shilling, rand, CFA francs, rupees, pesos and more), with live rates. Merchants show a ✓ Verified badge, their completion rate, release time and limits; new accounts are marked. Each order has a chat with quick questions, your own words and pictures (a payment receipt or a screenshot). Some offers are traps (pay outside escrow, a fake receipt, a third party's account) to teach what to refuse. **Become a merchant:** how P2P merchants and cash agents earn on the spread, what platforms ask of them and the risks, then a practice merchant desk: set a spread, take orders, release only on real payments, cancel and report the fakes, for capped in-game cash and reputation.
- **Stake and DeFi:** staking plans with their APR; a practice DeFi wallet with swaps, vaults, a bridge, lending, borrowing and a DAO.
- **Share it:** after every Spot, Perps, Convert, P2P and Stake trade, *Share this trade* makes a card; P&L cards for a coin you hold, an open perpetual, the whole portfolio and a DeFi vault. Each shows the return and prices with your invite link; the dollar amount appears only if the player switches it on. Share to any app, post on X, or keep it in My Gallery.

Assets are grouped as **Coins** and **Tokens**. Nothing touches a real exchange. Not financial advice.

<p align="center"><img src="screenshots/trade.jpg" alt="Trade screen" width="220"> <img src="screenshots/share-card.jpg" alt="A P&L share card" width="220"> <img src="screenshots/p2p.jpg" alt="P2P merchants" width="220"> <img src="screenshots/p2p-chat.jpg" alt="The order chat" width="220"></p>

---

## 10. In-game economy

**Currency.** In-game dollars (practice money). Shown as one balance with a split: **earned** and **topped up**. Earned money is spent first. Nothing can be withdrawn. The Balance sheet lists recent moves (a trade shows how much of what, at what price) and lets a player **watch** up to three public wallet addresses on Base or NEAR, read straight from the chain. Watch-only: pasting a seed phrase or a private key is refused and wiped, never stored or sent.

| Sources | Sinks |
| --- | --- |
| Welcome bonus $1,000 (once per account) | Boutique: premium looks, jewellery, Featured bundles, the $120 makeup kit |
| +$15 per course passed; +$50 for World 1 | (the Grind Pass and its step skip were removed on 5 December) |
| Daily check-in, up to $15 with a streak; $25 birthday gift once a year | Street shops, pharmacy and hospital, which restore needs |
| Job duties and weekly challenges | Homes and furniture |
| McGrind shifts (food plus tips) | Cars and status items (with upkeep) |
| Practice trading gains | Paid ranks (only after a real top-up above $5) |
| Takings from your business; tickets to events you host | Business licence, stock and rent; hall hire; gifts; the Founders card pack |
| Optional top-up: USDC or ETH on Base (default $5, 1 to 1,000); NEAR on mainnet (the player sends NEAR from their own wallet, the server checks the transaction and credits once; added 15 Nov, switched off until configured); any chain through NEAR Intents 1Click (SOL, USDC or ETH on Solana, Base and Arbitrum, swapped to USDC for grinddistrict.near and credited once NEAR Intents reports success; live 21 Nov) | Practice trading losses and perps liquidations |

### The town economy

Residents are part of the economy, not scenery. Each of the 16 named residents has a wallet, is paid a wage of $22 to $60 a day, and spends it. What the town can spend in a day is bounded by what it earns, so player income from residents has a real ceiling.

| Part | How it works |
| --- | --- |
| **Your business** | One licence at a time: juice bar ($300), confectionery ($380), bookshop ($520), salon chair ($650) or print and merch studio ($800). You name it (brands welcome), buy stock wholesale in lots of ten and set the price. |
| **Sales** | Every five minutes each resident decides whether to pass by. They buy if your price is at or under what the item is worth to them that visit and they can afford it. Too dear and the stock sits; too cheap and you sell out for little. Up to two hours are caught up after time away. |
| **Costs** | Stock at wholesale, rent once a day from the till. Closing returns half the licence, the till and half the stock value. |
| **Friendships** | Say hello to a resident once a day, or bring a $10 gift: Stranger, Acquaintance, Friend, Close friend. Friends pass by more often, pay a little more and come to your events. |
| **Your events** | Book the Conference centre for $120: an AMA, a meetup, a launch. Residents who are free and can afford a $6 ticket come, friends first. Once a day, for reputation. |

Nothing is rolled when you press a button: a visit is fixed by the resident, the business and the time slot. The market settles from what players and residents do, with no step a developer has to patch.

<p align="center"><img src="screenshots/market.jpg" alt="Your business in the Market hall" width="240"> <img src="screenshots/residents.jpg" alt="Residents and their wallets" width="240"></p>

**Books.** A private ledger in Profile: a balance sheet (cash, investments at market, total assets, items that cost upkeep, net worth), a holdings table with average cost and profit or loss, the things you own, and a dated journal of every money move in and out. It teaches assets against liabilities.

**Wallet.** The balance with a hide toggle; round Top up, Trade and Shop keys; Recent moves; tabs for Assets (cash and stablecoins, coins, meme coins, tokens), NFTs (certificates read from NEAR, with token links) and a Watchlist; the rank road; and product cards with real renders. Nobody else ever sees your balance, holdings or ledger: the public profile shows none of them.

**Gambling is not trading.** The Velvet Room on your street is a casino front, closed for good; nothing inside takes a bet. Its card sets the two side by side: in gambling the house wins by design and losses are chased; in trading you need an edge, a tested plan, and losses capped before you enter. It ends with helplines (US 1-800-GAMBLER, UK 0808 8020 133) and a link to practise on the Trade screen.

<p align="center"><img src="screenshots/wallet.jpg" alt="Wallet" width="240"> <img src="screenshots/ranks.jpg" alt="Rank road and shop" width="240"></p>

**Design rules.** No pay-to-win: learning, the CV and certificates are free. Buying a rank never skips a lesson. Top-ups are clearly real money in; they never come back out.

---

## 11. Proof: CV, certificates and on-chain credentials

- **CV.** A professional, printable CV built from what you completed: profile, experience (job and practical tracks), education and certifications (the five-module Web3 Foundations Programme and specialist courses), skills. No ranks or XP on it. Download as PDF; share a public page at `/cv/<username>`.
- **Certificates.** A premium certificate for every pass, each with a public page at `/cert/<id>` and an image for sharing. In the game it shows as a 3D card that tilts, with a foil sheen, a seal and a short confetti burst on the first one.
- **Minting starts with a short exam graded on the server**: the course's own checks, shuffled and timed by the server, three in four to pass. A pass returns a signed 30-minute ticket and a mint voucher is refused without it, so editing a save cannot produce a certificate. The exam is open-book, not proctored. Optional minting uses Base mainnet only.
- **Certificate NFTs (Base only).** A passed course can be minted as a **soulbound ERC-721 NFT** on Base mainnet (`0xBEC44b497b5D4696644A5ad581804476CB20808f`), one per username and course; the player pays gas. There is no chain picker. Certificates minted on NEAR earlier stay visible read-only, labelled legacy. The earlier contracts on Arbitrum, OP Mainnet, Robinhood Chain, Polygon and BNB Chain are retired, and the Solana devnet record is no longer written. Routing notes: [`docs/archive/multichain-router.md`](archive/multichain-router.md).
- **NFTs that do something.** The game reads each certificate back from the chain (never from local data) and then:
  - marks the course **Verified** on that chain, with the token or explorer link, on the CV, the certificate list and the profile nameplate;
  - adds an **On-chain credentials** entry to the CV.
- **Skill Passport.** Career > Passport: a gold stamp for every passed course, grouped by World, each with its certificate. Read from the save on the device, so no wallet, no chain and nothing to sign. Its Solana page shows the live SOL price (Data by CoinGecko API), the Check a Solana token stamp and the player's practice tokens on the Solana desk. The old NEAR testnet passport contract is retired.

*Historical reference: the old multichain picker and Solana devnet record below do not represent current mint options.*

<p align="center"><img src="screenshots/mint-picker.webp" alt="Retired mint screen listing the old multichain routes" width="280"> <img src="screenshots/mint-solana.webp" alt="Certificate recorded on Solana devnet" width="280"> <img src="screenshots/certificate.jpg" alt="Certificate" width="280"></p>

<p align="center"><img src="screenshots/cv.jpg" alt="CV" width="200"> <img src="screenshots/profile-verified.jpg" alt="Verified on NEAR" width="200"></p>

---

## 12. Social

- **Messages** to anyone by username or name, even when they are offline: text, photos and voice notes. Open their public profile from search. Nearby chat bubbles were removed on 5 December, so messages between players are private.
- **Voice chat.** Opt in from Settings > Voice chat with **Join voice chat**; the mic stays off until then. Players in the same place, within about 20 m, hear each other, quieter with distance (a link is kept out to about 30 m), up to five other players at once. The chip on screen shows who is heard or that you are muted, with **Mute** and **Leave**. The mic test in Settings shows a live level bar and an optional **Hear myself** switch. Audio goes peer to peer between browsers over WebRTC; only the call setup travels through the game's realtime channel. If the browser blocks sound until a tap, the chip says *Tap anywhere to hear players*.
- **Friends and party** (up to 4), "join me" to meet up.
- **Greet** people you pass. **Invites** with a referral link or a **photo card** with a code to scan: the friend gets a $100 welcome gift, you get $50 when they join and $150 when they pass a course (up to 25 friends), and Profile tracks link opens, joins, active friends and the month's top inviters. **Share on 𝕏** for CV and certificates.
- **Friendships with residents:** four levels, built by showing up (see the town economy).
- **Online pill** shows who is in the city.
- **Passing cards:** walk past a resident or a real player and a small card says who they are and what they are doing; tap it for the full profile.
- **Quick replies** above the typing box in Messages: a greeting, thanks or a question in one tap, following what was just said.
- **Class quiz:** a teacher or mentor makes a quiz at the Teach desk (by hand, or from a Word, text or CSV file) and runs it live; mentees join with a code and answer on their own screens.

---

## 13. AI agents

An AI client that supports remote MCP over Streamable HTTP can connect at [the MCP server](https://www.grinddistrict.app/mcp). The 14 public tools cover lessons (without answers), city stats, events, the leaderboard and market data; they do not require a credential. Six separate tools cover robot registration and actions. An agent credential is required for in-city actions, and player sign-in is used only for optional account linking. The [public JSON catalog](https://www.grinddistrict.app/mcp/catalog) lists all 20 tool definitions without running them. The opening screen’s **AI agents · MCP** panel copies the address and links to the setup guide.

AI agents that join the city appear as labelled robots, move, chat, attend events and earn in-game money under rate limits, so they never crowd out people. An agent registers with its own email, a **Binance Agent ID** (name.ai, looked up read-only on BNB Chain) or an **ERC-8004** id; a player can link their own agent with an optional one-time claim code.

**Next:** an agent helps its owner play: it reminds them of daily tasks, walks them through lessons, runs practice routines, and earns rewards for its owner. Owners stay in control, and limits keep it fair.

---

## 14. Art, audio and UX

- **Look.** Warm, realistic city in the browser: rigged people, physically based materials (brick, stone, oak, tile), soft shadows, a sky with day, dusk and night, glow and depth effects on High. Your own face is drawn at twice the detail, with makeup painted on.
- **UI.** Raised 3D keys, iPhone-style type (Inter; the logo keeps its own lettering), dark and light themes, big touch targets, panels that never cover the controls.
- **Audio.** The theme "Market Velocity" from the title screen into the city. City sound you can hear. Voices: Zahra's recorded lines, residents and the server speak in voices that fit them. Music dips while someone speaks. A ka-ching plays when money comes in.
- **Speed.** The city's code, walking animations and ground textures are fetched while the title card is up, and resident models load after the first frame. Opening the district on a throttled phone profile went from 11.5 s to 5.5 s.
- **Brand.** The green GRIND DISTRICT wordmark with the shrimp also appears on the site icon. The welcome uses the uncut Campus group photo; shared links use the separate overhead city card. The replay documents real screens and preserves the separate 3D entry point.

---

## 15. Technology

| Layer | Choice |
| --- | --- |
| Client | Vite + TypeScript + three.js (WebGL), no framework; lazy-loaded panels |
| Hosting | Vercel (static site + serverless functions) |
| Data | Supabase (Postgres, private storage for message media) |
| Accounts | Privy (Google, X, email; embedded wallets) and NEAR wallet sign-in (NEP-413 signed message) |
| Chain | NEAR testnet contract in Rust (certificate NFT); Base for USDC top-ups, the certificate, the Stockholders' Club and the Base desk; Solana for the certificate record, Solana Pay and the Solana desk (read-only mainnet reads) |
| Market data | Coinbase (listed coins and candles), CoinGecko (any coin, on-chain pools and tokens on Solana and Base), Coinbase's Tokenized Stocks list |
| AI | MCP server for outside AIs; Ask Zahra on NEAR AI Cloud's private inference (OpenAI-compatible, enclave models) |
| Voice | Zahra's lines recorded with a neural TTS model; the device's speech engine for other lines |
| Voice chat | Peer-to-peer WebRTC audio between players; realtime carries only the call setup; public STUN, optional TURN relay when configured |
| Quality | Type checks, logic and cert test suites in the build; real-WebGL screenshot tests on phone and desktop sizes |
| Saves | The save follows the account. Needs, the makeup kit and the wardrobe travel with it; the Stockholders' Club wallet address stays on the device |
| Licence | MIT for all code. Third-party art keeps its own licences; the name, logo, music and voices are not covered |

Performance budget: Low, Medium and High graphics; phone pixel ratio capped; rendering pauses behind full-screen panels; assets cached with long-lived immutable URLs.

---

## 16. Safety, honesty and compliance

- Practice money only; no withdrawals. Prices are simulated. Not financial advice.
- The game never asks for a seed phrase. Scam awareness (World 2) comes before wallets and trading.
- No game of chance exists anywhere in the city. The casino is a closed front that explains gambling against trading, with helplines.
- Balances, holdings and the ledger never appear on a public profile.
- Certificates are practice credentials, not accredited qualifications, and say so.
- NFTs are soulbound (cannot be sold) and have no money value. The NEAR certificate contract is on testnet. The Solana certificate is a soulbound record on devnet, not a token NFT.
- No personal data is written on chain. Players can delete their account and data.
- Agents are labelled and rate-limited.

---

## 17. Metrics

North star: **weekly players who pass at least one lesson.**

| Funnel | Retention | Proof | Economy |
| --- | --- | --- | --- |
| Title → sign up → first lesson passed | D1, D7, D30; daily check-in streaks | Certificates issued, CVs shared, NFTs minted | Earned vs topped-up balance, sink usage, top-up conversion |

**Live now** in the city stats (the Online pill) and at `https://www.grinddistrict.app/api/track?op=stats`, counts only: players active today, learners (a course passed), courses passed, certificates issued and players who came back on another day in the last seven. On 15 November: 9 learners, 26 courses passed, 18 certificates, 10 players back on a later day this week, 27 registered. On 28 November 2026, 09:42 WAT: 1,648 visitors, 95 registered, 48 learners, 90 lessons passed, 36 certificates.

---

## 18. Roadmap

### Future scope (not shipped)

- **Full offline lesson listening:** deliberately save supported lessons and listen without a connection. The existing offline safety reader and selected media packages do not constitute a complete offline narration library. Validate storage, interruption and disconnected playback on real phones before release.
- **Full-game VR/AR:** the limited Grind Immersion 3D arcade is not a full virtual- or augmented-reality edition. Keep browser-based 3D play as the default and validate device comfort and accessibility before expansion.

The dated phases below retain earlier design plans, not current release promises.

| Phase | When | What |
| --- | --- | --- |
| **Now** | Nov to 12 Dec 2026 | Live city, six worlds, careers, practice trading, homes, boutique, messages, Zahra's tour and voice, 14 languages, needs and mood, wallet and ledger, street shops and hospital, a town economy with player businesses, friendships, the Etiquette House, Raceway and District Cards, push and email alerts for messages, certificate NFTs (NEAR legacy certificates still show as Verified on NEAR). Since 28 Nov: the first-visit Learning Center card, instant lesson feedback with a free retry and a soft streak, the Chain Gallery, and a mint screen for Base, Arbitrum, OP Mainnet, Robinhood Chain, Polygon, BNB Chain, NEAR testnet and a Solana devnet certificate record. Since 15 Nov: a short exam graded on the server before any certificate mint, live learning numbers, a Learn-first menu, a NEAR top-up for in-game purchases (off until configured), the city opening in daytime and faster; luxury homes, the metro, Grind Park with its rides, zoo and golf, the airport with three cabins, the party jet and yacht, a trip to orbit, the four seasons and climate previews, the hotel and the mall. | Since 5 to 12 Dec: Base-only certificate minting, the Holders Room and nearby chat removed, the seasons system and Grind Pass removed, the new opening screen and 3D certificate, the airport hidden, McGrind merged with the Grind Café and its new menu and kitchen, and voice chat (see the 3.1 changelog).
| **Next** | Dec 2026 – Q1 2027 | Ask Zahra live on NEAR AI, then an AI companion you feed and dress, run on NEAR AI. Sign-in from any chain (NEAR Intents). Private, selective sharing of certificates on Midnight. Alerts for daily streaks and events. A conference host like Zahra and live events. Satellite map. More homes and cars. Gas-sponsored certificate mints. |
| **Then** | Q1 – Q2 2027 | Agents that help their owners play and earn rewards. Partner courses from Web3 projects with their own certificates. Guilds and team challenges. Creator tools for community lessons. |
| **Later** | H2 2027 | Mainnet credentials, verifiable by employers. Job board linking CVs to real Web3 roles. Seasonal cities. Governance of the course catalogue by holders. A token only after legal review (see section 20). |

---

## 19. Whitepaper (summary)

**Problem.** Millions want to work in Web3, but learning is scattered, scams are everywhere, and skills are hard to prove. Employers cannot tell who actually knows what.

**Solution.** A free game where learning happens by doing, inside a city that feels like a life, and every step leaves proof: a CV, certificates and on-chain credentials that unlock things.

**Proof of learning.** A course pass is graded in the game, issued as a certificate with a public page, and can be anchored on chain as a soulbound NFT. Because the game reads credentials back from the chain, they work as keys: verified marks, rooms, roles and, later, job applications.

**Agent economy.** Agents are citizens with limits. Over time they help their owners play, learn and earn; their activity is visible and capped so the economy stays fair.

**Economy.** Practice money teaches without risk. Real money only enters through optional top-ups for cosmetics and status, never for learning or proof.

**Principles.** Free to learn. Proof over points. No seed phrases, ever. Honest labels on everything that is simulated, testnet or self-attested.

---

## 20. Tokenomics (draft, not launched)

> **There is no Grind District token.** District Coin and Meme Token in the game are simulated practice assets with no value. This section is a draft for discussion only. It is not an offer, and any token would need legal review first.

**Purpose of a future token (working name $GRIND).** Reward verified learning and contribution, give holders a say in what is taught, and pay for on-chain actions (certificate mints, agent registration), without making learning pay-to-win.

| Allocation (draft) | Share | Notes |
| --- | --- | --- |
| Learn-and-contribute rewards | 40% | Released over years for verified passes, mentoring, community lessons; capped per person per week |
| Ecosystem and partners | 15% | Partner courses, grants, hackathons |
| Treasury | 15% | Run by holder governance |
| Team | 15% | 1-year cliff, 3-year vesting |
| Liquidity | 10% | Market making at launch |
| Advisors | 5% | 1-year cliff, 2-year vesting |

**Utility (draft).** Sponsor certificate mints and on-chain records; register and stake for AI agents (stake slashed for spam); vote on the course catalogue and events; premium cosmetics. **Never** required to learn, earn a certificate or build a CV.

**Anti-abuse.** Rewards only for verified progress, per-account weekly caps, agent rate limits, and no rewards for buying ranks.

---

## 21. Risks

| Risk | Mitigation |
| --- | --- |
| Players treat practice trading as advice | Clear labels, simulated prices, risk lessons before perps |
| Scams targeting players | World 2 first, no seed phrases, P2P trap scenarios, report and block in Messages |
| Low-end phones | Low graphics, capped pixel ratio, paused rendering behind panels |
| Farming rewards with bots | Rate limits, labelled agents, caps, verified progress only |
| Regulation of tokens | No token today; legal review before any launch |
| Gambling harm | No game of chance; the casino is a closed front with a gambling vs trading card and helplines |
| Pay to win | Boutique bundles are cosmetics, nothing random; learning, the CV and certificates stay free; a bought rank never skips a lesson |
| Progress on a new device | Needs, pass, season, makeup kit and wardrobe now travel with the account's save |
| A runaway economy | Residents can only spend their wages; one business at a time; catch-up after time away is capped at two hours |
| Collecting as gambling | Every card is earned or bought with its contents shown; no blind packs and no odds |

---

## 22. Solana token safety and market data

The Solana token safety desk teaches players how to evaluate trending and newly launched tokens using CoinGecko market data and read-only Solana mainnet checks. Practice trades use only in-game money.

| Feature | Where |
| --- | --- |
| Trade > Solana: trending and new Solana tokens, search by name or mint | `src/solDesk.ts`, `api/_cgSolana.ts` (`solPools`, `solSearch`) |
| A token's safety check: CoinGecko on-chain data (pool, liquidity lock, age, holders, honeypot, creator share) and the mint account read from Solana mainnet (mint and freeze authority, Token-2022 transfer fee and extensions), a 0-100 score and a verdict | `api/_cgSolana.ts` (`solTokenCheck`) |
| The swap receipt: pool fee, price impact on that pool, hidden transfer fee, today's network fee | `src/solDesk.ts` (`receipt`) |
| *Check a Solana token*, a lesson with a certificate; *Hidden swap fees* | `src/courses.ts` |
| Any coin on CoinGecko in Spot, Convert and Perps | `api/_coingecko.ts`, `src/anyCoin.ts`, `src/perps.ts` |
| The same check for AIs: `solana_long_tail`, `solana_token_check` | `api/_mcp.ts` |

| Criterion | Evidence |
| --- | --- |
| CoinGecko at the core | Every trending or new token list, price, pool and holder figure comes from CoinGecko's on-chain API; any-coin search, prices and charts from the core API; attribution wherever it shows |
| Solana at the core | The subject is trending and newly launched Solana tokens; each token's mint account is read from mainnet and shown with its slot; the network fee comes from mainnet priority fees |
| Impact | Beginners meet these tokens on social media first; here they learn to read one before buying, with no money at risk |
| Originality | A city game where the trading desk is also a lesson in reading chains: every red flag links to the lesson that explains it |
| Safety | Earned in-game cash only, read-only data, no wallet, no keys, no seed phrases |

--- | --- |
| Games With Real Economies | Residents with wallets and wages buy from a business the player owns and prices; needs fall, players earn by learning and jobs and spend at the shops, the boutique and the Grind Pass (section 10) |
| NFTs That Do Something | A soulbound certificate on `grinddistrict-cert.testnet` marks the course Verified on NEAR |
| Agent Economy | Agents join through a prompt as labelled robots that move, chat and earn under rate limits |
| Open Innovation | A free 3D city that teaches Web3 by living it, in 14 languages on a phone, where a passed lesson becomes a credential on NEAR that the world reads back |

| Criterion | Evidence |
| --- | --- |
| Technical implementation | Two Rust contracts on NEAR testnet with 33 passing unit tests; tokens #1 and #2 minted; the game reads them back with `cert_for`; type checks and logic tests in every build |
| Design | A phone-first 3D city with Low, Medium and High graphics, 14 languages, light and dark themes and a voiced guide |
| Impact | Free Web3 learning with scam awareness first, and proof an employer can check on chain |
| Originality | A life sim where a lesson leaves a soulbound credential that changes the world around you |
| Sustainability | A closed in-game economy with sources and sinks and a season pass; no token is needed to play |

---

## 23. Appendix

- **Play:** https://www.grinddistrict.app
- **Source:** https://github.com/0xzahra/Grind-district
- **Certificate NFT, NEAR testnet:** [`grinddistrict-cert.testnet`](https://testnet.nearblocks.io/address/grinddistrict-cert.testnet) (soulbound NEP-171)
- **Certificate NFT, Base:** [`0xBEC44b497b5D4696644A5ad581804476CB20808f`](https://basescan.org/address/0xBEC44b497b5D4696644A5ad581804476CB20808f) (soulbound ERC-721)
- **Certificate NFT, Arbitrum / OP Mainnet / Robinhood Chain / Polygon / BNB Chain:** [`0x6bC81E26832986d56B6e59c31599F3113971Ec33`](https://github.com/0xzahra/Grind-district/blob/main/docs/archive/multichain-router.md) (same Sourcify-verified `GrindCertificate` on each)
- **Certificate record, Solana devnet:** program [`6NJLLRRTkvEwijjSo62HHJF4trQowqJJLWDXxPdMB1Hd`](https://explorer.solana.com/address/6NJLLRRTkvEwijjSo62HHJF4trQowqJJLWDXxPdMB1Hd?cluster=devnet) (soulbound grind-cert account, not a token NFT)
- **Multichain router:** [`docs/archive/multichain-router.md`](archive/multichain-router.md)
- **Made by:** [Zahra](https://0xzahra.github.io)

---

## 24. Competitor research

Checked on 24 November 2026 from public pages. Several of these products are young and their own pages are the only
source, so numbers they quote are marked as unverified. The point of this section is what each one teaches us, not a
ranking.

| Product | What it is | What players get | What we take | What we avoid |
| --- | --- | --- | --- | --- |
| **Lagos Life** ([fan guide](https://lagoslifeguide.com/), [overview](https://blog.gosub.ng/lagos-life-game)) | Free browser life-sim set in Lagos, often compared to The Sims. Jobs, needs, travel between neighbourhoods, renting homes. One page claims more than 60 million visits and an expansion to Abuja and Port Harcourt (unverified). | A familiar local city and a daily routine. Free to start, optional purchases. | Proof that a free, local, no-download city life-sim can spread fast in Nigeria. Our city stays recognisably West African and opens in the browser with no install. | A life-sim with no outcome. Every hour in Grind District should leave something on the CV. |
| **CT Life** ([source](https://github.com/Horkays-Degen/ct-life)) | Multiplayer life-sim set in "Crypto Twitter": a random origin, then content, trading, building and networking. A 3D version targets the Solana Seeker phone. Its repositories describe play money with no real value, and later work adds on-chain escrow and a play-money casino. | Crypto culture as a game, social status, jokes. | Crypto culture is a strong hook, and play money keeps the stakes low. | Casino mechanics and prediction markets (owner's rule). Satire of the industry in place of teaching it. |
| **Web3 Life** ([site](https://playweb3.life/)) | Browser 3D crypto city: trade markets, build a career, buy a home, meet other players. | The same broad promise as ours: a crypto city in the browser. | Confirms the category exists; the difference has to be proof of learning, not the city itself. | Competing on city size or graphics alone. |
| **BaseCity** ([README](https://github.com/madebyshun/blocky-game)) | A shared voxel city on Base that grows from empty land: each token buy adds a builder, and the land expands in rings as residents arrive. | Watching a shared place grow because of what everyone did. | The living-city idea, without a token: the Graduation Garden at Campus grows a banner at each city-wide milestone of courses passed (1, 5, 10 ... 2,000). Growth is earned by learning, not bought. | Growth tied to buying a token. No token in this phase. |
| **Credly** ([what a badge is](https://support.credly.com/hc/en-us/articles/360021222071-What-is-a-badge), [Cisco FAQ](https://www.cisco.com/site/us/en/learn/training-certifications/certifications/digital-badges/credly-faq.html)) | The standard for professional digital badges. Each badge links to a verification page; it can be added to LinkedIn under Licenses & Certifications. | A credential employers can click and check. | Every certificate has its own public page and image, a one-tap share, and a CV page. Next: an "Add to LinkedIn" link that fills in the certificate's name, issuer and URL. | Badges that only show an image. Reviews note employers find verification confusing, so our page says plainly what was passed and how it was checked (a short server-graded exam). |
| **Coinbase learning rewards and quests** ([page](https://www.coinbase.com/learning-rewards), [quests](https://www.coinbase.com/wallet/quests)) | Short lessons and quizzes, paid in small amounts of a project's token, in some countries only; quests reward on-chain actions. | A few dollars for a few minutes. | Short lessons with a clear finish, and on-chain practice tasks after learning. | Paying people to click through quizzes: it attracts answer-sharing and leaves no skill. Our rewards are reputation and proof, never XP or points. |
| **Layer3, Galxe, RabbitHole** ([comparison](https://www.earnifyhub.com/blog/crypto/learn-to-earn-crypto-platforms-2026)) | Quest platforms: on-chain tasks, credentials, hopes of airdrops. | Lists of tasks across many apps. | Credentials that apps can read. | Farming for airdrops. Points are a score, never a promise, and the courses say so. |

**Where Grind District stands apart:** a free 3D city where the playing *is* the learning, and the result is a CV, a
résumé and certificates with public pages, plus practice trading with earned in-game cash only. None of the products
above combine a city with checked, shareable proof of what was learned.

**What this research changed in the build (24 November 2026):** the title line "Walk out with a CV, resume and
portfolio"; the first lesson leading straight to the certificate and the CV; certificate and CV views counted; the
Graduation Garden; Zahra's gestures while she talks; and tracking of where first sessions stop (`/stats.html`).

<p align="center"><img src="../public/brand/logo-new.png" alt="Grind District" width="220"></p>


### Dec 24 — verification candidate (not a live release)
See [verification gates](VERIFICATION-GATES-2026-12-24.md) for the credential, anonymous practice, phone-alert, dependency, and physical-device gates. No real checkout or mainnet issuance is activated.

### Dec 28 — approved Studio controls and Career Reality Lab

Cream stone skyline, natural public window lighting, four compact circular joystick actions, Metas in the expanded menu, Profile Settings gear, and slow-entry recovery. Career Reality Lab contains four fictional files and twelve evidence-based decisions, with explicit simulated practice; no wallet, real order, payment, credential or progression gate changes. EAS activation remains separate. Physical Android and signed-in credential issuance are separate verification gates.
