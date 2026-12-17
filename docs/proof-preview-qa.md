# First certificate, narration and agent access · preview QA

17 December 2026 · Local checks on the lesson-art candidate based on 3949483. This note is not a production release or a count of player activity.

## What changed

- On a first pass with the profile underneath, the art, PNG download and **View my CV** come before the optional account prompt. The button opens the CV panel and moves focus to the paper. Without a profile behind the dialog it remains a Close button. A guest shares only a local PNG; a signed-in image share waits for the server response. Dismissing the native share sheet does not count as sharing.
- An unearned local course does not open a certificate. A failed artwork load offers a retry, does not mark the certificate as seen and leaves the pass intact. A cancelled phone gesture releases the tilt. The framed certificate fits the dialog and permits vertical scrolling.
- Concurrent visibility and exit flushes in one page share an in-flight request. Acknowledging a full 200-event queue retains newly appended events. Failed requests remain retryable. This is not a guarantee of exactly-once delivery across devices or tabs.
- Public MCP reads and registration do not inherit a connected agent token. Conflicting identities and response-less tool notifications do not dispatch actions. The city, not the caller, determines agent earnings. The connection page leads with public browsing and folds client-specific setup.

## Repeatable checks

Run from the repository with installed dependencies. Browser checks also need Playwright and Chromium. Use CHROMIUM_PATH for a non-default executable. Media validation requires ffmpeg and ffprobe. Both browser scripts block external pages and use synthetic local fixtures.

- `node tests/proof-ui.check.mjs`: 360 × 640 light and 1280 × 800 dark/reduced-motion. The certificate lost its 10 px horizontal overflow at 360 px. Both actions remain unobstructed; the mock guest can decline signup and reach the earned course on the CV. A failed image followed by retry records one certificate milestone. Checks also cover file-share dismissal, a simulated signed-in response and telemetry overlap, rollover and retry.
- `node tests/lesson-download.check.mjs`: the actual Watch download UI at 390 × 780. Guest access is gated and a local mock grants then denies export access. An exported 720 × 1280 WebM of *What the internet is* contained video and audio. FFmpeg matched each of seven clips against its own source narration, including the last clip. The first local run measured 61.14 s and 0.973–0.998 envelope similarity; test minimum 0.80. This checks one full lesson, not every lesson.
- `node --experimental-strip-types --import ./scripts/ts-hooks.mjs tests/mcp.check.ts`: 43 local assertions, including credential scope, batch isolation and city-controlled actions. The same test command with account-isolation, guest-proof, studio, funnel, stats and cert in place of mcp also passed.

No physical phone, live sign-in, public issuance, wallet transaction or mint was used. Check Android and iOS exports and a timed first play on hardware before making device-performance claims. No public analytics, production data or remote permissions were modified by these tests.
