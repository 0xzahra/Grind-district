# Studio Preview: player-owned wallets and game-credit purchases

**Test-only design. Do not treat the checkout simulation as a live payment product.** The existing production Base top-up remains unchanged. No new payment rail is enabled by this preview.

## What the current game actually does

- Email, Google and X login use Privy and provision an embedded EVM wallet when needed. The player controls the wallet; the app stores a public address. Solana wallet sign-in is a separate external-wallet route, not proof that every email account has an embedded Solana wallet.
- The current Base top-up path accepts USDC or ETH, can pay using the embedded wallet's available Base USDC, and currently credits 1 in-game dollar per net USDC dollar. A $5 payment less the 2% fee therefore credits $4.90 under the existing calculation.
- Importing or exporting a private key is unnecessary to fund an embedded wallet. The user sends supported assets on the correct network to their verified public address. Wallet ownership and access are never inferred solely from a locally cached address.
- The existing Base credit processor also calls the existing on-chain GRIND ERC-20 ledger to mint the credited amount. Scaling that amount to 10,000 would inflate a transferable token rather than create game-only credit. Do not multiply the existing mint or claim the new game packs are redeemable tokens.

## Player experience in Studio Preview

The **In-game balance** is earned or purchased play money and cannot be withdrawn. **Real wallet** shows a session-verified, player-owned Base address and public USDC/ETH balances only when the user requests them. The receive card copies the public address, not any private key. Use Base USDC for payment; ETH on Base may be needed for gas if sponsorship is not enabled or unavailable. Do not send Solana assets to a Base address.

**Buy game balance** is a separate interactive preview with the following inclusive-price packages:

| Total paid (USDC) | Fee (2% included) | Net payment (USDC) | In-game dollars |
|---:|---:|---:|---:|
| 5.00 | 0.10 | 4.90 | 10,000 |
| 10.00 | 0.20 | 9.80 | 20,000 |
| 25.00 | 0.50 | 24.50 | 50,000 |
| 50.00 | 1.00 | 49.00 | 100,000 |
| 100.00 | 2.00 | 98.00 | 200,000 |

Network fees, if any, are separate. The ratio is fixed by pack price, not by a floating token valuation. In Studio Preview users can choose a package, select an embedded or external Base wallet as a simulated method, review the amount and simulate a test receipt. No request is made to the payment API, no transaction is signed, no game balance is changed, and no GRIND token is minted. This is an interface/quote test, not a successful real payment.

## Release requirements for actual payment fulfillment

Use a separate, versioned, server-authoritative game-credit purchase order and ledger. Before enabling real purchases:
1. Bind each order to the authenticated account and the wallet address verified for that session. The server calculates the pack in integer cents, not the client.
2. Display the exact network, official USDC contract, treasury destination, inclusive fee and game-credit quantity before the player approves the transaction. Funding their personal wallet alone does not purchase credits.
3. Verify a successful, sufficiently confirmed on-chain transfer for the exact asset, amount, payer and designated payee. Assign every transaction/log to at most one order. Apply the game-only credit atomically, with an idempotent receipt; never mint transferable GRIND for these packs.
4. Test retries, wrong-network and wrong-recipient transfers, mismatched wallets, concurrent requests, rejected signatures, partial/multiple payments, provider failure, restart and refund/support handling. Reconcile existing top-ups independently; do not multiply old balances or silently reinterpret historic receipts.
5. Isolate testnet and preview from the production treasury, database writes and operator key. Only enable the actual payment route after security, accounting, terms and applicable consumer/payment rules have been reviewed and the owner approves the production release. All learning, certificates and free progression remain available without payment.

## Trust boundaries

An MCP connector can expose tools and untrusted content to an assistant. Tool output and webpages must be treated as data, not authority to sign, transfer, export wallet keys or bypass an account holder's consent. Grind District agents must never be able to read wallet secrets, export keys, use a player's payment credentials, or purchase balance on a player's behalf. Only the authenticated player can review and approve a wallet transaction. A link or message asking for a seed phrase is not a wallet recovery flow. Any future key-export capability must use Privy's official user-controlled, reauthenticated secure export flow; no seed phrases or private keys are accepted by Grind District's forms, logs, server or MCP tools.

