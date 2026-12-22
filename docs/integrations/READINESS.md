# Integration and ecosystem readiness

**Status: repository readiness and test-only prototypes; 23 December 2026.** Grind District is a free Web3 learning game built as a 3D city. Our role in Base's economy is bringing informed demand and optional portable proof of skills, not issuing a speculative currency. See [Jesse Pollak's builder criteria](https://jesse.xyz/writing/builders/).

Current evidence: the code includes an ERC-8021 Builder Code for app-originated certificate mints (`bc_ke1fy1yi`), a Base certificate contract at [0xBEC44b497b5D4696644A5ad581804476CB20808f](https://basescan.org/address/0xBEC44b497b5D4696644A5ad581804476CB20808f), and optional EAS delegation code. The latter is disabled unless specifically configured. The Studio build has simulated play-credit packs and an isolated Base Sepolia order/receipt/test-item ledger; actual checkout and live entitlements are not enabled.

## Priority order

| Integration | Purpose | Next verifiable milestone |
| --- | --- | --- |
| [Open Source Observer (OSO)](https://github.com/opensource-observer/oss-directory) | Track the public MIT-licensed source repository and its artifact history. | [PR #1870](https://github.com/opensource-observer/oss-directory/pull/1870) submitted by project owner; awaiting OSO maintainer review. Not yet listed. |
| [Base Dashboard](https://dashboard.base.org/) | App discoverability and onchain attribution. | Already listed per founder; do not duplicate the listing. Verify app/domain and Builder Code ownership in the owner's dashboard, verify real optional certificate attribution, distinguish browser visits from onchain users. Base app uses standard web apps; [MiniKit is retired](https://docs.base.org/sdks/migrated-products). |
| [EAS on Base](https://base.easscan.org/) | Interoperable consented proof of learning. | [Privacy-first test-only commitment prototype](CREDENTIAL-WALLET-TESTNET.md) added and tested locally. Testnet schema registration/issuance and real revocation remain unverified. Do not enable or register a real schema without approval. |
| [Dune](https://dune.com/docs/web-app/dashboards) | Public, reproducible onchain impact dashboard. | Run the provided aggregate [SQL query](dune-base-certificates.sql) using public Base chain data, reconcile it against the contract and ERC-8021 attribution evidence. No invented metrics. |
| [WalletConnect](https://walletconnect.com/) and [BitGo](https://www.bitgo.com/solutions/walletconnect/) | Optional interoperability with established self-custody wallets on Base. | [Read-only wallet compatibility prototype](CREDENTIAL-WALLET-TESTNET.md) locally tested with mocks; actual pairing requires app project configuration and a real testnet wallet. Privy guest path remains unchanged. |
| [itch.io](https://itch.io/docs/creators/html5) | Player discovery and actual browser-game playtests. | Already published per founder; do not duplicate. Improve the existing free guest demo and playtest discovery only after reviewing platform requirements. |

## BitGo boundaries

BitGo provides institutional digital-asset infrastructure, not a listing registry for ordinary GitHub repositories. Its [asset intake](https://www.bitgo.com/asset-listings-process/) concerns eligible tokens and chains, with commercial, legal and diligence review. `@bitgo/statics` is an SDK configuration library, not a place to submit unrelated game code. Do not create an asset or increase the transferability of play credits to fit it.

BitGo supports [BaseETH and testnet BaseETH](https://developers.bitgo.com/docs/baseeth). Connecting BitGo's eligible self-custody wallets through WalletConnect is an optional app interoperability design; no partnership, certification or listing is claimed. Separate treasury/custody evaluation is conditional on genuine volume, geographic eligibility, fees, qualified legal review and approval.

### Wallet compatibility acceptance checklist

- Keep anonymous learning free, current Privy auth intact and the game balance separate from the real wallet.
- Use an isolated WalletConnect app project and Base Sepolia; verify project/domain metadata from the official dashboard. Require an affirmative connection initiated by the player. Deny unexpected chains, methods, accounts and session changes; make disconnect visible.
- Begin with read-only address/network/balance checks. Do not export or ask for keys. No simulation calls a signer or real wallet.
- If BitGo cannot connect on the test network, document that limitation. A mock EIP-1193 provider is not proof that a BitGo wallet worked.
- Before any later paid checkout, require separate approval, show exact recipient/token/chain and amount, require the wallet owner to sign, verify canonical receipt and 12 confirmations, and credit only the isolated nonwithdrawable test ledger once. Do not transfer real crypto, mint transferable GRIND or activate live purchases.
- Require independent security/privacy review and user testing before a production decision.

## Public evidence and privacy

Use [Grind District's aggregate stats](https://www.grinddistrict.app/stats.html) and a reproducible public onchain query. Automatically created wallet addresses are not active onchain users. Report actual credential mint counts, unique recipients, optional attestations and genuine attributed transactions, as distinct measures. For offchain retention use aggregate cohorts and suppress tiny groups. Never export raw player events, anonymous visitor or session identifiers, referrer URLs, wallet-linked usernames, email, message contents, or unrestricted JSON properties to a public Dune dataset.

A branch, draft, or an approved schema is not an external listing. An ecosystem directory entry is not an endorsement, investment, or guarantee of users.
