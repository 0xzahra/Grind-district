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

The demo uses the same ten-second Internet opener as Campus: the native HD edition on a suitable connection and `/demo/campus-mentor-studio-preview.mp4` as the standard fallback. Other files are `/demo/campus-studio-*.mp4`; none is loaded by the city title. An individual film is requested when it is played. Outside Studio Preview the released media remain the default. The Studio download manifests point to the new films and require their English caption files.

Rebuild locally with the repo’s Vite server running in Studio Preview mode. With a provisioned Chromium/Playwright, Pillow, ffmpeg and ffprobe, run `tools/campus-film/record.py` to record the current game rig, then `render.py` with the frame and scratch directories, then `index.py`. The index step compares the AAC of every film byte for byte and checks duration, encoding, dimensions and caption presence before producing its checksum inventory. It makes no changes to lesson IDs, scores, economy, recorded narration or public original files.

### Presenter-led Watch lessons

The original Internet pilot is the creative reference: Zahra teaches in a real 3D room, with the illustration showing what her words mean. In adult English Studio Preview lessons, the existing interactive Watch player adds short shots of the official in-game Zahra in four purpose-built 3D sets. Trading uses a trading desk, wallet/safety a verification desk, Marketing & Selling and Life Skills a workshop, and the general lessons a Campus arcade. The existing animated diagrams, captions, beat navigation and quizzes are still used. The original released films are retained; use **Film options → Watch original film** to restore them. This change does not replace Read, Listen or Group, or change scoring, progress, certificate rules or the live game.

Narration reuses exact authored lines from the released Zahra voice library, supplemented with new recordings in the same established soft-spoken style. The recording starts and stops with the illustrated chapter; presenter shots are silent so there is no layered voice. Captions remain available if audio cannot load. Wallet Basics and Wallet Safety are separate teaching topics; the latter retains its original film. Speech motion uses smoothed audio amplitude and phrase pauses, not phoneme-level facial capture.

This is an in-app visual treatment, not a new MP4 export of every course. Existing standalone film downloads and lesson text/caption fallbacks are unchanged. For reproducibility, render each presenter set with `record.py <frames> 47321 <arcade|trading|safety|workshop>`, then encode the silent shot to `public/campus/presenter/<set>.mp4` (H.264, fast start) and a WebP poster from the same shot. Do not replace the original pilot asset or reuse incomplete recordings as if they covered another lesson.

### Trading and Wallet worked examples
Studio Watch uses new illustrated cutaways for the actual order-book prices, fee-aware risk sizing, expectancy, drawdown, close-versus-wick, chart zones, and Wallet storage and custody examples. The charts use synthetic candles and play-money numbers already authored in the lesson. The original shots and graded decisions are unchanged. The first diamond cutaway shows the wick and the close before revealing the two later closes in the next beat; it never treats a wick or chart formation as a guarantee.

The six previously caption-only Wallet beats now reuse the established Zara narration style. They cover receiving and authorising, custody, and connected versus offline signing. Wallet Safety’s original film and the Mentor bubble are unchanged.

### English narration completion (22 December 2026)
The Studio Preview has an exact authored recording for every audited beat (844 Watch beats and 284 quiz explanations), with the original lesson text and scoring intact. The audited local manifest has no missing entries. The 32 standalone portrait film editions remain distinct from the interactive Watch lessons.

### Native HD portrait edition

The Studio Preview includes all 32 standalone English Studio films in a verified native 1080×1920, 24 fps portrait inventory. Each HD clip renders the official 3D mentor in a suitable Studio set at 1080×1080 and draws the teaching graphic at native 1080×840. It preserves the original portrait clip's AAC narration byte for byte and its original duration; caption files, lesson sequence, decisions and reward records remain unchanged. Mouth timing follows the recording's audio envelope rather than a newly generated voice. It is a genuine new render rather than an upscale of the standard film.

Film options allows manual HD/Data Saver selection; constrained connections or the browser's Data Saver prefer the standard edition. An HD playback error safely falls back to the standard edition before the original; no clip changes the condition for a graded quiz. An offline download pack uses one quality throughout and keeps its original caption sources. This only affects Studio Preview and the existing recorded chapter inventory, not every interactive Watch beat, Junior route or language.