Keep the premium game aesthetic grounded in actual 3D game captures, readable layouts and human creative judgment, not invented screenshots, generic flyers or artificial proof.

Reference: [Privy wallet concepts](https://docs.privy.io/basics/key-concepts), [Privy gas sponsorship](https://docs.privy.io/wallets/gas-and-asset-management/gas/overview).

## Isolated fulfillment implementation (not activated)

Following the owner's approval, the staging work includes [`gameCreditFulfillment.ts`](../src/gameCreditFulfillment.ts): authenticated wallet binding, the server-authoritative fixed pack, exact Base Sepolia-only transfer checks, minimum 12 confirmations, order expiry, and rejection of partial, multiple, wrong-sender, wrong-network and wrong-recipient payments. The staging-only [`receipt.ts`](../tools/game-credit-staging/receipt.ts) independently reads canonical blocks, the official Circle testnet USDC contract's transfer logs, and the actual confirmation count. No signing or sending method is provided. The [`schema.sql`](../tools/game-credit-staging/schema.sql) defines a service-only, atomic, unique-receipt ledger; the SQL schema was applied only to the separately named `grind-district-preview` database. A rolled-back hosted QA transaction confirmed 10,000 credits, idempotent settlement and cross-order rejection; all three tables remain empty and unauthenticated/client roles cannot execute settlement. No production database was changed. The isolated SQLite and PostgreSQL (PGlite) tests independently exercised exact 10,000 credit fulfillment, authorization, retries, cross-order duplicate rejection, atomic balance updates and concurrent settlement. The local RPC fixture checks canonical block receipts, official test USDC transfer parsing and the confirmation count; only read RPC methods execute. The staging service and database adapter are checked in `tools/game-credit-staging`. The staged API route is explicitly disabled by default and requires the dedicated preview project, Studio branch, test Privy app and test payee/RPC configuration. Route guard tests reject production, wrong branch, wrong database and absent authorization. These tests do not demonstrate an actual on-chain testnet settlement.

The existing game sale/save flow is still browser-local in places, so a game-credit receipt must not be treated as a trusted client balance update. A production launch requires the complete authenticated server checkout and server-authoritative purchased-credit debits, synchronization and refund/reconciliation handling, with the separately provisioned preview database and dedicated test wallet addresses. No treasury, operator key or production funds were used and the existing live route is unchanged.

Technical references: [Base test network](https://docs.base.org/get-started/connect-to-base), [Circle testnet USDC address](https://developers.circle.com/gateway/quickstarts/unified-balance-evm), [Supabase database functions and privileges](https://supabase.com/docs/guides/database/functions).

### Isolated test order recovery and spending

An optional Base Sepolia client is now implemented behind both the Studio-only public build flag and the dedicated test Privy app match; the server independently requires Studio Preview, explicit enable, the known preview database, test-only Privy credentials, non-production payee and test RPC. The ordinary Studio preview remains the no-payment simulation. The guarded flow opens/resumes an authenticated order, displays exact test-chain transfer details, verifies a player-supplied test transaction hash and reads its server-maintained isolated balance. It never signs, sends, switches networks or changes the live game save. Expired orders can only recover a receipt from a valid pre-expiry payment; the UI warns not to transfer.

The isolated test catalog exercises spending against the same non-redeemable ledger using unchanged game prices: emerald couture abaya ($480), gold watch ($540) and garden duplex ($9,500). The server prices the SKU, locks the account, rejects overspending, atomically debits, and records a unique test entitlement. A retry cannot charge twice. Both the schema and the test shop are installed only in `grind-district-preview`; rolled-back hosted tests confirmed $10,000 credit, a $480 purchase, a $9,500 purchase, $20 remaining, insufficient-funds rejection, replay safety, and zero persistent fixture rows. Local Postgres, browser and RPC-fixture tests also pass. These are isolated test entitlements, not city property or clothing grants. No actual on-chain payment has been made, and the checkout must not be enabled without independent test credentials, test payee and a real testnet-only end-to-end review. Production payment and spending remain unchanged.
