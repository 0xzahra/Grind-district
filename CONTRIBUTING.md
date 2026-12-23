# Contributing to Grind District

Grind District is a free educational 3D browser game. Contributions should make the game easier to play, safer, more useful, or more accessible. The real Three.js/WebGL city, progression and learning content are core design constraints.

## Start locally

Use Node 26 (the current Studio build toolchain), npm, and the committed lockfile:

```sh
npm ci
npm run dev
npm run check
npm run build
```

For the Studio Preview layout, build with `VERCEL_ENV=preview` and `VERCEL_GIT_COMMIT_REF=studio-redesign`; do not use production credentials. The build's checks include the 32 native HD film checksums and original captions, wallet and certificate invariants, gameplay logic and learning state. Local browser regression tests live under `tests/` and `tools/studio-shots/`.

## Propose a change

1. Open or identify a suitable issue for the user problem. For sensitive vulnerabilities use [SECURITY.md](SECURITY.md), not an issue.
2. Keep the change focused and preserve working features and assets. Do not install unnecessary dependencies.
3. Use a separate branch from the review target; the dedicated Studio test branch is `studio-redesign`. Do not update production directly.
4. Run the appropriate checks, reproduce the player journey, and include actual screenshots for visual changes. For wallet or contract work include isolated test evidence and state exactly what has not been tested.
5. Provide a clear summary, files affected, tests, risks and rollback instructions. Respect source and asset licensing; do not include secrets, proprietary third-party content or player data. Human review is required before merge.

Documentation and conventional commits make shipped changes discoverable. Release notes should identify the tested commit, whether a build is local, preview or live, and any known limitations. Do not use artificial transactions, stars, issues, or claims of endorsement to manufacture traction.
