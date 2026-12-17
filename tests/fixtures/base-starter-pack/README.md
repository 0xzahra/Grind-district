# Base starter package: isolated proof only

The chosen package is 5.00 USDC plus a 2% top-up fee (0.10 USDC), or **5.10 native USDC on Base Mainnet before Base gas**, for **10,000 in-game play credits**, with no cash value or withdrawal. This proof does not give anyone a payable address, wallet transaction, deployable checkout or production schema change.

Run using Node and a pinned local PGlite:

```sh
npm install --prefix /tmp/gd-starter-proof-tools --no-save --ignore-scripts @electric-sql/pglite@0.6.3
NODE_PATH=/tmp/gd-starter-proof-tools/node_modules node tests/base-starter-pack.proof.mjs
```

It uses an in-memory PostgreSQL ledger, loopback JSON endpoints, and synthetic chain receipts. The account balance starts at 85, reaches 10,085 after one verified grant, then reaches 9,925 after buying an existing-type watch priced at 160 within the fixture. Replays and lost HTTP replies cannot grant or spend again. The other account is unchanged. No source in this folder is imported by the application or migrations.

## Why checkout stays disabled

- `api/_grind.ts` settles ordinary Base deposits by applying the existing 2% deduction and crediting the current `GrindLedger` contract. The contract's GRIND token is transferrable and its operator has a separate on-chain mint cap. Increasing that amount is not a private in-game grant.
- Current Base transfer orders rely on payer plus amount and a legacy confirmation can run without a purchase order. A legitimate ordinary 5.10 USDC transfer therefore does not identify a new pack. Do not change the legacy rate or match packs solely by amount.
- `src/topupSync.ts` and `src/state.ts` sync historical receipts by wallet and apply them in browser storage. Device-local balances and a browser-wide applied-hash cache are not a source of truth for a paid cross-device pack.
- Preview currently has no verified Base top-up operator. A screenshot or toggle cannot establish a real provider/configuration or guarantee that checkout can deliver its promised credit.

## What a production proposal must prove first

1. Keep the real package unavailable until the server explicitly advertises an enabled new package ID and returns the immutable network, native asset, subtotal, separate fee, total, credit count and expiry. Treat unknown/conflicting state as unavailable, not as paid.
2. Use a separately reviewed merchant payment mechanism with an unambiguous on-chain order reference. Bind it to an authenticated eligible player's verified payer, package version and merchant. On actual Base, verify the native USDC transfer/event, amount, payer, receiver, successful receipt, finality and payment window before crediting. No broad approval, pasted address or unsigned manual amount match.
3. Use a private account-owned grant ledger and authenticated wallet/spending interfaces. Write receipt claim, credit, cap and audit state atomically; evaluate readiness, retention, signed-in cross-device balances, repeatability, spend behavior and any new transfer policy. Keep old receipts and other rails unchanged. Do not mint extra transferable GRIND as the pack.
4. Prove replay and retries, production-quality concurrency and interruption handling using only an isolated test database and Base test payments (not real funds). Decide caps and incident/refund support separately. For uncertain, delayed, capped or mismatching payments, clearly say to check the order instead of paying again. Never label a synthetic proof as a live payment.

The SQL here is an executable fixture, not a migration to run. A dedicated production quote/receipt transport or trust policy is not implemented. All package values here are exactly the chosen offer in test mode; there is no checkout activation flag.
