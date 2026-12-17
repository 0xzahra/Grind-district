# Grind District · 16 December 2026

## Scope

Production baseline `15ac89d1f7dd`, preview baseline `e740f7c75be2`. The game and API trees matched. The preview keeps its own deploy rule, release notes and documentation. Production rendering, the opening controls and guest route into Campus were observed in Chromium. Catalogue entries below are from those source trees. A route in the catalogue does not establish a successful live transaction or a playthrough of every activity.

## Already built

- **The Internet** — What the internet is · What money is · Web 1, Web 2, Web 3
- **The Scam That Taught Me** — Red flags everywhere · P2P and OTC sharks · Spotting scams & rug pulls · The scam inbox · Wallet safety & seed phrases · Custody · Reading a block explorer (Basescan) · Check a Solana token · Reading a transfer
- **Blockchain Basics** — What a blockchain is · Decentralised, secure, transparent · Types of blockchain · Bitcoin to today · The trilemma tightrope
- **Layers and Uses** — Layers 0, 1, 2 and 3 · Run a tiny town: Web3 apps · Real-world use cases · The right tool · Intro to DeFi · Liquidity pools · Hidden swap fees · Tokenized stocks · Stablecoins · NFT basics · DAOs & governance · Carbon claims
- **The Earning Map** — Three ways in: Money, Skills, Time · Your Web2 skill, your Web3 job · Time paths · Money paths and risk sizing · Builder paths · Draw your path · Community management in Web3 · Content & threads that grow · Airdrops · Staking · Building · Agents · TOTAL, TOTAL2, TOTAL3 and dominance · Volume, liquidity and liquidation maps · Analyse a coin top-down · Bull or bear: risk and your head · Quantum, AI and your keys
- **Your Career** — Spot trading · Risk sizing · Memecoins

Side paths include Marketing & Selling, the Campus Challenge and Growth and Career, Discipline, Consistency, Psychology of the Mind, Beating Procrastination, Listening, Conversation, Public Speaking, Introvert, Extrovert, Ambivert, High Class and Ethics.

Language picker at baseline — English (US), English (UK), العربية, עברית, 中文, Español, Hausa, Kiswahili, 日本語, 한국어, Türkçe, Français, Português, हिन्दी, Yorùbá.

- `src/worlds.ts`, `src/courses.ts` and `src/lifeLessons.ts` drive the catalogue. Internet and Earning Map start open. Completing a topic normally opens the next, existing progress stays accessible and Career needs the first five. Final checks require topic missions. The retired sorting test is excluded.
- `src/lessonLinks.ts` connects lessons with Spot, Perps, Convert, Stake, DeFi, P2P, Solana and Base. Other destinations include Chain Atlas, Rug Radar, Role finder, Career, Bounty board, My CV, Carbon desk, AI agents, Etiquette, Conference, Wellness, Tax desk and Gym. The player combines captions, recorded narration and animation. Group practice uses the existing Campus session.
- `src/entry.ts`, `src/music.ts` and `src/playControls.ts` already support light and dark menus and pausing the same song. The opening uses a still. The city uses Three.js. Rank and reputation stay intact.

## Partly built at baseline

- High priority. `src/certs.ts` disabled the guest prompt. `src/login.ts` selected the target account slot before `src/state.ts` could detect guest work. Check fresh signup and existing-account isolation separately. Server grading and embedded Base wallets already exist. NEAR records are historical.
- High priority. `src/studioVideo.ts` could export incomplete narration. Decode saved files and compare every segment with its source. The old screenshot tour in `public/demo.html` showed retired navigation.
- `src/mentor.ts` provides the tour and `src/ui.ts` supplies lesson help. Activity-specific guidance, practical assessment and more languages need work.
- `api/_mcp.ts` and `api/agent.ts` provide agent tools. Listing tools alone cannot establish multiplayer persistence. Use isolated identities for state-changing integration tests.

## Missing or unverified at baseline

Uniform practical labs, Igbo and Fulfulde UI, a documented independent first-time user test and a confirmed isolated preview database were missing or unverified. The product has no basis for a profit promise. The analysis helper should use transparent simulations and show its assumptions.

## Compliance review

This is a code review. Jurisdiction, vendor settings and formal registration require confirmation outside the repo.

| Concern | Evidence | Action |
|---|---|---|
| Age and children | `src/playControls.ts`, `src/boot.ts`, `src/menu.ts`, `src/login.ts`, `api/claim-username.ts`. The path picker separates Junior and Teen from the adult city. Device preferences cannot prove age or parental consent. | Audit every direct signup, restrict collection before age selection and obtain verifiable parental consent where required. Keep birthdays out of analytics. |
| Fonts | `src/certs.ts`, `src/boot.ts`, `index.html` and local styles use bundled fonts. No Google Fonts stylesheet or font host found in surveyed app pages. | Retain self-hosting and check third-party login widgets separately. |
| Session replay | `src/journey.ts`, `src/track.ts`, `api/_funnel.ts` report events. No replay SDK or keystroke recorder identified. | Keep free text and inputs out of events. Check hosted scripts and consent settings before enabling replay. |
| Promotional email | `api/_notify.ts` and `api/messages.ts` have update preferences and signed email-off links. A postal footer was missing. | Require a valid public business postal address before sending promotional updates and reminders. Test opt-out delivery with a controlled mailbox. |
| Renewal | `src/topupRails.ts`, `src/economy.ts` show one-time purchases. No recurring checkout identified. | Before recurring billing, disclose price, cadence, cancellation and obtain affirmative consent. Review external checkout settings. |
| User uploads | `api/_dmMedia.ts`, `api/messages.ts` allow media. No published DMCA agent or complete takedown process found in these surfaces. | Verify registration externally, publish a designated contact and document intake, takedown, counter-notice, restoration and repeat-infringer handling before claiming safe harbor. |

## Measurement

Use the existing first-session funnel and separate visitors, signed-in accounts, course starters, completers, returning players, CV views, issued records, mint events and contract supply. Opening a payment screen does not establish a purchase. The founder reported repeated age prompts and missing audio. Neither graphics feedback nor automated browser tests establish comprehension. No participant interviews or new conversion figures are asserted here.

## Preview reconciliation · 17 December 2026

Commit `ff2eb99` already added an illustrated control rehearsal, a Life Skills clip about play-to-earn pressure, starter Igbo and Nigerian Fulfulde, Swahili onboarding strings, in-context Zahra tips, an expanded Stats view and updates to the MCP guide. Preserve those changes. The 14-language count excludes the two opt-in translations pending native review. The later preview adds controls and lesson tools coverage. English fallback remains for untranslated lessons.

The marketing guard in `api/_notify.ts` requires a configured `MARKETING_POSTAL_ADDRESS` in addition to existing consent. This must be a valid public business mailing address. No address was supplied or configured as part of this change. Message alerts remain separate.
