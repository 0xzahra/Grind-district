# Uniswap developer feedback (Grind District)

## What we built
Grind District's DeFi desk has a practice Swap that uses in-game money. On Base, for ETH and USDC, it now also shows a
live quote read straight from Uniswap v3's QuoterV2 contract on Base (`0x3d4e44Eb1374240CE5F1B871ab261CD16335B76a`,
0.05% ETH/USDC pool), and a button that opens the same swap in the Uniswap app so the player signs it with their own
wallet. Code: `src/uniswap.ts` and the Swap desk in `src/defi.ts`.

## What worked well
- QuoterV2 is easy to call with one `eth_call` from the browser, with no API key.
- The Uniswap app's swap link (`chain`, `inputCurrency`, `outputCurrency`, `exactAmount`) makes a hand-off to the
  player's own wallet simple and safe.

## What was harder
- Finding the current QuoterV2 address per chain took a search; one table per chain in the docs would help.
- Quoting needs WETH even when the player thinks in ETH, which is easy to trip on.
- Swap link parameters for a preset amount are not clearly documented.
