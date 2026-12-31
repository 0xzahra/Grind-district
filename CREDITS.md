# Project credits

- **Zahra Usman** — creator, founder and product direction.
- **Dot (AI assistant)** — development, learning-experience design, release verification and QA under Zahra’s direction.
- **Grok Bot (AI assistant)** — engineering, live-site operations, security/EAS preparation, and growth support under Zahra’s direction.
- **Grok Build (formerly Cursor)** — AI build and coding assistance under Zahra’s direction.
- **Claude (AI assistant)** — earlier engineering and code contributions under Zahra’s direction.
## Third-party assets and licences

All assets are free for commercial use. None are paid assets or ripped from games.

| Asset | Files | Author | Source | Licence |
|---|---|---|---|---|
| Microsoft Rocketbox Avatar Library: 17 rigged adults (Male_Adult_04/08/12/15/21, Business_Male_01/02/05, Female_Adult_01/03/06/10/11/15, Female_Party_02, Business_Female_01/03) and motion-capture clips (idle, walk, jog, run, talk) | public/models/figures/r2/*.glb, *.mask.png, motion-m.glb, motion-f.glb | Microsoft (original figures by Rocketbox Studios) | https://github.com/microsoft/Microsoft-Rocketbox | MIT (licence text in public/models/figures/r2/LICENSE-Rocketbox.txt) |
| RobotExpressive (Unit 4 robot) | public/models/chars/RobotExpressive.glb | Tomás Laulhé (three.js examples) | https://github.com/mrdoob/three.js/tree/dev/examples/models/gltf/RobotExpressive | CC0 1.0 |
| Surface sets for room floors and walls: wood_floor, marble_01, plastered_wall_04, fabric_pattern_07, rubber_tiles, concrete_pavers (colour, normal and roughness maps, 256 to 512 px WebP) | public/tex/surf/*.webp | Poly Haven (Rob Tuytel, Dimitrios Savva, Rico Cilliers and contributors) | https://polyhaven.com/textures | CC0 1.0 |
| Foliage and ground detail: leaves from island_tree_02, bark from tree_small_02, asphalt_02, leafy_grass, red_brick_03 | public/tex/nature/*.webp | Poly Haven (Rico Cilliers, Rob Tuytel, Dimitrios Savva and contributors) | https://polyhaven.com | CC0 1.0 |
| Kloofendal 48d Partly Cloudy (Pure Sky) HDRI | public/tex/sky.hdr | Greg Zaal, Jarod Guest | https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky | CC0 1.0 |

Processing: tools/pack-rocketbox.mjs (each figure becomes one skinned mesh on a 23-bone rig with one 1024x640 WebP atlas, about 3,500 to 5,000 triangles, meshopt-compressed, plus a baked colour-region mask) and tools/pack-tex.mjs (512x256 HDRI).

## Nov 2026 (world and graphics overhaul)

The art direction moved to flat, faceted low-poly with painted finishes, so the photo-scanned PBR texture sets
(Poly Haven) and the Kenney Car Kit models were removed from `public/`. Surfaces are now painted in code
(`src/facets.ts`), buildings come from `src/architecture.ts`, and cars, display models, garments and props are
built in code (`src/cars.ts`, `src/showcase.ts`, `src/garments.ts`, `src/drinkStand.ts`). No new third-party
assets were added. The sky HDRI and the robot model above are still in use.

## Nov 2026 (people)

The blocky Quaternius people were replaced with semi-realistic rigged figures from the Microsoft Rocketbox
Avatar Library (MIT), with its motion-captured idle, walk, jog, run and talk clips. The city, cars and props
stay faceted low-poly. Outfit colours from the Boutique are applied to each figure's texture through a baked
region mask (skin, hair, top, bottom, shoes), so the wardrobe and the skin-tone and hair choices still work.

## Nov 2026 (floors and walls)

Room floors and walls use real surface sets again (Poly Haven, CC0), packed by tools/pack-surfaces.mjs to
about 130 KB in total: oak boards, stone tiles, plaster relief, carpet and rubber. Low draws colour only;
Medium adds relief and sheen; High adds a mirror pass so polished floors reflect the room (src/surfaces.ts).

## Nov 2026 (surroundings)

The city is moving from faceted low-poly to a realistic look to match the new people. Trees are bark trunks
with crowns of photographed leaves (src/trees.ts); the ground keeps its painted layout but is made of
photographed stone slabs, asphalt and grass (src/groundDetail.ts); painted surfaces carry soft weathered
tone instead of flat facets (src/facets.ts). Textures are packed by tools/pack-nature.mjs.

## Nov 2026 (boutique)

The Boutique has two rails. Free: the outfits the city's figures already wear, exactly as they come, plus the
free separates. Premium (the Runway collection): complete looks on seven more Rocketbox figures (skirt suit,
blouse and pencil skirt, evening set, soirée set, tuxedo, tailored suit, thobe), couture colourways of the
abaya and tunic, and jewellery. Jewellery is built in code and measured to each figure's own ears, neck,
wrist and finger (src/humans.ts, `measure` and `jewels`), so it follows the body it is worn on.

## Nov 2026 (home, trading, type, buildings)

Home life (src/homeLife.ts): gas cooker, fridge with food, utensils, doors, bathroom, laundry, planter garden
and pool lounger are built in code from shared materials; no new model files.

Trading (src/exchange.ts, src/perps.ts): Spot, Perps and Convert on one card. Practice prices only. Practice
perpetuals keep their open positions in a device-side list next to the save; the save format is unchanged.

Type: Apple devices use their system face. Everywhere else the game uses Inter (Rasmus Andersson and
contributors, SIL Open Font License 1.1), bundled through the `@fontsource-variable/inter` package. The logo
is artwork and the certificate keeps its own lettering.

Buildings: brick and limestone facades reuse the photographs already listed above (red_brick_03 and the stone
surface set, Poly Haven, CC0), laid into the painted facades by src/architecture.ts.

## Campus narration

The English synthetic Campus mentor narration is produced with the existing
`scripts/gen-zahra-voice.py` workflow (Kokoro v1.0, `af_heart`, en-us).
It is the in-game synthetic character voice, not a recording of the founder.
The [Kokoro ONNX](https://github.com/thewh1teagle/kokoro-onnx) wrapper is MIT;
the [Kokoro model and voices](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.1)
are identified by the upstream project as Apache-2.0. The synthesis runtime,
model weights and voice embeddings are not bundled with the game; only the
rendered narration clips are distributed. The original game licence is unchanged.


## Detailed Studio cast

The full skinned Studio figures in `public/models/figures/r4/` are adapted from
[Avatar Studio](https://github.com/memoriesrohit/avatar-studio/tree/2fd9ec82fbe1613d40ae38aadcca3f410725f740)
by Rohit Biradar and the Microsoft Rocketbox Avatar Library. Both are MIT licensed.
The figures retain their original skin weights, normal and roughness maps and
selected facial morph targets. The game supplies its existing motion clips.
See the licence notices in the figure directories. No external model service is
called at runtime.
