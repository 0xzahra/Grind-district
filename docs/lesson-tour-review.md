# Campus lesson tour: review only

The shared lesson player uses 11 forward-tracking city shots and the existing
game mentor rig, with separate caption and illustration lanes. It covers the
70 English Campus lessons and their 862 narration beats. Non-English lessons
retain the existing fallback.

The city footage is stored in ten checksum-verified parts. `npm run dev` and
`npm run build` assemble the playable MP4 before Vite runs.

## Background character correction

The entire shot containing the suspended seated character was removed from the
city plate. Its corresponding route was removed too, so the live mentor and
the remaining footage stay aligned. No replacement person is painted over the
glass. The tour now runs approximately 118 seconds across 11 shots.

## Release gate

Review the full tour and verify playback on the owner's physical Android
device. Browser viewport testing is not a physical-device test.

No production deployment is part of this branch.
