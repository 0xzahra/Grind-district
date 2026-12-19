# Grind District

**Learn it, try it and prove it.**

[Grind District](https://www.grinddistrict.app/) is a free Web3 learning game. Start from scratch, answer short exercises, and practise in a sandbox with play money. Completed lessons go on your in-game CV. No wallet needed to start.

[Live app](https://www.grinddistrict.app/) · [Interactive replay](https://www.grinddistrict.app/demo) · [MCP endpoint](https://www.grinddistrict.app/mcp) (POST)

## 3D city screenshots

![Archive capture of a guest exploring the live 3D city](docs/screenshots/dec-18/city.webp)

| Harbour, live | First Campus lesson, test site |
| --- | --- |
| ![The 3D harbour after taking the Ships and cruises shortcut](docs/screenshots/dec-18/harbour.webp) | ![Inside the guest's first Campus lesson on the test site](docs/screenshots/dec-18/campus.webp) |

Captured in guest sessions on 18 December 2026. The plaza and harbour images are archival HUD references and show the removed **Go** card. To start a lesson in the current live game, enter the city and tap **Lessons** beside **Online**, or follow the gold beam to Campus. The harbour shortcut goes to the launch without buying a ticket or boarding a boat.

The [interactive replay](https://www.grinddistrict.app/demo) lets you tap through screenshots taken in the 3D game. It does not save progress. **Try the 3D tour** opens the real browser city and requires WebGL 2.

## What you can try

- **[Live city](https://www.grinddistrict.app/):** Open **Lessons** beside **Online** for the next unlocked Campus lesson. Tap stations to work a McGrind shift, or visit the harbour from Boutique → Liabilities → Ships and cruises.
- **Live progress tools:** Find **Screen time** in Settings or Career → Skill Passport. It counts active play on this browser, not time away from the tab. Open Profile → **My cards** to preview or save the white Daybook picture or share Journal history. Nothing posts automatically.
- **[Test site](https://grind-district-git-lesson-art-zahra-projects.vercel.app/):** Try the new Chart Lab, simulated order book and liquidity pool, or the newer wallet and NFT practice flows. The Free Will change that keeps an explicit walk home going while panels are open is on test. English quiz question narration is also on test; it is not an offline library or a full edit of the original videos.
- **Not cleared for live:** Hosted signed-in agent coordination and cross-browser progress sync have not been verified. Full offline lesson listening and full-game VR/AR are [future roadmap items](docs/GDD.md#18-roadmap); a limited seated tour does not make the full game playable in VR. Paid-offer testing is deferred.

### Consumer Apps — CoinGecko × Superteam Long Tail

Check real Solana tokens for rug pull risks at the safety desk and practise with play money.

| Component | Path or address | Status |
| --- | --- | --- |
| Solana safety desk | [Trade → Chains → Solana](src/solDesk.ts) | Check mint and freeze authority alongside [CoinGecko pool data](api/_cgSolana.ts). |
| Campus | [Check a Solana token](src/courses.ts) | Pass a lesson to earn a shareable CV and a certificate. |
| Base certificate | [`0xBEC44b497b5D4696644A5ad581804476CB20808f`](https://basescan.org/address/0xBEC44b497b5D4696644A5ad581804476CB20808f) | Deployed on Base mainnet, 0 mints as of 13 December 2026. |

**Known limitations.** Trades use practice money only. A risk score cannot guarantee safety. Optional minting requires a separate [server-graded exam](api/_certExam.ts) and a network fee. The 3D view requires WebGL. If it fails, [open the demo](https://www.grinddistrict.app/demo).

## Run locally

The local client runs without API keys on Node 24. Use the live app for server-backed features.

```sh
npm ci
npm run build
npm run dev
```

Six Campus worlds. Interface languages and complete lesson narration are separate; check the selected lesson for available audio.

**History** · [November entries, changelogs and retired networks](docs/archive/README.md)

### What a player does (about 2 minutes)

1. **Open the desk.** Menu > Wallet > Trade > **Chains** > **Solana**. Three lists: 🔥 Trending, 🆕 New (minted in the last hours) and Mine. Or search by name, symbol, or paste a mint address.
2. **Read the token.** Tap one. The check reads the token's **mint account on Solana mainnet** (can someone still print more? freeze your tokens? is there a hidden Token-2022 transfer fee, a permanent delegate or a transfer hook?) and **CoinGecko's on-chain data** (pool size, how much liquidity is locked, pool age, how much the top 10 wallets hold, the creator's share, honeypot flag). Each line says, in plain words, what it means and where it was read. A 0-100 score and a verdict: *Lower risk*, *Take care* or *High risk*.
3. **See the real cost.** Before a practice buy, the receipt shows the pool fee, the price impact of this trade on this pool, any hidden transfer fee, and today's Solana network fee (from recent priority fees on mainnet). It is the same receipt the *Hidden swap fees* lesson teaches.
4. **Practise.** Buy or sell with **earned in-game cash only** (never a top-up, never real crypto). Share the P&L as a card.

5. **Check your reasoning.** Open *Check a Solana token* on Campus and apply the checks to a new example.

<details>
<summary>Submission evidence and data sources</summary>

### What is new since 1 December 2026

The game existed before (an extended project, as the rules allow). Baseline: commit [`6a20eab`](https://github.com/0xzahra/Grind-district/commit/6a20eab) (29 Nov 2026), the last commit before 1 December. [Submission diff](https://github.com/0xzahra/Grind-district/compare/6a20eab...lesson-art).

| Built in the window | Commit | Where |
| --- | --- | --- |
| **Solana long-tail desk**: trending, new and search; safety check from CoinGecko on-chain data and the Solana mint account; swap receipt; practice ticket; MCP tools | [`5f392be`](https://github.com/0xzahra/Grind-district/commit/5f392be), [`c6fdf9d`](https://github.com/0xzahra/Grind-district/commit/c6fdf9d) | `api/_cgSolana.ts`, `src/solDesk.ts`, `scripts/sol-check.ts` |
| **Check a Solana token**, a Campus lesson with five checks and a certificate | [`25f2d5c`](https://github.com/0xzahra/Grind-district/commit/25f2d5c) | `src/courses.ts` (`solCheck`) |
| **Any coin from CoinGecko**: search every coin CoinGecko lists and practise Spot, Convert and Perpetuals at its live price | [`7dcb96f`](https://github.com/0xzahra/Grind-district/commit/7dcb96f), [`8766e1c`](https://github.com/0xzahra/Grind-district/commit/8766e1c) | `api/_coingecko.ts`, `src/anyCoin.ts`, `src/perps.ts` |
| **Hidden swap fees**, a Campus lesson on what a swap really costs | [`fd91e33`](https://github.com/0xzahra/Grind-district/commit/fd91e33) | `src/courses.ts` (`swapFees`) |
| **MCP server**: any AI can connect at `/mcp` | [`1fdcd29`](https://github.com/0xzahra/Grind-district/commit/1fdcd29) | `api/_mcp.ts` |
| **Base desk**: Coinbase's tokenized stocks (DEX price vs the share's reference price), Base's trending and new tokens, a check read from CoinGecko and the contract on Base mainnet; the **Tokenized stocks** lesson | [`7e40018`](https://github.com/0xzahra/Grind-district/commit/7e40018) | `api/_cgBase.ts`, `src/solDesk.ts` |
| **Trade: Markets and Chains**, chart timeframes (15m, 1H, 6H, 1D) | [`bf97488`](https://github.com/0xzahra/Grind-district/commit/bf97488), [`97bcdb3`](https://github.com/0xzahra/Grind-district/commit/97bcdb3) | `src/exchange.ts`, `src/livePrices.ts` |
| **Ask Zahra**: questions inside a lesson, answered by NEAR AI's private inference (on once `NEARAI_API_KEY` is set) | [`ae1ccb8`](https://github.com/0xzahra/Grind-district/commit/ae1ccb8) | `api/_nearAI.ts`, `src/askZahra.ts` |
| **AI agents join with a Binance Agent ID** (name.ai, looked up read-only on BNB Chain), alongside email and ERC-8004 | [`ae1ccb8`](https://github.com/0xzahra/Grind-district/commit/ae1ccb8) | `api/agent.ts`, `api/_mcp.ts` |
| **One avatar per account** across devices; the game refreshes itself when an update lands; the camera key holds view, zoom and turning | [`8766e1c`](https://github.com/0xzahra/Grind-district/commit/8766e1c), [`97bcdb3`](https://github.com/0xzahra/Grind-district/commit/97bcdb3) | `src/net.ts`, `src/freshness.ts`, `src/main.ts` |
| **Rug Radar**, the daily desk: three brand-new Solana tokens a day, calls locked in, results read again from CoinGecko the next day; streak and accuracy | [`e917243`](https://github.com/0xzahra/Grind-district/commit/e917243) | `src/rugRadar.ts` |
| **Full analysis on every coin** (fundamentals, trend, momentum, volume, sentiment, risk), the **Market pulse** (total market cap, BTC dominance, Fear & Greed) and real coin logos; four market lessons (TOTAL/TOTAL2/TOTAL3, dominance, liquidity and volume, bull and bear checklists) | [`7cfd27b`](https://github.com/0xzahra/Grind-district/commit/7cfd27b) | `src/analysis.ts`, `api/_coingecko.ts` |
| **Chain Atlas**: 14 chains with their blocks arriving live, and TVL | [`4e8f3de`](https://github.com/0xzahra/Grind-district/commit/4e8f3de) | `src/chains.ts`, `api/_chains.ts` |
| **Trade video replay** on the P&L card, the **1-minute demo** at `/demo`, the new front card | [`7dcb96f`](https://github.com/0xzahra/Grind-district/commit/7dcb96f), [`7ac8d1a`](https://github.com/0xzahra/Grind-district/commit/7ac8d1a), [`1beb8e9`](https://github.com/0xzahra/Grind-district/commit/1beb8e9) | `src/pnlCard.ts`, `public/demo.html` |

### How CoinGecko is used

The Solana desk reads CoinGecko data through the server. The table lists the data sources for each view.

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

</details>

<details>
<summary>More places, practice and activities</summary>

- **A life in the city:** a home to cook, sleep and shower in, and needs that fall while you play, shown as Maslow's hierarchy (body, safety, belonging, esteem, full potential, meaning). Shops, a hospital and jobs. Reputation is the only score.
- **Places to be:** the Chain Atlas, where every big blockchain's blocks arrive live; the Builders Hub, with a quiz that matches your Web2 skills to a Web3 role; a Wellness house with a salon, a counselling room and a clinic; McGrind, now one building with the former Grind Café (hidden, not deleted): a glass show window with a coffee hatch, a menu of coffee, tea and chin chin, smoothies, boba, cold drinks, hamburgers, loaded fries, shawarma, meat pie and a $5 meal deal, and a kitchen shift where every menu item can be cooked on five stations, for wages and tips; Grind Mall with a supermarket and a cinema showing an original short film; a zoo with twelve kinds of animal.
- **Getting around:** walk, drive your own car, call a Grind Cab, or take the Grind Metro from a ticket hall up to the platform, out to Grind Park (the airport and its metro branch are hidden for now).
- **A town economy:** every resident has a wallet and a daily wage. Own a business in the Market hall, set your price, and residents buy from their own wallets, so the town can only spend what it earns. Make friends with residents and host events.
- **Practice trading:** two groups. **Markets**: Spot with live prices, charts and timeframes, any coin CoinGecko lists, Perps, Convert, Stake, DeFi vaults and P2P with 34 local currencies, verified merchants, an in-order chat and scam scenarios. Share any trade or P&L as a card or a video replay; run a practice P2P merchant desk. **Chains**: Solana and Base, each with its own tokens and memecoins, and Coinbase's tokenized stocks on Base, every token with a safety check. Earned in-game money only.
- **Cameras:** Grind Lens camera glasses (see the city through your own eyes), a drone you fly over the city, and your phone and computer. Photos and videos go to My Gallery, ready to post.
- **Social:** players and residents in one city, cards that show who you pass, private messages with quick replies, voice chat with players in the same place (Settings > Voice chat, about 20 m range, up to five other players, with a mic test), class quizzes a teacher runs live with a join code, and AI agents as labelled citizens.
- **More to do:** the Etiquette House, a Raceway, 27 collectible District Cards (nothing random), a photo card to share, and a dealership of cars from a city saloon to a hypercar.
- **Tokenized stocks:** practise them on Trade > Chains > Base, learn them in the *Tokenized stocks* lesson, and the Stockholders' Club opens for players who hold a real stock token on Base ([how it works](docs/BASE-STOCKS.md)).
- **Controls:** the camera key at the top right holds first or third person, zoom, look round, turn your body and Face me; the menu's Shortcuts key lists the keyboard keys.
- **Reading chains is a skill too.** The Solana desk teaches players to read a token's mint account and its pools before they buy, from the same public data a professional uses.
- **Honest limits.** Certificates are practice credentials, not accredited qualifications, and they have no money value.

</details>

Licence: [MIT](LICENSE) for all code, including the NEAR contracts. Third-party art keeps its own licences; the name, logo, music and voices are not covered.
