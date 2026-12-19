# Grind District Privacy Lab (AnomaPay × BNB Privacy Hackathon)

Branch: `feat/anomapay-privacy-lab`. Not merged and not deployed. Page: `/privacy-lab.html`.

## What the lab does

1. **Public receipt.** A real BNB Smart Chain USDT transfer (`0x8588dd5d675dc1b8d3c423ccf9678a3744897150342dc0ab9297d3c25023d227`, block 140,214,400, 19 Dec 2026 07:08 UTC, 10 USDT). Learners tap the sender, receiver, amount, time, function selector and call data, and can reveal a summary of everything the receipt exposes, including linkability.
2. **AnomaPay receipt.** A real transaction to the Anoma Protocol Adapter on BNB Chain (`0x0c3da721c9fe2b0c256579df99299e7e181f546945db75e8a0f5bdb6a5ebe952`, block 140,119,644, 18 Dec 2026 19:17 UTC; adapter `0x96F77C57a9fD3C3bD9fa249dEd3D81335BFD053b`, from Anoma's published contract list and explorer.anoma.net/contracts). Side-by-side with the public transfer. The Anoma Explorer lists it with 3 commitments and 1 nullifier.
3. **Official SDK.** Loads `@anomaorg/anoma-app-sdk` 2.0.1 (Apache-2.0) in the browser on demand, creates a random practice keyring in memory, derives a Pay Address, decodes its four public key parts, and checks validity. Changing one character makes the SDK report it invalid.
4. **Quick check.** Four questions.

## What it proves

- The official Anoma App SDK runs in the browser and creates and validates AnomaPay Pay Addresses.
- A real AnomaPay Protocol Adapter receipt on BNB Chain does not show readable shielded sender, receiver or amount; it records commitments, discovery payloads and a nullifier.

## What it does not claim

- No shielded transfer, deposit or withdrawal was made by this lab.
- It does not prove anonymity. Time, submitter address, gas and the fact that AnomaPay was used stay public; pool entry and exit touch public wallets.
- The operation type of the example AnomaPay transaction (deposit, private send or withdrawal) is not verified.

## Not done yet

- A real testnet or mainnet shielded flow would need the AnomaPay proving backend, a wallet and funds. Not attempted (no spend, no live funds).
- A public playable URL: Vercel's ignore step skips every branch except `main`, so this branch has no preview unless Dot decides otherwise.

Receipt data was read from the public BNB Chain RPC and is stored in `src/privacyLab/receipts.json`.

## In-game entry and return (added after the first push)

- Playground (control centre → Playground) shows a **Privacy Lab** link above the practice lab. It opens `privacy-lab.html?from=playground`.
- The Privacy Lab has **← Back to City** at the top and bottom. If the visitor came from the Playground, the game reopens the 3D city directly (using the game's existing `gd.autoEnter` path). A direct visit to the shortcut returns to the welcome screen.
- `/privacy-lab.html` still works as a direct shortcut.

## Static preview build

The preview is built with `npx vite build --base ./` so it can be served from a subpath, root-absolute asset paths are rewritten for the subpath, and a small script answers the game's read-only `/api` calls from snapshots of the public live responses (GitHub Pages has no server functions).
