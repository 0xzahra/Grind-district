# Changelog

This log records meaningful, verified product changes. Release identifiers describe their status; a preview is not a production release. See the README's development history for older changes.

## Unreleased — repository and integration readiness

- Reporting policy, contribution guide, reproducible repository verification and a proposed integration readiness checklist.
- Candidate Open Source Observer registry metadata and read-only Dune query. These are proposals, not external listings or active integrations.

## Studio Preview — 2026-12-22

Test commit [5591fdc](https://github.com/0xzahra/Grind-district/commit/5591fdc1a64b0fa828eb74a6678d62b49871b55c), published on the dedicated `studio-redesign` test site only. [Try the preview](https://grind-district-git-studio-redesign-zahra-projects.vercel.app/).

- Refined mobile and desktop controls, contrast, menu, Campus and mentor bubble; blocked premature lesson quiz opening.
- Updated city architecture, interiors, scenery, cars, Metro, characters and animation; seven playable upper-floor interiors and three original humanoid agent skins.
- Rendered all 32 existing standalone English portrait lesson films at native 1080 × 1920, 24 fps; exact original AAC and clip timing verified. Data Saver and existing interactive narration remain available.
- Separated the authenticated wallet from simulated play balance; added a preview of $5 USDC for 10,000 nonwithdrawable game dollars with a displayed 2% fee. Isolated test payment ledger and catalog tests passed; actual payment remains disabled.
- Updated README, visual evidence, GDD, interactive demo and guide.
- Local TypeScript/build and automated tests, 390×844 and 1280×800 real WebGL guest-entry tests passed; the hosted preview returned HTTP 200 and all 32 hosted films matched their verified checksums. No physical-device frame rate is claimed. The production branch was not changed; owner review remains required.

See [Studio GDD](docs/GDD.md) and [wallet design constraints](docs/studio-wallet-packs.md).
