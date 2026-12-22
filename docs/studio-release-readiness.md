# Studio release readiness
23 December 2026 · Preview-first release candidate.

Production main and Studio had diverged. The candidate reconciles the four main-only commits without discarding the white favicon, the Daily Chart Challenge, the first-lesson fallback or the correction removing event promotion while retaining CoinGecko data. The combined update list retains all IDs. The Studio first-step card is the one used in 3D; the original card remains available for fallback/legacy routes.

The production Vercel build of main now selects Studio artwork and gameplay after the candidate is approved and merged. Demo and guide pages use current imagery on the production build. In production, isolated Base Sepolia checkout is disabled at both build and server gates. The guest purchase is an explicitly labelled simulation, never a transfer, mint, or balance credit.

Verification of the local production-mode build:
- Full TypeScript, regression suite, and Vite build passed. 32 native HD film files passed integrity checks.
- Browser WebGL 390×844 and 1280×800: guest city entry/landing, no uncaught page errors, no horizontal overflow. Software-rendered timing is not a physical-phone performance result.
- The Daily Chart Challenge was exercised independently at both viewport sizes; one daily choice reveals the scenario.
- Actual mobile guest wallet: 10,000-credit quote and simulated receipt, no signing or payment requests, saved balance unchanged.
- Physical-device frame rate, actual payment fulfillment, and the final release deployment remain separate acceptance items. Nothing on main is pushed by preparing this candidate.
