# Grind District analytics on Dune

Dune is useful for independently reproducible onchain impact. Start with the public [Base certificate mint query](integrations/dune-base-certificates.sql), verify the chain/contract/event on BaseScan, and compare with the game's aggregate stats at https://www.grinddistrict.app/stats.html. No Dune dashboard has been published by this change.

## Public dashboard policy

Use public blockchain data and **only approved, anonymized aggregate** offchain counts (with tiny cohorts suppressed). Do not upload raw Supabase events, even if identified only by an anonymous ID. Raw events include session IDs, referrers, campaign data and unrestricted JSON properties, which may allow re-identification or contain sensitive material. No live database credentials or keys may appear in queries, datasets, code, logs, screenshots or chat.

The existing `scripts/export-events.mjs` is for authorized internal analysis only; never upload its unaggregated output publicly. If an internal cohort export is approved, aggregate within the authorized environment and check every resulting field before publication.

## Measures to display separately

- First-pass conversion, session length, next-day return and longer-horizon retention as distinct offchain measures. Separate signed-in and guest routes; avoid counting inferred guest sign-in as an actual event.
- Base certificate mint transactions, unique recipient wallets and Builder Code attribution as actual public onchain measures. These do not establish player skill or unique human identity by themselves.
- Optional EAS credential evidence only after a privacy-reviewed, consented integration is verified. Do not infer usage from deployed code, a testnet mint or an automatically created wallet.
- Distinguish production data from test data, and state the observation period, definitions, coverage and data gaps.

Never fabricate activity or transact for the purpose of inflating an adoption dashboard. See [integration readiness](integrations/READINESS.md).
