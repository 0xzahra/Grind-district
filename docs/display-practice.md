# Standalone Display practice

Open `/glasses.html` on a local or deployed preview. This optional safety practice is separate from the 3D city. It does not mirror the game or save or sync progress. It requests no account, wallet, camera, microphone or tracking permission. Use it only while stationary.

The target is **Meta Ray-Ban Display**, not Ray-Ban glasses without a display. Meta's [Web Apps overview](https://developers.meta.com/wearables/web-apps/) describes a 600×600 additive display and arrow/Enter input. Use arrows or a mapped D-pad to select a control and Enter to activate it. Phone and desktop browsers can also click or tap.

## Verification

Build the preview, then run `CHROMIUM_PATH=… NODE_PATH=… node tests/glasses-practice.check.mjs`. This runs standard Chromium at 600×600 for keyboard input and at 320×568 for touch. It does not use Meta's Chrome simulator extension, Neural Band or physical glasses. Verify additive legibility and gestures with Meta's simulator and the actual Display device before claiming compatibility.