To author the HD edition, build the existing authoring set with Studio Preview enabled, serve it locally, and run `tools/campus-film/hd-batch.py <scratch-output> <port> [slugs...]` with a provisioned Chromium, Python/Playwright, Pillow and ffmpeg. Each candidate's native resolution, duration and audio are checked; `tools/campus-film/hd-install.py <scratch-output>` assembles the separate verified checksum inventory and posters. Retain all earlier editions.

### Mentor refit candidate (25 December 2026)

The isolated QA rig refit preserves the source atlas and all 23 joints/bind matrices. The shirt no longer follows calf weights; the neckline is closed with fitted mesh topology, the scarf tail is lifted, the duplicate cap is removed, and the small warm lip aperture is placed at the original face UV seam. The three static UI portraits are current rig renders (the small one is deliberately ivory). Reproduce using `node tools/campus-film/mentor-fit.mjs <archived-original.glb> <candidate.glb>` and `node tests/mentor-refit.verify.mjs <archived-original.glb> <candidate.glb>`. The fit script refuses a different input hash.

`mentor-refresh-film.py <slug> <empty-output-dir> <port> <set>` renders the native moving presenter against the original authorized audio envelope and retains the existing teaching-board imagery and sequence (re-encoded) and exact AAC streams of both 540×960 and 1080×1920 originals. It fingerprints the sources, rig, and set before resuming frame caches. It never writes public media. The 10-second Internet opener candidate passed duration, native dimensions and exact AAC checks; the remaining 31 pairs and four silent presenter sets have not yet been updated. Replace releases and checksum/poster inventory only after review for the complete set; retain the original editions.

The founder approved the verified refit and Internet opener for production on December 25. The candidate now contains both new opener resolutions, both posters and updated integrity inventory entries. Earlier original films remain available and the other 31 film pairs are unchanged. Browser playback, caption decoding and fallback were verified locally before release.

### Isolated two-chapter Money mentor refit (26 December 2026)

This media-only candidate refreshes the two short existing `money-exchange` and `money-price-and-savings` chapters, not the entire Money lesson. It uses the already approved official rig (SHA-256 `1e91860502dd585c715794c25d1056c84d5dc9e94728a68422fdfc0cabb61dd1`) in the same trading set with its original motion and exact original AAC envelope. The render was 132 and 159 native 1080-square moving presenter frames respectively, composited with the unchanged storyboard sequence and re-encoded at both existing 540×960 and 1080×1920 resolutions. Duration is 5.500s and 6.625s respectively, native HD 24 fps; no generated music/narration or trimmed audio. Matching AAC SHA-256 for both source and final editions is `75d4d144018e4a22e6edff6023c3aa89294207f31ed6129ba77324781accd4bb` (exchange) and `9ccdec26109472e4d2b0e8de8af6b58eb3701e893122ab7f3beea285d67ce84c` (price/savings). Full decode passed; all-frame lower-board SSIM was 0.997883/0.999317 and 0.997768/0.999207 (standard/HD). Actual moving frames and screenshots reviewed against the previous outfit; the two posters and exact inventory entry hashes/byte counts have been updated together. Original canonical films, captions, syllabus and quiz anchors are unchanged and prior Studio editions remain in the original main commit `388c26a8bd6a9d273d4d0fb5413ad7f26f408c0d`.

Actual local `/watch.html?lesson=money` in a fresh 390×844 Data Saver context (540×960), and a separate 1280×800 4g context (1080×1920), both played each entire original-length replacement chapter through to its genuine quiz. The existing first post-exchange question was correctly answered, and the second chapter then played through to its existing post-clip decision; audio bytes decoded and both English captions loaded in each clip, zero page errors or horizontal overflow. Initial metadata test before the user's Play gesture timed out because the player intentionally preloads on demand; corrected test explicitly used Play and the two completed scenario groups bring the cumulative targeted QA count to **181**, not real users or complete plays. TypeScript, core-quality and sparse production-flag local build passed. No full media-hydrated package run, physical device verification or live deployment is claimed in this batch.

Repeat with `tools/campus-film/mentor-refresh-film.py <slug> <new-scratch-dir> <authoring-port> trading` and `python tests/quality-mentor-refresh-pair.py <slug> <new-scratch-dir>` before changing the existing source paths; then use `tests/quality-money-refit.browser.py <local-preview-origin>` with a provisioned Chromium. Preserve the complete original inventories, replace only paired verified media and their matching posters/entries, and never publish a partial outfit batch as complete. The 54.25-second `money-budget` chapter, remaining 28 other pairs and four presenter sets still require refresh. This is an isolated media branch; live/backup unaffected pending owner approval.
