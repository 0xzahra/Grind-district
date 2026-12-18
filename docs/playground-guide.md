# GDD addendum · Campus mentor and Playground (test branch)

## Entering practice
- Open the control centre → Learn & live → Playground. A guest can choose a practice desk without opening a lesson or creating an account.
- Learn, Campus, Trade and supported activity desks also have a visible Playground button by Zahra. These begin with a relevant simulation. The selector at the top of a standalone lab changes labs without changing a course.
- The course check stays bound to its own exercise. Standalone runs cannot unlock a certificate, award currency or mark a course as passed. An existing pass is not invalidated.

## Practice directory
Trading & DeFi contains Chart Lab, token research, venue and liquidity exercises, and a **Spot, perps and P2P** menu. Spot and leveraged perps open the existing city play-money desks; previewing the desk is not an order. P2P quotes are a separate cost-and-settlement exercise. Career planning belongs to Builder Hub and its lesson; the generic Playground directory no longer duplicates it. Existing Campus course checks retain their IDs and grading.

- **Wallets · hot and cold:** inspect an incoming payment, send demo credits, connect a sample app, approve a cap, disconnect and revoke independently. For the hardware device exercise, inspect the sample kit, verify the amount and destination on the offline display, and return a simulated approval. Never enter recovery words.
- **NFT marketplace** lets players inspect three supplied pieces, buy with a session-only budget and set or cancel an asking price in their inventory. Listing is not a sale. **Creator launchpad** is a separate workshop for artwork, collection settings, royalties and a mock mint.
- **Token creation & tokenomics** covers allocations and a fee preview before a simulated mint. **DAO governance** covers voters, quorum and delegation separately. The launchpad template lets you set supply and per-issue caps and community allocation, inspect corresponding Solidity or Rust rules, and test successful and rejected issues. These are rule excerpts and local simulations, not deployments.
- **Contracts & transaction builder:** inspect a sample Solidity function, change the value, encode one unsigned integer and check EVM destination + calldata. Switch to Solana to compare a Rust parser and one tagged, little-endian instruction. Technical mode shows the code. No RPC, signing, balance write or contract deployment takes place. The EVM exercise follows the [Solidity ABI specification](https://docs.soliditylang.org/en/latest/abi-spec.html); the Solana fixture uses program-defined bytes as described in the [Solana instruction guide](https://solana.com/developers/docs/core/instructions).

## Interacting
- Every new run starts in Non-technical. Drag the slider and see the result. Switch to Technical to enter a whole number and inspect the formula. Both views use the same plan, safeguard and grading model.
- An incomplete plan now highlights the relevant control and displays a retry message. Explain this step works locally. Optional comparisons only illustrate different outcomes. They do not change the graded inputs.
- A successful standalone plan can be replayed or changed to another lab. The graded route returns the original attempt to Campus for its normal completion checks.

## Guide and audio
- Zahra stays visible in the supported Campus path, non-Junior lesson player, activity desks and all nine labs. Her avatar toggles advice. On a lesson, her help opens inline and pauses the clip rather than covering the screen. Decision prompts can play a cue while the lesson clip is stopped.
- Voice follows the game's existing voices and lesson sound settings. Guide Mute affects the guide in this session, not all game audio. Captions remain visible. Only a deliberate user gesture starts playback.
- The 34 added English lines use the same synthetic narrator as existing clips. This is authored guidance linked to actions, not a recording of a person, a microphone, an always-on AI service or a stream of private input. The optional online explanation is separate and remains feature-gated.
- Safety questions are local, optional and ungraded. A hidden or closed panel releases its own cue; a different character's current speech is not deliberately interrupted on exit.

## Recheck
Run the project build, tests/practice.check.ts, tests/lab-scenarios.check.ts and tests/mentor-browser.check.cjs. On the preview verify the control-centre button and the Learn and Wallet → Trade entrances using a guest. Confirm a technical edit persists on switching to Non-technical, an invalid entry cannot pass, and guide mute, replay and close work without the optional assistant. Check mobile hardware speakers separately from emulation.

### Trading & DeFi: chart and pool exercises

Open Playground → Trading & DeFi → Open Chart Lab, or choose Chart Lab or YTD practice in the regular Trading screen. These buttons open a separate synthetic practice tape, not longer Coinbase price history. The date range chooses how much of the fictional tape to show; the interval chooses the UTC time in each candle. On mobile swipe the single timeframe strip from 1m through 1M and YTD. 1M uses one UTC calendar month per candle; the YTD shortcut instead shows the range since January 1 of the replay year, grouped into weekly candles. The date picker also separates one calendar month from a four-week window. Pinch or use the zoom buttons to change the number of bars; drag or use the arrows to pan without changing prices. Tap a candle, or point to one on desktop, to see its open, high, low, close, volume and shape above the taller white chart. Volume bars are optional. On-chart labels flag some observed patterns with an explanation. Try Tagged replay for a separate worked example. Forming bars never get a confirmed pattern. No external quotes, trading advice or live chart service are used in Chart Lab. Trading and Chart Lab are marked **Practice only · Play money**. Spot and Perps keep holdings and positions inside the collapsed **Paper positions** drawer.

Open **Bull & bear** alongside the Replay tab to walk through a range, expansion, contraction and a recovery attempt. Each step adds its own six weekly candles to the original fictional example; nothing carries into the main pair chart. Notice when a green week does not reverse a broader decline, and why a bounce below an earlier high is not proof of a new uptrend. Sentiment describes mood, not what happens next. See [bull market](https://www.investor.gov/introduction-investing/investing-basics/glossary/bull-market) and [bear market](https://www.investor.gov/introduction-investing/investing-basics/glossary/bear-market) for standard stock-market terminology, not rules for this simulation. The pair selector now offers eight independent synthetic tapes, labelled by quote currency. These are not exchange history or available trades.

The white Replay chart puts **Price / Market cap**, **Pair quote / USD**, and **− / + Zoom** immediately above the plot. Timeframes and UTC remain separate, and zooming does not leave YTD. Price is per unit. Market cap multiplies the sample unit price by an explicitly fictional, fixed circulating supply. USD view uses labelled, fixed classroom rates for USDT or USDC; nothing is fetched. In Tagged, practise an engulfing body, double top, double bottom or ascending triangle, close the final candle, and see the rule applied to the marked level. Tap an earlier candle to inspect it. These examples describe observed shapes, not orders, forecasts or returns.

Under the Chart Lab's **Market context** disclosure, compare pair changes and executed volume at the replay clock, change maintenance margin on six synthetic positions to see liquidation bands move, and separate a mock sentiment survey or macro calendar from observed buy-side depth. These are practice instruments, not live indices or real trader positions.

For liquidity provision, choose Trading & DeFi → Order book vs pool → Liquidity pool. Contribute both assets, run a fictional buy or sell, compare your pool position against simply holding, then remove it. The 0.3% sample swap fees stay in the reserves; they are not credited a second time. Deposits and withdrawals are session-only, with no account, chain, grade or city balance writes.

### Community: Personal brand studio

In the standalone Community Playground, choose **Practise your profile**. The same optional rehearsal opens from the Marketing lesson's Tools drawer and from Life Skills. It never replaces a Campus check or awards a certificate.

Compare two fictional creator profiles, write a one-line audience and result, name proof you can show with permission, and choose one visual to repeat. Try a post on X, LinkedIn, Telegram, TikTok, Instagram, Facebook or Reddit. Choose a format: mistake, before/after, how-to, numbers or framework. Open the example to see a generic draft rewritten around something concrete. The review checks two readable paragraphs, blank lines and punctuation, not whether a person used AI. Compare two openings and choose an outcome to measure: relevant enquiries or sales, not follower count. Zahra's optional voice uses authored hints, never your draft.

The handle field previews the format `grinddistrict.app/@username` and validates the name locally. It is not an availability check, reservation or public profile. Nothing is sent, copied to the clipboard or saved. Closing discards the draft. Publishing a real public profile remains a separate, opt-in account feature.
