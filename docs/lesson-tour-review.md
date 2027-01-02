# Campus lesson tour: review only

The shared lesson player uses 12 forward-tracking city shots and the existing
game mentor rig, with separate caption and illustration lanes. It covers the
70 English Campus lessons and their 862 narration beats. Non-English lessons
retain the existing fallback.

The city footage is stored in five checksum-verified parts. `npm run dev` and
`npm run build` assemble the playable MP4 before Vite runs.

## Release gate

A review frame shows a seated background character apparently suspended
behind a glass façade. The character is baked into the city footage. Correct
or replace the affected shot and check the full tour before any production
release. Also verify playback on the owner's physical Android device; browser
viewport testing is not a physical-device test.

No production deployment is part of this branch.
