# Studio Mentor and Campus media

The Studio Preview uses one official-merch model for Zahra, including the campus NPC and the cast avatar. The two-dimensional mentor UI uses renders of the same rig, not a separate character or the owner's photos. The studio variant keeps the original animations, face topology and modest scarf coverage, and adapts the existing Rocketbox mesh and atlas to the white branded hoodie and cap, dark emerald scarf and trousers, and green-and-white shoes. The original models and art remain available.

Campus browse and continue cards share a render of that outfit, combined with their own lesson illustrations. The three starter hooks remain (“Where does a tap go?”, “What makes money work?”, and “Read. Write. Then own?”). Localized titles can be used in place of English hooks, and card labels and lesson unlocks haven't changed.

| Surface | Studio asset |
| --- | --- |
| Campus NPC and cast avatar | `zahra-mentor-official.glb`, plus the rig-mounted cap |
| Welcome, Mentor bubble, coach, Campus signs | `zahra-avatar.webp` |
| Mentor panel | `zahra-full.webp` |
| Campus thumbnails | `zahra-cover.webp` with individual course illustrations |
| Starter video player covers | `/campus/posters/` (Internet, Money, and Web eras) |
| Interactive demo video poster | `zahra-demo.webp` |

The original MP4 and WebM clips are not changed by a skin update. To change the clothes worn inside the recordings, render their original scenes again with this rig and outfit. Preserve original voice timing, shot order, captions and scored decisions. Don't put a still, sticker or card over a playing video.

The Studio title’s **Try your first lesson** opens the Internet film and requests playback. If the browser blocks sound, it tries muted with a visible sound button. Normal Campus visits stay on the cover until Play; the learning-path choice is in Campus.

### Recorded Studio edition
On `studio-redesign`, the English Campus player now uses a separate set of 32 newly authored Studio films for the released chapters. These are **new field-note editions**, not re-skins of the old demonstrations: the game’s rigged Zahra NPC performs its own talk motion in a purpose-built Campus arcade, alongside timed teaching diagrams. Each clip reuses the corresponding released narration and English VTT. “Film options → Watch original film” keeps the earlier recordings available, while “Use original lesson” keeps the illustrated lesson. Junior/non-English routes and scoring retain their existing behaviour.

The demo uses the same ten-second Internet opener as Campus, `/demo/campus-mentor-studio-preview.mp4`. Other files are `/demo/campus-studio-*.mp4`; none is loaded by the city title. An individual film is requested when it is played. Outside Studio Preview the released media remain the default. The Studio download manifests point to the new films and require their English caption files.

Rebuild locally with the repo’s Vite server running in Studio Preview mode. With a provisioned Chromium/Playwright, Pillow, ffmpeg and ffprobe, run `tools/campus-film/record.py` to record the current game rig, then `render.py` with the frame and scratch directories, then `index.py`. The index step compares the AAC of every film byte for byte and checks duration, encoding, dimensions and caption presence before producing its checksum inventory. It makes no changes to lesson IDs, scores, economy, recorded narration or public original files.
