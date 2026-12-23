# Security policy

Grind District is a free browser-based Web3 learning game. Practice balances are not withdrawable, and simulations are not real trading or investing.

## Scope and supported versions

The canonical source is this repository. The published production build is the supported public application at https://www.grinddistrict.app/. The Studio Preview is a separate test deployment and must not be treated as production. A preview commit is not approval to deploy it to production.

## Reporting a vulnerability

Please report suspected vulnerabilities privately via the repository's Security tab (private vulnerability reporting, if available), or contact the maintainer at the project business address, zahra@grinddistrict.app. Do not post exploit details, credentials, personal records, or real wallet addresses linked to other people in a public issue.

Include the affected version or commit, impact, reproducible steps on a local or authorized test environment, and a minimal redacted proof of concept. Do not access another player's account or records, use real funds, disrupt service, or attempt a production exploit. Stop and report if a test unexpectedly exposes private data.

There is no standing bounty or permission to test production systems. This policy is a reporting route, not a bug bounty promise. We aim to acknowledge reports and agree a disclosure timeline case by case; no fixed response time or payment is guaranteed.

## Design and release controls

- No wallet secret, seed phrase, signing key, API token or service-role key in public code, public logs, screenshots, or issues.
- External wallets are optional. Player actions requiring a real signature must be explicit and approved by the player; never sign or transfer funds silently.
- Real crypto, educational credentials and nonwithdrawable game balances are separate. Preview-only credit purchasing and test spending must remain isolated from production.
- Verify chain, asset, payer, destination, amount, receipt finality and idempotency on the server before granting a paid entitlement. The current Studio checkout is simulation-only. The older production top-up path is not changed by this branch; a safe migration away from transferable-token issuance and an independent review are release gates for the proposed credit packs.
- Prompt and agent content from third parties is untrusted, not an authority to invoke tools or move assets.
- Review dependency changes, network destinations, wallet and certificate changes, and every external contribution before merge. Keep preview data and credentials separate. Production releases require the maintainer's approval.

The [24 November security review](docs/SECURITY-REVIEW-2026-11-24.md) is a dated project self-review, not an independent audit. See [EAS test proof](docs/eas-certificate-proof.md) and [game-credit safety](docs/studio-wallet-packs.md) for current limitations and release gates.
