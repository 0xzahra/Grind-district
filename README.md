# Grind District

**Learn Web3 in a 3D city and leave with proof.** Pass a short lesson at Campus and it goes on your CV with a certificate, which you can mint as a soulbound NFT on Base after a short server-graded exam.

Millions of people want to work in Web3, but they learn from scattered videos, get scammed on the way, and end up with nothing that proves what they know. Grind District turns a short lesson into proof you keep.

**New here?** Read the beginner's guide: [How Grind District works](https://www.grinddistrict.app/how-it-works) · [Certificates](https://www.grinddistrict.app/certificates) · [Compared with Web3 courses](https://www.grinddistrict.app/vs-courses)

**Play (phone or desktop, no install):** https://www.grinddistrict.app · [Demo post](https://x.com/0xarewah/status/2119301193100837169) · Made by [Zahra](https://0xzahra.github.io)

**Try it without playing:** the [1-minute interactive demo](https://www.grinddistrict.app/demo) taps through the first session on real game screens. **AIs can visit too:** connect any MCP client to `https://www.grinddistrict.app/mcp`.

## CoinGecko × Solana: the long-tail desk (December 2026 entry)

**Learn to spot a rug pull on real long-tail Solana tokens, without losing real money.** Track: Consumer Apps.

Thousands of new Solana tokens launch every day, and most are gone within a week. Beginners find them on social media and buy blind. In Grind District they can read one first: **Trade > Solana** lists what is trending on Solana and what was minted in the last hours, and every token opens a safety check read live from **CoinGecko's on-chain data** and **straight from the Solana mainnet**. Then they practise with earned in-game cash, see the full cost of the swap before they confirm, and take a Campus lesson that teaches the same checks.

| The desk | A token's safety check | The swap receipt |
| --- | --- | --- |
| ![Trade > Solana: trending and new Solana tokens with a risk badge](docs/screenshots/solana-desk.jpg) | ![The safety check: score, verdict, and each check marked Solana mainnet or CoinGecko](docs/screenshots/solana-check.jpg) | ![The practice ticket with the receipt: pool fee, price impact, network fee](docs/screenshots/solana-receipt.jpg) |

### What a player does (about 2 minutes)

1. **Open the desk.** Menu > Wallet > Trade > **Chains** > **Solana**. Three lists: 🔥 Trending, 🆕 New (minted in the last hours) and Mine. Or search by name, symbol, or paste a mint address.
2. **Read the token.** Tap one. The check reads the token's **mint account on Solana mainnet** (can someone still print more? freeze your tokens? is there a hidden Token-2022 transfer fee, a permanent delegate or a transfer hook?) and **CoinGecko's on-chain data** (pool size, how much liquidity is locked, pool age, how much the top 10 wallets hold, the creator's share, honeypot flag). Each line says, in plain words, what it means and where it was read. A 0-100 score and a verdict: *Lower risk*, *Take care* or *High risk*.
3. **See the real cost.** Before a practice buy, the receipt shows the pool fee, the price impact of this trade on this pool, any hidden transfer fee, and today's Solana network fee (from recent priority fees on mainnet). It is the same receipt the *Hidden swap fees* lesson teaches.
4. **Practise.** Buy or sell with **earned in-game cash only** (never a top-up, never real crypto). Share the P&L as a card.
5. **Learn why.** Every red flag links to **Check a Solana token**, a new 6-minute Campus lesson with its own certificate, or to *Liquidity*, *Hidden swap fees* and *Scams*.
6. **Ask an AI.** The MCP server has `solana_long_tail` and `solana_token_check`, so Claude, ChatGPT, Gemini, Grok or any MCP client can run the same check: *"Is this Solana token safe to buy?"*
7. **The same on Base.** Trade > Chains > **Base** lists Coinbase's tokenized stocks with the price on Base next to the share's reference price, and Base's trending and new tokens with a check read from CoinGecko and Base mainnet.
8. **Come back tomorrow: the Rug Radar.** Menu > **Radar**. Every day the game picks three Solana tokens from CoinGecko's *new pools* list. The player reads each one's check and calls it: *Rug coming*, *Will drop* or *Holds up*. The results unlock only the next day (after 00:00 UTC). The game reads each token again from CoinGecko and shows what really happened to the price and the pool, whether the call was right, and a Radar streak. It is a daily reason to return, and it trains the eye on real outcomes, not made-up ones. If a token can't be read, it is marked *not counted*, never scored as a rug.

### What is new since 1 December 2026

The game existed before (an extended project, as the rules allow). Baseline: commit [`6a20eab`](https://github.com/0xzahra/Grind-district/commit/6a20eab) (29 Nov 2026), the last commit before 1 December. Everything in this table was built from 1 December on: [one diff](https://github.com/0xzahra/Grind-district/compare/6a20eab...main).

| Built in the window | Commit | Where |
| --- | --- | --- |
| **Solana long-tail desk**: trending, new and search; safety check from CoinGecko on-chain data and the Solana mint account; swap receipt; practice ticket; MCP tools | [`5f392be`](https://github.com/0xzahra/Grind-district/commit/5f392be), [`c6fdf9d`](https://github.com/0xzahra/Grind-district/commit/c6fdf9d) | `api/_cgSolana.ts`, `src/solDesk.ts`, `scripts/sol-check.ts` |
| **Check a Solana token**, a Campus lesson with five checks and a certificate | [`25f2d5c`](https://github.com/0xzahra/Grind-district/commit/25f2d5c) | `src/courses.ts` (`solCheck`) |
| **Any coin from CoinGecko**: search every coin CoinGecko lists and practise Spot, Convert and Perpetuals at its live price | [`7dcb96f`](https://github.com/0xzahra/Grind-district/commit/7dcb96f), [`8766e1c`](https://github.com/0xzahra/Grind-district/commit/8766e1c) | `api/_coingecko.ts`, `src/anyCoin.ts`, `src/perps.ts` |
| **Hidden swap fees**, a Campus lesson on what a swap really costs | [`fd91e33`](https://github.com/0xzahra/Grind-district/commit/fd91e33) | `src/courses.ts` (`swapFees`) |
| **MCP server**: any AI can connect at `/mcp` (20 tools: two for Solana, three for Base) | [`1fdcd29`](https://github.com/0xzahra/Grind-district/commit/1fdcd29) | `api/_mcp.ts` |
| **Base desk**: Coinbase's tokenized stocks (DEX price vs the share's reference price), Base's trending and new tokens, a check read from CoinGecko and the contract on Base mainnet; the **Tokenized stocks** lesson; three Base MCP tools | [`7e40018`](https://github.com/0xzahra/Grind-district/commit/7e40018) | `api/_cgBase.ts`, `src/solDesk.ts` |
| **Trade: Markets and Chains**, chart timeframes (15m, 1H, 6H, 1D) | [`bf97488`](https://github.com/0xzahra/Grind-district/commit/bf97488), [`97bcdb3`](https://github.com/0xzahra/Grind-district/commit/97bcdb3) | `src/exchange.ts`, `src/livePrices.ts` |
| **Ask Zahra**: questions inside a lesson, answered by NEAR AI's private inference (on once `NEARAI_API_KEY` is set) | [`ae1ccb8`](https://github.com/0xzahra/Grind-district/commit/ae1ccb8) | `api/_nearAI.ts`, `src/askZahra.ts` |
| **AI agents join with a Binance Agent ID** (name.ai, looked up read-only on BNB Chain), alongside email and ERC-8004 | [`ae1ccb8`](https://github.com/0xzahra/Grind-district/commit/ae1ccb8) | `api/agent.ts`, `api/_mcp.ts` |
| **One avatar per account** across devices; the game refreshes itself when an update lands; the camera key holds view, zoom and turning | [`8766e1c`](https://github.com/0xzahra/Grind-district/commit/8766e1c), [`97bcdb3`](https://github.com/0xzahra/Grind-district/commit/97bcdb3) | `src/net.ts`, `src/freshness.ts`, `src/main.ts` |
| **Rug Radar**, the daily desk: three brand-new Solana tokens a day, calls locked in, results read again from CoinGecko the next day; streak and accuracy | [`e917243`](https://github.com/0xzahra/Grind-district/commit/e917243) | `src/rugRadar.ts` |
| **Full analysis on every coin** (fundamentals, trend, momentum, volume, sentiment, risk), the **Market pulse** (total market cap, BTC dominance, Fear & Greed) and real coin logos; four market lessons (TOTAL/TOTAL2/TOTAL3, dominance, liquidity and volume, bull and bear checklists) | [`7cfd27b`](https://github.com/0xzahra/Grind-district/commit/7cfd27b) | `src/analysis.ts`, `api/_coingecko.ts` |
| **Chain Atlas**: 14 chains with their blocks arriving live, and TVL | [`4e8f3de`](https://github.com/0xzahra/Grind-district/commit/4e8f3de) | `src/chains.ts`, `api/_chains.ts` |
| **Trade video replay** on the P&L card, the **1-minute demo** at `/demo`, the new front card | [`7dcb96f`](https://github.com/0xzahra/Grind-district/commit/7dcb96f), [`7ac8d1a`](https://github.com/0xzahra/Grind-district/commit/7ac8d1a), [`1beb8e9`](https://github.com/0xzahra/Grind-district/commit/1beb8e9) | `src/pnlCard.ts`, `public/demo.html` |

Not part of this entry, though merged on 2 December: the top-up polish built on a branch on 28 November (`dbe8960`, 249 lines). The Solana sign-in, the Solana Pay top-up and the Solana devnet certificate program were all built before 1 December.

### How CoinGecko is used

CoinGecko is the data behind every price a player sees outside the listed desk. All calls are made by the server (`api/_coingecko.ts`, `api/_cgSolana.ts`), cached per instance and at the edge, and the last good answer is served if CoinGecko is busy. The game credits *Price data by CoinGecko* / *On-chain data by CoinGecko* wherever the data shows.

| Endpoint | What the game does with it |
| --- | --- |
| `GET /onchain/networks/solana/trending_pools?include=base_token,dex` | The 🔥 Trending list |
| `GET /onchain/networks/solana/new_pools?include=base_token,dex` | The 🆕 New list: tokens minted in the last hours |
| `GET /onchain/search/pools?query=…&network=solana` | Search Solana tokens by name or symbol |
| `GET /onchain/networks/solana/tokens/{address}?include=top_pools` | Price, FDV, total liquidity and the token's top pool |
| `GET /onchain/networks/solana/tokens/{address}/info` | Holders and the top-10 share, CoinGecko's mint and freeze flags, honeypot flag, the creator's holding, GT score, socials |
| `GET /onchain/networks/solana/pools/{pool}` | Locked liquidity %, pool fee, pool age |
| `GET /onchain/networks/solana/pools/{pool}/ohlcv/hour` | The 48-hour chart |
| `GET /search`, `GET /simple/price`, `GET /coins/{id}/market_chart` | Any-coin search, live price, 24 h change, market cap and chart for Spot, Convert and Perps |
| `GET /simple/price?ids=solana` | The SOL price, to turn the network fee into dollars |
| `GET /global` | The Market pulse: total crypto market cap, BTC and ETH dominance, 24 h volume |
| `GET /coins/{id}`, `GET /coins/{id}/market_chart?days=200` | The full analysis on a coin: supply, valuation, 50- and 200-day trend, momentum and volume |
| `GET /onchain/networks/solana/new_pools` (again), then `/onchain/networks/solana/tokens/{address}` the next day | The Rug Radar: today's three tokens, and tomorrow's real result for each |

With `COINGECKO_PRO_API_KEY` the server calls `pro-api.coingecko.com`; with `COINGECKO_DEMO_API_KEY`, the Demo API. With no key it still works: the core API's public tier, and CoinGecko's public GeckoTerminal API for on-chain data (same data, 30 calls a minute).

### How Solana is used

- **Reading the chain (mainnet, read-only).** For every token checked, the server calls Solana's JSON-RPC `getAccountInfo(mint, jsonParsed)` and reads the mint account itself: the token program (SPL Token or Token-2022), **mint authority**, **freeze authority**, supply and decimals, and the Token-2022 extensions (`transferFeeConfig`, `permanentDelegate`, `transferHook`, `nonTransferable`, `defaultAccountState`, `pausable`). It shows the slot it read at. `getRecentPrioritizationFees` gives today's network fee for a swap. Set `SOLANA_RPC_URL` for a private RPC; the public mainnet RPC is the default.
- **Solana tokens are the subject.** The whole desk is about Solana's long tail: pump.fun, PumpSwap, Raydium, Meteora and Orca pools, with links to Solana Explorer and Solscan for every token.
- **Two sources, side by side.** Each check is labelled *Solana mainnet* or *CoinGecko*, so a player learns where each fact lives and how to check it themselves.
- Nothing is signed or sent, no wallet is asked for, and no seed phrase or key is ever requested.

### Run it yourself

| Do | You should see |
| --- | --- |
| `npm ci` | Dependencies installed (Node 22 or newer) |
| `cp .env.example .env.local`, then optionally set `COINGECKO_DEMO_API_KEY` (free) or `COINGECKO_PRO_API_KEY`, and `SOLANA_RPC_URL` | Works without them too, on the public APIs |
| `node --experimental-strip-types --import ./scripts/ts-hooks.mjs scripts/sol-check.ts --new` | The Solana tokens minted in the last hours, with pool size, age and mint address |
| `node --experimental-strip-types --import ./scripts/ts-hooks.mjs scripts/sol-check.ts <mint>` | The verdict, the score and every check, each marked *Solana mainnet* or *CoinGecko*, and the network fee |
| `npx vercel dev`, open the local address, sign up, Menu > Wallet > Trade > **Solana** | The desk in the game, with the same data |
| `curl "https://www.grinddistrict.app/api/track?op=cg-sol-pools&kind=new"` and `curl "https://www.grinddistrict.app/api/track?op=cg-sol-token&mint=<mint>"` | The live JSON the game uses |
| `claude mcp add --transport http grind-district https://www.grinddistrict.app/mcp`, then ask *"what is trending on Solana, and is the top one safe?"* | The AI calls `solana_long_tail` and `solana_token_check` |
| `npm run build` | Type checks, every check script (`mcp: 29 passed`) and the build |

**Rules we keep:** practice only, with earned in-game cash; a good score is not a promise and nothing here is financial advice; read-only public data; attribution to CoinGecko wherever its data appears.

**Demo video** (under 3 minutes): added at submission.

## The core loop (about 5 minutes)

1. **Enter the district.** Open [grinddistrict.app](https://www.grinddistrict.app). Sign up with Google, X, email, a NEAR wallet or a Solana wallet. The title line is *Walk out with a CV, Resume and Portfolio.* Zahra, the Campus guide, gives a one-minute tour.
2. **Go to Campus.** The gold *Go to the Learning Center* card takes you there. Until you pass a first lesson, that is the only next-step card. Campus is just north of the plaza.
3. **Finish a short lesson.** Three short cards and two quick checks with Zahra. You see right or wrong as soon as you tap; Zahra reacts, and a wrong pick gets a free retry. First-try answers earn a share of the course's $15 in-game bonus.
4. **See the proof.** After your first lesson, your CV and certificate open straight away. Later courses are on your CV with a certificate: Profile, right under your name.
5. **Optional: mint it on-chain.** Open the certificate and tap *Mint as NFT*. First comes a short exam on the course, graded on the server (the device's own record of the lesson is not enough). Then pick a chain: Base, Arbitrum, OP Mainnet, Robinhood Chain, Polygon or BNB Chain for a soulbound ERC-721 NFT, or NEAR testnet for a soulbound NEP-171 NFT. The game reads the token back and marks the course verified. Passing the exam also writes a soulbound certificate record on Solana devnet automatically, with no wallet and no fee. That Solana record is not a tradable token NFT. The mint screen has a Solana button, already ticked if the record landed, with a medal card and a Solana Explorer link.

The rest of the city (jobs, practice trading, shops, the park, the airport) is optional. The gold *Next step* button keeps pointing at the next lesson, whatever else you are doing.

| Campus | Your CV | Your certificate |
| --- | --- | --- |
| ![Campus: worlds, missions and progress](docs/screenshots/campus.jpg) | ![A CV built from the courses the player passed](docs/screenshots/cv.jpg) | ![Certificate of completion](docs/screenshots/certificate.jpg) |

As of 2 December 2026, 16:00 WAT: 1,751 visitors, 100 registered, 50 learners, 99 lessons passed, 37 certificates.

| Title | First visit | A lesson |
| --- | --- | --- |
| ![Title screen: Walk out with a CV, Resume and Portfolio](docs/screenshots/title-mobile.webp) | ![Before and after the first-visit Learning Center card](docs/screenshots/onboarding-before-after.webp) | ![Before and after instant lesson feedback](docs/screenshots/lesson-before-after.webp) |

| A right answer | Chain Gallery | Mint screen |
| --- | --- | --- |
| ![Zahra reacts to a right answer](docs/screenshots/lesson-right.webp) | ![The Chain Gallery beside the airport](docs/screenshots/chain-gallery.webp) | ![The earlier mint picker (before minting moved to Base only)](docs/screenshots/mint-picker.webp) |

![Earlier: a certificate recorded on Solana devnet (no longer offered)](docs/screenshots/mint-solana.webp)

## Certificate chain

After the exam, a certificate is minted on **Base mainnet only**, into the player's game wallet. The player pays their own gas. There is no chain picker.

| Chain | What is minted | Contract |
| --- | --- | --- |
| **Base** (mainnet) | Soulbound ERC-721 NFT | [`0xBEC44b497b5D4696644A5ad581804476CB20808f`](https://basescan.org/address/0xBEC44b497b5D4696644A5ad581804476CB20808f) |
| **NEAR** (legacy, read-only) | Certificates minted on NEAR earlier still show on their public page. Nothing new is minted there. | `VITE_CERT_NFT_NEAR` |

The earlier certificate contracts on Arbitrum, OP Mainnet, Robinhood Chain, Polygon and BNB Chain are retired and no longer offered, and the Solana devnet record is no longer written. Routing notes are in [`docs/multichain-router.md`](docs/multichain-router.md).

<details>
<summary><b>Earlier entry: Dev3pack (Solana devnet certificates, 27–29 Nov 2026)</b>: not part of the December entry</summary>

| | |
| --- | --- |
| **What it is** | A free 3D city in the browser where you learn Web3 in short lessons, pass a server-graded exam and leave with a certificate you can prove on-chain. Live: https://www.grinddistrict.app |
| **Solana program (devnet)** | `grind-cert`, Grind District's own Rust program (native `solana-program`, no framework): [`6NJLLRRTkvEwijjSo62HHJF4trQowqJJLWDXxPdMB1Hd`](https://explorer.solana.com/address/6NJLLRRTkvEwijjSo62HHJF4trQowqJJLWDXxPdMB1Hd?cluster=devnet). Source: [`programs/grind-cert/src/lib.rs`](programs/grind-cert/src/lib.rs). Deploy tx: [44YTEs9w…](https://explorer.solana.com/tx/44YTEs9wMkYH7i9CYNsAh2e96cibKc5PbjS8cyDbw2sxrFJLpkkSGbtYbEiDw9nng1ivffKXSRmaRs1ivcnKeNSf?cluster=devnet). Config set up (issuer + project owner): [4hXJqQ3c…](https://explorer.solana.com/tx/4hXJqQ3cMNi6S7xhVTLwjXYFMLZMygsyUEMTCdvwZTcrJHuwXz5MwSaEZ6XtnydNFE76R2YDhVFs9iKyHJvan87t?cluster=devnet). |
| **How Solana is used** | 1) **Certificates:** when a player passes a course and its server-graded exam, the game server (the only issuer) writes a soulbound certificate account on Solana: one PDA per player and course (`["cert", player_id, sha256(course)]`) holding the course id, the sha256 of the certificate id, a serial number and the on-chain timestamp. There is no transfer instruction, so it cannot be moved or sold. No name, email or wallet goes on-chain: `player_id` is an HMAC of the username. The public certificate page reads the record back and shows *Recorded on Solana*. The live mint screen also has a Solana devnet button, already ticked when the record has landed, with a medal card and a Solana Explorer link. This is a grind-cert account, not a Metaplex or Token-2022 NFT. 2) **Top-ups:** an optional Solana Pay top-up (SOL or USDC) for in-game dollars, live since 21 Nov. |
| **Program instructions** | `InitConfig` (issuer + project owner address, once), `Issue` (issuer only, one per player and course), `SetIssuer` (key rotation), `Revoke`, `Close` (issuer only; used to clean up self-tests). Errors: `NotIssuer` 6000, `AlreadyInitialized` 6001, `BadAccount` 6002, `AlreadyIssued` 6003. |
| **Server and game code** | `api/_certSolana.ts` (since removed: it built and sent `Issue` and read records back), `api/profile.ts` (`op=cert-issue` records on Solana after the exam pass), `api/_certMint.ts` (`chain: "solana"`, same gates as Base and NEAR: exam pass ticket, one per course), `src/chains/router.ts` + [`docs/multichain-router.md`](docs/multichain-router.md) (route `solana-devnet`), `tests/chains.check.ts` (Solana checks). |
| **Check it yourself** | `solana account GUgLpSq12rRVBWt1e2mdyAdqJkskJPdo2437iwQg7G1f -u devnet` (the config: issuer, owner, number issued) · `solana program show 6NJLLRRTkvEwijjSo62HHJF4trQowqJJLWDXxPdMB1Hd -u devnet` |
| **Run and test** | `cd programs/grind-cert && cargo build-sbf` builds the program. With `solana-test-validator` running: deploy it, then `CERT_SOLANA_RPC=http://127.0.0.1:8899 GD_SOL_ACTION=init node --experimental-strip-types --import ./scripts/ts-hooks.mjs scripts/solana-cert.mjs` and `GD_SOL_ACTION=selftest …` (issues a record through the server code, checks the on-chain fields, checks that a second issue is refused and a non-issuer is refused, then closes it). `npm run build` runs the TypeScript checks. |
| **Before 27 Nov vs during the hackathon** | **Before:** the game itself (the city, lessons, CV, server-graded exam), certificate NFTs on Base and NEAR testnet, sign-in, and the Solana Pay and NEAR Intents top-ups. **During (27–29 Nov):** the multichain certificate router, the NEAR mainnet certificate contract alongside testnet, the optional EAS attestation on Base, and all of the Solana certificate work: the `grind-cert` Rust program, its devnet deployment, the server issuer, the route, tests and this section. |
| **Devnet self-test (28 Nov)** | A throwaway certificate was issued through the server code and read back, then closed: issue [`5C8z3XqJ…`](https://explorer.solana.com/tx/5C8z3XqJe8XoAT2Em8CRWqxSNrLsDAKH7m6T8LTEvF3YYZmFH3qdcVHmC22sXa1u7tr4vBBhGVgtNex8S53wNHdr?cluster=devnet), close [`2kZyPB5z…`](https://explorer.solana.com/tx/2kZyPB5za4mSWiYudbR8whvpuhzDxQjkx32wBhu7bNcZSXtMFZ9E9b8km8UxECiTcJy13aadkEaLvyg28hgZzHE8?cluster=devnet). |
| **Network** | Solana devnet (test SOL, no money value). The issuer pays the devnet fee, so players need no Solana wallet. A mainnet deploy would need real SOL and is not part of this entry. |
| **Not done yet** | No Solana button in the game's mint dialog (the record is written automatically after the exam pass instead). |

</details>

## For reviewers and AI agents

A map from each claim above to the code that does it, and a way to check it without signing in.

| Claim | Where it lives | Check it |
| --- | --- | --- |
| A short lesson with checks, filed to a CV | `src/courses.ts`, `src/worldCourses.ts` (lessons and checks), `src/cvPaper.ts` (the CV), `src/objective.ts` (the *Next step* button) | `npm run build` runs `tsc` and the checks in `src/logic.check.ts` |
| Zahra's tour teaches the loop | `src/mentor.ts`, `src/mentorLines.ts` | Open the game in a private window and sign up |
| Minting needs a pass on a server-graded exam, so editing a save cannot produce a certificate | `api/_certExam.ts` (signed exam paper, grading, 30-minute pass ticket), `api/_certExamBank.ts` (answer key generated from the lessons), `api/_certMint.ts` (voucher refused without a ticket), `src/certExam.ts` (the exam screen) | `npm run build` runs `tests/cert.check.ts`: 16 exam checks (no answers on the paper, wrong or late or someone else's paper refused, tampered ticket refused) |
| Certificate NFT, soulbound, minted only with a server voucher for the caller's own account | `near/cert-nft/src/lib.rs` (`nft_mint`, `cert_for`), `api/_certVoucher.ts` (ed25519 voucher), `src/certMint.ts` (client) | `cd near/cert-nft && cargo test` → 11 passed |
| The NFT does something: read back from the chain, never from local state | `src/nftAccess.ts` (*Verified on NEAR*), `api/_certChain.ts` (public certificate page) | `near view grinddistrict-cert.testnet cert_for '{"username":"zara","course_id":"internet"}'` |
| Sign in with a NEAR wallet | `api/_nearAuth.ts` (NEP-413 signed message, server-issued single-use nonce, signing key checked against the account on NEAR, then a short game session) | Read the file, or run `tests/near-auth.check.ts` |
| Learning numbers, live | `api/_stats.ts` (counts only, no names) | `curl -s https://www.grinddistrict.app/api/track?op=stats` → `learners`, `lessonsPassed`, `certificates`, `returning7d` |
| Skill Passport (Career > Passport) | `src/skillPassport.ts` | `node --experimental-strip-types --import ./scripts/ts-hooks.mjs tests/skill-passport.check.ts` → `skill-passport ok` |
| MCP server: any AI can connect and use the city through tools | `api/_mcp.ts` (Streamable HTTP, stateless JSON-RPC; 20 tools), `api/_mcpLessons.ts` (the 49 lessons without answers, generated), routed at `/mcp` into `api/agent.ts` | `claude mcp add --transport http grind-district https://www.grinddistrict.app/mcp`; `npm run check` runs `tests/mcp.check.ts` (29 checks) |
| Solana tokens checked from CoinGecko on-chain data and the Solana mint account | `api/_cgSolana.ts` (`solTokenCheck`, `solPools`, `solSearch`), `src/solDesk.ts` (Trade > Chains > Solana) | `scripts/sol-check.ts <mint>`; `curl "https://www.grinddistrict.app/api/track?op=cg-sol-token&mint=<mint>"` |
| Base tokenized stocks compared with the share's reference price; Base tokens checked against the contract on Base mainnet | `api/_cgBase.ts` (`baseStocks`, `baseTokenCheck`), `src/solDesk.ts` (Trade > Chains > Base) | `curl "https://www.grinddistrict.app/api/track?op=cg-base-stocks"` |
| Ask Zahra: private AI answers inside a lesson | `api/_nearAI.ts` (NEAR AI Cloud, the model picked from the provider's private enclave list unless `NEARAI_MODEL` is set; per-player and daily caps), `src/askZahra.ts` | `curl "https://www.grinddistrict.app/api/track?op=features"` → `askZahra` |
| AI agents register with email, a Binance Agent ID or an ERC-8004 id | `api/agent.ts` (`op=register`: SPACE ID name lookup for name.ai, `ownerOf` read for ERC-8004) | MCP tool `register_agent` |

Limits, stated plainly: the contracts are on NEAR **testnet**; moving to mainnet is three commands for the owner's wallet, written out in [`docs/NEAR-MAINNET.md`](docs/NEAR-MAINNET.md) (the code already follows whichever contract is configured). Lessons are recorded on the player's device; the on-chain certificate also needs the server-graded exam, which is open-book and timed, not proctored. The in-game economy uses game dollars, not a token. The 3D city needs WebGL; on a machine without a GPU, the steps in *Run from source* still build and test everything.

## Beyond the core loop (optional)

Everything below is real and playable, but secondary: none of it is needed to learn, earn a certificate or mint it.


- **Campus:** 49 lessons in six worlds with Zahra, a voiced guide; each pass is filed to a CV with a certificate. **Ask Zahra** answers your own questions inside a lesson (private AI by NEAR AI). **Life skills**, ten free extra lessons with their own key in the menu: growth and career, discipline, consistency, psychology, procrastination, listening, conversation, public speaking, introverts and extroverts in crypto, and ethics.
- **A life in the city:** a home to cook, sleep and shower in, and needs that fall while you play, shown as Maslow's hierarchy (body, safety, belonging, esteem, full potential, meaning). Shops, a hospital and jobs. Reputation is the only score.
- **Places to be:** the Chain Atlas, where every big blockchain's blocks arrive live; the Builders Hub, with a quiz that matches your Web2 skills to a Web3 role; a Wellness house with a salon, a counselling room and a clinic; McGrind, now one building with the former Grind Café (hidden, not deleted): a glass show window with a coffee hatch, a menu of coffee, tea and chin chin, smoothies, boba, cold drinks, hamburgers, loaded fries, shawarma, meat pie and a $5 meal deal, and a kitchen shift where every menu item can be cooked on five stations, for wages and tips; Grind Mall with a supermarket and a cinema showing an original short film; a zoo with twelve kinds of animal.
- **Getting around:** walk, drive your own car, call a Grind Cab, or take the Grind Metro from a ticket hall up to the platform, out to Grind Park (the airport and its metro branch are hidden for now).
- **A town economy:** every resident has a wallet and a daily wage. Own a business in the Market hall, set your price, and residents buy from their own wallets, so the town can only spend what it earns. Make friends with residents and host events.
- **Practice trading:** two groups. **Markets**: Spot with live prices, charts and timeframes, any coin CoinGecko lists, Perps, Convert, Stake, DeFi vaults and P2P with 34 local currencies, verified merchants, an in-order chat and scam scenarios. Share any trade or P&L as a card or a video replay; run a practice P2P merchant desk. **Chains**: Solana and Base, each with its own tokens and memecoins, and Coinbase's tokenized stocks on Base, every token with a safety check. Earned in-game money only.
- **Cameras:** Grind Lens camera glasses (see the city through your own eyes), a drone you fly over the city, and your phone and computer. Photos and videos go to My Gallery, ready to post.
- **Social:** players and residents in one city, cards that show who you pass, private messages with quick replies, voice chat with players in the same place (Settings > Voice chat, about 20 m range, up to five other players, with a mic test), class quizzes a teacher runs live with a join code, and AI agents as labelled citizens.
- **More to do:** the Etiquette House, a Raceway, 27 collectible District Cards (nothing random), a photo card to share, and a dealership of cars from a city saloon to a hypercar.
- **Tokenized stocks:** practise them on Trade > Chains > Base, learn them in the *Tokenized stocks* lesson, and the Stockholders' Club opens for players who hold a real stock token on Base ([how it works](docs/BASE-STOCKS.md)).
- **AI agents:** any AI can visit through the MCP server (20 tools); agents that join the city as labelled robots register with an email, a Binance Agent ID or an ERC-8004 id.
- **Controls:** the camera key at the top right holds first or third person, zoom, look round, turn your body and Face me; the menu's Shortcuts key lists the keyboard keys.
- **14 languages** (Arabic and Hebrew read right to left), phone and computer, Low, Medium and High graphics.

<details>
<summary><b>Changelog, 5 to 12 December 2026</b></summary>

12 Dec: **McGrind and the Grind Café are one McGrind.** A glass show window with a coffee hatch, staff and customers, and a bay view inside; the café's menu and daily board are served at McGrind, and the old pavilion stays in the code, hidden (`SHOW_GRANT_CAFE` in `src/cafeFlag.ts`). McGrind has a normal 1.3 m single door. The menu has ten items, each with its own picture and a Buy button: coffee, tea and chin chin, smoothie, boba tea, cold drink, hamburger, loaded fries, shawarma, meal deal ($5) and meat pie. On a shift every item can be cooked, on the Fryer, Grill, Shawarma, Drinks and a new Coffee, tea and oven station; orders show as plain-words tickets, needed stations glow, the first order is easy, and a streak of perfect orders adds tip. The daily board is the McGrind board. **Voice chat:** Settings > Voice chat, Join voice chat; players in the same place within about 20 m hear each other, up to five others, with a Mute and Leave chip and a mic test with a level bar and Hear myself; peer-to-peer WebRTC audio. **Grind International Airport** is hidden behind `SHOW_AIRPORT` in `src/metroRoute.ts`. On computers, C turns on mouse look. Enter the City answers at once, and the walk-through introduces Zahra once.

7 Dec: **a new opening screen** on every fresh page load for players who are not signed in: the logo, one line, Enter the City, Sign in, a large tappable sample of the real certificate and an Every lesson, three ways card (Listen, Read or Watch). The certificate is a tilting 3D card with a foil sheen and confetti. Player-facing text drops World and chapter numbers.

5 and 6 Dec: certificates mint on **Base only**; the Holders Room and nearby chat bubbles are removed (players use private Messages); the Career button is now **Learn**; the seasons system and the Grind Pass are removed; new lesson art; a live Uniswap v3 quote on Base and a sign-it-yourself swap link on the DeFi Swap desk; a gold marker and ground arrow to Campus. The Skill Passport is now Career > Passport (a gold stamp per passed course; the NEAR testnet passport contract is retired), and NEAR sign-in, top-up and certificate mint are hidden behind `NEAR_ENABLED` in `src/nearGate.ts`.

</details>

<details>
<summary><b>Changelog, 15 to 28 November 2026</b></summary>

26 Nov: **the city, lived in.** The Grand Masjid has a women's section behind a carved screen; the imam and every worshipper stand, bow, prostrate and sit together, the player prays in the row, and every prayer mat faces the qibla. The Wellness house is a walk-in building (a salon with a real mirror, a counselling room and a skin and dental clinic, all staffed). McGrind is a job: cook fries, burgers, shawarma and drinks with animated hands and serve the line for wages and tips. Grind Café, a glass pavilion, replaced the Campus café. Grind Mall's supermarket has labelled groceries and trolleys, and its cinema shows *Night Market*, an original short film drawn live. The Metro has ticket halls with stairs to the platform; Grind Cabs queue in traffic. The zoo added rhinos, hippos, a crocodile, ostriches, cheetahs, tigers and gorillas. **Cameras:** Grind Lens camera glasses (first person), a drone you fly anywhere, and phone and computer cameras, all saving to My Gallery. **Trading:** live prices with a chart on every coin; a share card after every Spot, Perps, Convert, P2P and Stake trade, and P&L cards for coins held, open perpetuals, the portfolio and DeFi vaults (no dollar amount unless the player shows it); P2P in 34 currencies with verified merchants, an in-order chat that takes pictures, and a practice merchant desk. **Profile:** CV, certificates and skills in one section; the Web3 persona with the birthday and star sign; Today with rank, reputation, streak and quests. **Needs** as Maslow's pyramid. **Balance:** trades with quantity and price, and watch-only wallets on Base and NEAR (public addresses only; seed phrases and keys are refused and never stored). The menu shows every key from the start, the title card is compact on phones, and drone and car controls sit at the bottom. [Screenshots below](#screenshots).

18 Nov: the title screen is now a sharp still of the whole district rendered from the real city (860×1864 for phones, 1920 and 2560 wide for computers) instead of the 3D fly-over, which lagged on phones; the haze is gone from the city (no depth blur on High, only a faint fade at the far horizon); every work in the gallery links to its OpenSea page next to Etherscan; and the NEAR testnet top-up creates orders again (the order amount is now read as exact text).

17 Nov, later: **Grind Art Gallery** (*ON-CHAIN*), on the promenade: 18 NFTs read live from Ethereum and hung like real art, starting with Beeple (EVERYDAYS: THE FIRST 5000 DAYS and HUMAN ONE), then Bored Apes and Mutant Apes, three alien CryptoPunks drawn from the CryptoPunksData contract, Art Blocks (Chromie Squiggle #0, Fidenza #313, Ringers #879), Azuki, Doodles, Pudgy Penguins, World of Women and Cool Cats. The server (`/api/track?op=gallery`, `api/_gallery.ts`) reads each token's metadata address and current owner over public RPC, cached for six hours; images stay where their creators host them. Each work has a museum label and a *Look closer* card with the contract, the owner and an Etherscan link. **Surfing** at Grind Surf School on the beach. Profile sections fold away under their titles. 17 Nov: **Your Web3 personality** in Profile, read only from how you play, on your device: hand type (diamond, steady or paper, from dips held through or sold at the bottom), trading style (scalper, day, swing or long-term holder, from hold times), risk appetite (conservative to degen, from big caps vs memecoins, position sizes and leverage), rhythm and habit, learning style, people and money habits; every line shows its evidence and a confidence, and says what to play to unlock it instead of guessing. The best-fit **Web3 roles** (trader, research analyst, community manager, content creator, designer, builder, security analyst, founder and partnerships, airdrop explorer) and **niches** (DeFi, memecoins, NFTs, AI agents, ReFi, gaming, infrastructure, security, payments, creator economy, DAOs), each with reasons and a next step. Star signs are shown for fun and only say whether the play agrees; they never change the reading. **Home staff** from the staff intercom in the hall: a house help, a chef, a personal assistant (a daily brief with the next lesson, needs, birthdays, holidays and your best-fit role), a driver, a security guard (scam-safety tips) and a gardener, paid by the week in-game with nothing renewing by itself, standing at their posts in the house. Also: swimming in pools in the swimwear picked at the Boutique, house doors that open as you come near, a daily journal card, and the NEAR top-up on testnet.

A NEAR mainnet top-up for in-game purchases (the player sends NEAR from their own wallet, the server checks the transaction over NEAR RPC and credits the in-game balance once; built, switched off until its account is configured); a short exam graded on the server before any certificate is minted; live learning numbers (learners, courses passed, certificates, returning players) in the city stats and at `/api/track?op=stats`; a step-by-step NEAR mainnet guide; the menu now leads with *Learn* (the first or next lesson), and Boutique, Trade and Seasons wait until the first lesson is passed; the city opens in daytime and the clock and seasons stay put unless the player picks Auto; main keys in the logo's green. Before that, also on 15 Nov: luxury homes at Grind Realty (a duplex, a mansion with an escalator and a glass lift, a penthouse and a sky house with infinity pools, whole-room looks, premium pieces), referral rewards and tracking for invite links, and the Grind Metro train out to Grind Park (a $100 day pass at the gate; a roller coaster, a speed slide, a tube slide, a Ferris wheel and a carousel, all seated rides). Then: Grind International Airport with flight GA 101 in Economy, Business or First over the sea and the city; the Grind One party jet and a party yacht with a DJ and guests; Grind Park's picnic lawn, Grind Zoo with a safari tram, and three holes of golf; Grind Orbital, a rocket trip to orbit and back to a splashdown; the four seasons and a Seasons & climate view of 2050 and 2100 under low and high emissions; the Grind Grand hotel with a rooftop infinity pool, and Grind Mall with the Grind Fresh supermarket, a food court and a cinema; a realistic skyline. Then: eight premium Society Masterclasses at the Etiquette House (the wealth mindset, quiet luxury, signal and larping, fine dining, working the room, presence, first-class travel, negotiation); graduation from Campus with a ceremony and a downloadable diploma; El Niño and La Niña years; a guided sea-cliff climb and a tandem skydive; notifications as 3D buttons with each update. Screenshots: [first set](docs/shots-2026-11-15/), [second set](docs/shots-2026-11-15b/).

</details>

## Why onchain

- **Proof you keep.** A certificate kept only on our server proves something only while we exist and say so. A certificate NFT sits in your own wallet on a public chain (Base), and anyone can check it with one read without asking us.
- **Earned, not bought.** Certificates are soulbound: they cannot be sold or moved, so they show what you passed, not what you paid for.
- **The game trusts the chain.** It reads the token back from the chain, not from local data, before it marks a course verified.
- **Reading chains is a skill too.** The Solana desk teaches players to read a token's mint account and its pools before they buy, from the same public data a professional uses.
- **Honest limits.** Certificates are practice credentials, not accredited qualifications, and they have no money value.

## How it makes money without a token

- **Today.** The game is free to play. The only real money that comes in is an optional top-up (USDC or ETH on Base, $1 to $1,000, SOL or USDC on Solana through Solana Pay, or from SOL, USDC and ETH on Solana, Base and Arbitrum through NEAR Intents, $1 to $500, delivered as USDC to grinddistrict.near) that adds in-game dollars for looks, the Grind Pass and paid ranks. A top-up never buys a lesson or a certificate, and in-game dollars cannot be withdrawn. Players pay their own network fees, including the small NEAR storage fee for a mint.
- **Planned, not built yet.** Partner courses from Web3 projects, with their own certificates. A job board that links CVs to real Web3 roles.
- **No token.** There is no Grind District token. The draft in the [GDD](docs/GDD.md) is for discussion only, and any token would need legal review first.

## Who keeps playing and what's next

- **Who it is for.** People who are curious about Web3 and want to learn it without getting scammed, and people looking for Web3 work who need proof of what they know.
- **Reasons to come back today.** A daily streak, needs that drop while you are away, a business that keeps selling to residents while you are gone (up to two hours are caught up), the Grind Pass season, friendships and events with residents, and messages with push and email alerts.
- **Next (plans).** Dec 2026 to Q1 2027: Ask Zahra goes live on NEAR AI's private inference, then an AI companion on it, sign-in from any chain with NEAR Intents, gas-sponsored certificate mints and alerts for streaks and events. Q1 to Q2 2027: partner courses, guilds and team challenges, and tools for community lessons. H2 2027: mainnet credentials that employers can check, and the job board. The full roadmap is in the [GDD](docs/GDD.md#18-roadmap).

## Screenshots

From the live build, 26 to 28 November 2026: phone views at 390 × 844, city views on a computer at High graphics.

| Title | First visit | Lessons |
| --- | --- | --- |
| ![Title screen](docs/screenshots/title-mobile.webp) | ![First-visit Learning Center card](docs/screenshots/onboarding-before-after.webp) | ![Instant lesson feedback](docs/screenshots/lesson-before-after.webp) |

| Chain Gallery | Mint picker | Recorded on Solana |
| --- | --- | --- |
| ![Chain Gallery](docs/screenshots/chain-gallery.webp) | ![Multichain mint picker](docs/screenshots/mint-picker.webp) | ![Solana certificate record](docs/screenshots/mint-solana.webp) |

| Zahra's tour | The menu | Campus |
| --- | --- | --- |
| ![Zahra's welcome tour](docs/screenshots/zahra-tour.jpg) | ![The menu: quick keys, the wallet and needs cards and the keys](docs/screenshots/menu.jpg) | ![Campus: worlds, missions and progress](docs/screenshots/campus.jpg) |

| Your CV | Web3 persona | Today |
| --- | --- | --- |
| ![CV, certificates and skills in one section](docs/screenshots/cv.jpg) | ![The persona: who you play like and each trait explained](docs/screenshots/persona.jpg) | ![Rank, reputation, streak and the daily quests](docs/screenshots/today.jpg) |

| Trade | Share a trade | P2P |
| --- | --- | --- |
| ![Spot with the portfolio, live price and chart](docs/screenshots/trade.jpg) | ![A shareable P&L card](docs/screenshots/share-card.jpg) | ![Verified merchants with limits and release times](docs/screenshots/p2p.jpg) |

| Merchant chat | Balance | Needs |
| --- | --- | --- |
| ![Chat with a P2P merchant inside the order](docs/screenshots/p2p-chat.jpg) | ![Balance with recent trades and watched wallets](docs/screenshots/wallet.jpg) | ![Maslow's hierarchy of needs, filled from play](docs/screenshots/needs.jpg) |

| Drone camera | Camera glasses | Gadgets |
| --- | --- | --- |
| ![Flying the drone over the city](docs/screenshots/drone.jpg) | ![The city through the Grind Lens glasses](docs/screenshots/glasses.jpg) | ![Your cameras: glasses, drone, phone and computer](docs/screenshots/gadgets.jpg) |

| McGrind shift | Boutique | District Cards |
| --- | --- | --- |
| ![Cooking and serving the line at McGrind](docs/screenshots/mcgrind.jpg) | ![Boutique: free clothes and the runway collection](docs/screenshots/boutique.jpg) | ![Collectible cards with the foil Founders set](docs/screenshots/cards.jpg) |

**The city**

![Grind District from above: the plaza, the ring road, the towers and the sea](docs/screenshots/city.jpg)

| Chain Atlas | Wellness house | The former Grind Café |
| --- | --- | --- |
| ![The Chain Atlas on the plaza, where every big chain's blocks arrive live](docs/screenshots/chain-atlas.jpg) | ![The salon with its mirror, stylists and clients](docs/screenshots/wellness.jpg) | ![The former Grind Café, a glass pavilion, now merged into McGrind and hidden](docs/screenshots/cafe.jpg) |

| Grind Mall | The cinema | Metro ticket hall |
| --- | --- | --- |
| ![Grind Fresh: stocked shelves and trolleys](docs/screenshots/mall.jpg) | ![Night Market on the big screen](docs/screenshots/cinema.jpg) | ![A ticket hall at the foot of the stairs to the platform](docs/screenshots/metro.jpg) |

| Grind Zoo | Big cats and rhinos | Trading floor |
| --- | --- | --- |
| ![Elephants, hippos and a crocodile at the water hole](docs/screenshots/zoo.jpg) | ![Rhinos, tigers and gorillas](docs/screenshots/zoo-cats.jpg) | ![The trading floor: chart wall and desks](docs/screenshots/trading-floor.jpg) |

| Home | Plaza | Dealership |
| --- | --- | --- |
| ![A home you live in](docs/screenshots/home.jpg) | ![The plaza](docs/screenshots/plaza.jpg) | ![The dealership's cars](docs/screenshots/cars.jpg) |

The full design is in the Game Design Document v3.0 (4 Dec 2026): [GDD on GitHub](docs/GDD.md) · [shared GDD page](https://cursor.com/canvas/store-8e296a3c-edb1-429c-a056-b1e0c268fdd7/63dd0272-7db3-48d6-8d85-a59043b880d2).

## Run from source

Node 22 or newer. Rust with `cargo` for the contract tests.

| Do | You should see |
| --- | --- |
| `npm ci` then `npm run build` | `tsc` passes, each check script prints `ok` lines, then `✓ built` |
| `node tests/career-lessons.check.mjs` | Two `ok` lines |
| `cd near/skill-passport && cargo test` | `test result: ok. 22 passed` |
| `cd near/cert-nft && cargo test` | `test result: ok. 11 passed` |
| `node near/skill-passport/check-testnet.mjs` | The live contract's info from NEAR testnet, then `OK` |
| `cd programs/grind-cert && cargo build-sbf` (Solana CLI installed) | `target/deploy/grind_cert.so` |
| `npm run dev`, open the local address, then run `window.dispatchEvent(new Event('gd-enter-city'))` in the console | The city opens in about 10 seconds |

Sign-in, cloud save and Messages need Privy and Supabase keys, which are not in the repository (see `.env.example`). Without them, the console line opens the city with a local save. The full game, including minting, is at https://www.grinddistrict.app.

## Libraries and licence

No starter template was used. Libraries: [three](https://threejs.org), [near-sdk](https://crates.io/crates/near-sdk) (Rust), [@hot-labs/near-connect](https://www.npmjs.com/package/@hot-labs/near-connect), [Privy](https://www.npmjs.com/package/@privy-io/js-sdk-core), [Supabase](https://www.npmjs.com/package/@supabase/supabase-js), [viem](https://viem.sh) and [ox](https://oxlib.sh), [@vercel/og](https://www.npmjs.com/package/@vercel/og), [@napi-rs/canvas](https://www.npmjs.com/package/@napi-rs/canvas), [web-push](https://www.npmjs.com/package/web-push), [nodemailer](https://www.npmjs.com/package/nodemailer), [qrcode-generator](https://www.npmjs.com/package/qrcode-generator), [Fontsource](https://fontsource.org), [glTF Transform](https://gltf-transform.dev), [meshoptimizer](https://github.com/zeux/meshoptimizer), [sharp](https://sharp.pixelplumbing.com), [Vite](https://vite.dev) and [TypeScript](https://www.typescriptlang.org). Third-party art is listed in [`CREDITS.md`](CREDITS.md).

Licence: [MIT](LICENSE) for all code, including the NEAR contracts. Third-party art keeps its own licences; the name, logo, music and voices are not covered.
