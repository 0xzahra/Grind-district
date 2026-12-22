# Isolated game-credit staging

Do not deploy this schema or service to a production database or wallet. Preview checkout remains a simulation. The schema is deployed to the isolated grind-district-preview project only; the authenticated test route is off until explicit test configuration is supplied. This staging implementation uses Base Sepolia (84532), Circle's published test USDC address, a server-selected test payee, an authenticated linked test wallet, a server-authoritative quote and an independently read canonical transaction receipt. The verifier and ledger never sign or broadcast transactions, access private keys, or mint GRIND.

## Reproducible local verification

```sh
node --experimental-strip-types tests/game-credit-fulfillment.check.mts
node --experimental-strip-types tools/game-credit-staging/receipt.check.mts
npm --cache /tmp/gd-npm-cache --prefix /tmp/gd-postgres-qa install --no-audit --no-fund @electric-sql/pglite@0.6.4
PGLITE_MODULE=file:///tmp/gd-postgres-qa/node_modules/@electric-sql/pglite/dist/index.js node --experimental-strip-types tools/game-credit-staging/staging-db.check.mts
```

The last command runs the actual Postgres schema on an ephemeral in-process PostgreSQL instance, including deny-by-default RLS, service-only settlement, replay protection and concurrency. The receipt adapter is exercised against a local JSON-RPC fixture; it does not prove a transaction happened on Base Sepolia.

## Remaining staging-to-release gates

- Use a separate test Privy app, preview-project service role credentials and a test-only receiving address. The preview database is already provisioned; the schema is installed. Bind all routes to that environment and preconfigured test network, never fallback to production credentials. The guarded `route.ts` connects `service.ts` using the dedicated Supabase adapter, the authenticated test identity and read-only chain client.
- Add explicit player-controlled wallet approval on testnet and test actual test-token transfers, rejections, dropped/changed transactions, insufficient gas, reconciliation, payment recovery and support. No production signers or funds.
- Wire the server ledger into server-authoritative purchases and cross-device progress. Never trust client-declared credit balances. Keep free earned-cash progression intact; do not mix historic transferable GRIND top-ups into the new pack ledger.
- Prove full end-to-end staging and get approval before enabling real-money purchases or routing to the production revenue account.

## Optional isolated test checkout and spending

`src/studioTestCheckout.ts` and `studioWalletPacks.ts` implement a guarded manual-receipt test interface. Leave `VITE_STUDIO_PACK_TESTNET_ENABLED` unset by default. Only when the operator approves a separate test environment, set it to `1` with `VITE_STUDIO_PACK_TEST_PRIVY_APP_ID` exactly matching that build's dedicated `VITE_PRIVY_APP_ID`. The server independently guards the branch, `STUDIO_PACK_TESTNET_ENABLED=1`, `STUDIO_PACK_TEST_DB_URL`, `STUDIO_PACK_TEST_DB_SERVICE_KEY`, `STUDIO_PACK_TEST_PRIVY_APP_ID`, `STUDIO_PACK_TEST_PRIVY_SECRET`, `STUDIO_PACK_TEST_PAYEE`, `STUDIO_PACK_TEST_RPC_URL`. Never copy production credentials or a live revenue destination.

A player manually prepares and approves their own Base Sepolia test transfer, then provides its public hash. Transactions are not generated or broadcast by the client. Test order IDs can be recovered on the same authenticated account. The test catalog exercises real atomic database debits against three unchanged catalog prices; `test-shop.sql` has been applied to the isolated preview project only. No live entitlements, withdrawal, conversion, GRIND issuance or saved-city balance mutation. Both hosted schemas are empty after rolled-back QA. The ordinary Studio UI remains a simulation when the test flag is off. Local DB and browser fixtures prove the order/receipt/debit path; live testnet setup and production integration still require review.
