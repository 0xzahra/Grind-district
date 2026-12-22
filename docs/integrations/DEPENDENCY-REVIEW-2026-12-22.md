# Dependency advisory review — 22 December 2026

Scope: the separate `chore/bitgo-readiness` branch. This is a dependency advisory review, not an independent audit of the game, its contracts, or production infrastructure.

The initial GitHub Actions build and regression suite passed, but the informational production dependency audit reported **12 advisories: 6 high and 6 moderate**. These are npm's package/advisory-chain counts, not 12 demonstrated vulnerabilities in Grind District.

A proposed tightly scoped, same-major `ws` update replaces only versions 7.5.13 → 7.5.14 and 8.21.0 → 8.23.1. It keeps the existing direct dependencies and authentication library unchanged. The npm production dependency report for that candidate shows **9 affected packages: 3 high, 6 moderate**, with no critical advisories. The candidate removes the vulnerable `ws` versions flagged by [GHSA-37g9-w4hg-h9qr](https://github.com/advisories/GHSA-37g9-w4hg-h9qr).

Remaining gates:
- **High:** Zod and the Privy dependency chain ([GHSA-mrhx-c7xc-m3w5](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5)). Review dependency compatibility, whether the vulnerable path receives attacker-controlled data, and actual sign-in/embedded wallet behavior in isolation. Do not override Zod across a major version or bypass the owner's wallet safety rules.
- **Moderate:** Solana Web3.js → Jayson/stream-json/uuid ([GHSA-528h-pc64-c93x](https://github.com/advisories/GHSA-528h-pc64-c93x), [GHSA-hqr4-qq8f-hg3x](https://github.com/advisories/GHSA-hqr4-qq8f-hg3x), [GHSA-mjw6-4jj6-33hc](https://github.com/advisories/GHSA-mjw6-4jj6-33hc), [GHSA-w5hq-g745-h8pq](https://github.com/advisories/GHSA-w5hq-g745-h8pq)). npm's proposed force-fix requires a breaking Solana SDK upgrade; test separately rather than force-update the wallet code.
- **Moderate:** Vercel OG/Satori SVG-escaping advisory ([GHSA-wx4j-mvgx-mqwp](https://github.com/advisories/GHSA-wx4j-mvgx-mqwp)). The force-fix would be a major OG upgrade; verify rendering, input sanitization, and certificate/share images before any update.

A broad `npm audit fix` without force proposed many unrelated dependency changes, including Privy and Vite versions, so it was not adopted. No `--force` fix; no live deployment or real wallet activity. Any future production promotion requires separate review of the remaining advisories, exact lockfile, and authenticated payment/credential paths. A green CI build is not a clean security report or a BitGo approval.
