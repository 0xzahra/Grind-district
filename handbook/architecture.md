# Product and architecture overview

Grind District is a browser 3D game, not a token protocol.

| Layer | Public overview |
| --- | --- |
| Client | TypeScript, Three.js, Vite; responsive phone and desktop UI |
| Game world | Scene and navigation, independent venue and learning interactions |
| Learning | Authored content, playback, simulations, assessments and CV |
| Backend | Server-side API handlers; persistent account and credential services |
| External data | Market/chain data from configured providers; availability varies |
| Deployment | Vercel production with separate Studio preview |

The game distinguishes guest learning, authenticated account features, simulated money, and separately consented optional blockchain actions. Server-backed features require appropriate authentication and service configuration. Do not rely on client state for credential integrity.

This document is public-facing, so it intentionally omits secrets, internal operational procedures, privileged endpoints, account records and private service configuration. Refer to the [public repository](https://github.com/0xzahra/Grind-district) for source and release history.
