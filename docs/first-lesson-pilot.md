# First-lesson video and feedback pilot

Scope: the existing English-rendered “What the internet is” Campus lesson and its public Watch link. The level rules, seven video beats and captions, four quiz anchors, choice IDs/order, eligibility, score handling, and lesson export are unchanged. Junior still keeps its existing UI. Other films retain their normal flow.

- Seven chapter headings make the video easier to follow without forcing extra slides, re-recording the captions, or changing playback length.
- The first decision has a short written handoff. A wrong answer stays on the same decision and provides a contextual prompt that does not simply reveal the answer. Learners can try immediately or replay the same clue clip.
- A correct choice explains why it works and waits for Continue, instead of hiding that feedback on a timer. The existing completion, skip and replay logic still determines progress. Moving through those checks may take a few extra taps at the learner’s pace; no new first-win speed is claimed.
- After a clip’s existing narration actually starts, only the next narrator recording is warmed in the background. It never holds the film, never plays by itself, and is skipped during Data Saver, on 2G, or while replaying a clue. Mute still prevents this warmup. Existing local narration credits and media files are unchanged.
- No new voice files, voices, dependencies, provider endpoints, secrets, or customer data are part of this change. Any provider proof is separate from game assets; obtain suitable publication rights before using a new recording in the game.

## Local checks

The optional browser script exercises the real shared Watch page in both themes at 320/390 px and the actual guest Campus entry in mobile WebGL. In addition to verifying the chapter, playback, Data Saver, inline retry, intentional replay, preserved answers and stable feedback, it completes all four shared decisions. It never sends identity or API requests. No physical-device, translated narration, new export recording or paid-user test is implied.

Build a local preview first, then set BUILD_DIR and CHROMIUM_PATH and run tests/internet-lesson-pilot.browser.mjs with Node’s scripts/ts-hooks.mjs loader.

## Visual editing

A dedicated Canvas storyboard replaces the first film’s generic looping illustrations with timed concept shots. For example, clip 3 shows the phone sending a request, then a leftward reply made of packets, then the role of protocols. The cue sheet was marked against the bundled narration’s clause/sentence pauses; there is no automatic word alignment claim. Seeking, playing and the existing download renderer all use the same clock and artwork. With reduced motion on, the scenes still change at the cue points without moving packets. The assessment frame is deliberately neutral; recap and “Hear quiz” are available, but neither the narrator nor the quiz runs an automatic second voice before the player chooses.
