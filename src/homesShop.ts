// Luxury homes, whole-room looks and premium pieces: the catalogue, what you own, and the Homes panel.
// Everything is paid with in-game dollars. The 3D homes themselves live in homes.ts (loaded on the first visit).
// Kept beside the save (per save slot), so the save format is unchanged.
import { getSave, slotKey, spendInGame } from './state.ts'
import './realtyPhotos.css'
import './resaleShelf.css'
import {hasResaleShelf,resaleShelfView} from './resaleShelf.ts'

export type HomeId = 'duplex' | 'mansion' | 'penthouse' | 'skyhouse'
type OutsideHome = 'duplex' | 'mansion'
const supportsOutside = (id: HomeId | null): id is OutsideHome => id === 'duplex' || id === 'mansion'
export const HOMES: Array<{ id: HomeId; title: string; price: number; where: string; pitch: string; icon: string }> = [
  { id: 'duplex', title: 'Garden duplex', price: 9500, where: 'Green edge of town', icon: '🏡', pitch: 'Two floors joined by a glass lift and a floating stair, a walled garden and a plunge pool.' },
  { id: 'mansion', title: 'Hillside mansion', price: 32000, where: 'Hillside, south-east of the city', icon: '🏛️', pitch: 'Three levels joined by an escalator and a glass lift, a double-height hall, a cinema, a roof terrace with an infinity pool and a helipad.' },
  { id: 'penthouse', title: 'Crown penthouse', price: 48000, where: 'Top of the marina tower, 27 m up', icon: '🌇', pitch: 'A glass crown over the marina with an infinity pool on the terrace, looking across the whole district.' },
  { id: 'skyhouse', title: 'Sky house', price: 90000, where: 'Top of the Sky Tower, 110 m up', icon: '🏙️', pitch: 'Three levels on the tallest tower in town, a classic glass lift, an expansive rooftop infinity pool and a private terrace.' },
]

/** Actual default-model views from the free in-game tours; see scripts/capture-realty-previews.mjs. */
const HOME_PHOTO_ALT: Record<HomeId, string> = {
  duplex: 'Garden duplex: the glass front, walled lawn and plunge pool.',
  mansion: 'Hillside mansion: the glass-fronted house, garden and rooftop terrace.',
  penthouse: 'Crown penthouse: the glass pavilion and infinity-pool terrace above the marina.',
  skyhouse: 'Sky house: glass levels and the pool terrace above the city.',
}

export type StyleId = 'classic' | 'scandi' | 'cotswold' | 'midcentury' | 'hamptons' | 'mayfair' | 'loft' | 'malibu' | 'deco' | 'knightsbridge'
export type FloorId = 'oak' | 'walnut' | 'herringbone' | 'marble' | 'terrazzo' | 'tiles' | 'concrete' | 'slate' | 'carpet'
export type Palette = { wall: number; floor: FloorId | 'travertine'; sofa: number; accent: number; rug: number; metal: number; wood: number; art: number }
/** Whole looks: walls, floor, sofas, rugs, lamps and art change together in one tap. Original looks, named after places. */
export const STYLES: Array<{ id: StyleId; title: string; price: number; blurb: string; p: Palette }> = [
  { id: 'classic', title: 'Grind Classic', price: 0, blurb: 'Warm plaster, oak boards and a sand sofa. Every home starts here.', p: { wall: 0xe9e0d0, floor: 'oak', sofa: 0xc9b9a0, accent: 0x8a5a44, rug: 0xd8cbb6, metal: 0x6b5236, wood: 0xb08a62, art: 0x2f5d7c } },
  { id: 'scandi', title: 'Scandi Calm', price: 900, blurb: 'White walls, pale oak, a soft grey sofa and black lamps. Quiet and light.', p: { wall: 0xf3f1ec, floor: 'oak', sofa: 0x9ea3a6, accent: 0xd9cbb3, rug: 0xe4ddd0, metal: 0x1d1f22, wood: 0xd8c09a, art: 0x6f8a7a } },
  { id: 'cotswold', title: 'Cotswold Cottage', price: 1200, blurb: 'Cream walls, honey oak, a sage sofa and terracotta cushions. An English country sitting room.', p: { wall: 0xefe6d2, floor: 'oak', sofa: 0x8fa38a, accent: 0xb8613f, rug: 0xc9a77c, metal: 0x8a6a3a, wood: 0xa97c4f, art: 0x5b7a4a } },
  { id: 'midcentury', title: 'Mid-Century', price: 1600, blurb: 'Walnut, a mustard sofa, teal accents and brass. Sixties America, softened.', p: { wall: 0xf1e9dc, floor: 'walnut', sofa: 0xc99a2e, accent: 0x2f7a78, rug: 0xe2d4bb, metal: 0xb08d3c, wood: 0x6e4a30, art: 0xd2602c } },
  { id: 'hamptons', title: 'Hamptons Coast', price: 2000, blurb: 'Bright white, pale wood, linen sofas and navy stripes. A beach house on Long Island.', p: { wall: 0xf8f8f5, floor: 'oak', sofa: 0xeeeae1, accent: 0x1f3a64, rug: 0xc7d3dd, metal: 0xc9ced3, wood: 0xe0cdaf, art: 0x6aa0c8 } },
  { id: 'mayfair', title: 'Mayfair Townhouse', price: 2600, blurb: 'Deep green walls, a buttoned leather sofa, brass lamps and a Persian-style rug. Old London.', p: { wall: 0x2f4a3e, floor: 'walnut', sofa: 0x6b3a22, accent: 0xa8322a, rug: 0x7a2a26, metal: 0xc8a14a, wood: 0x5a3a26, art: 0xd9b36a } },
  { id: 'loft', title: 'Manhattan Loft', price: 3000, blurb: 'Charcoal walls, polished concrete, a cognac leather sectional and black steel.', p: { wall: 0x4a4b4e, floor: 'concrete', sofa: 0x8a4f26, accent: 0xd8cfc0, rug: 0x2b2c2e, metal: 0x16171a, wood: 0x6b4a32, art: 0xc23b2c } },
  { id: 'malibu', title: 'Malibu Modern', price: 3600, blurb: 'Sand walls, travertine floors, a white boucle sofa and terracotta. California light.', p: { wall: 0xe8dccb, floor: 'travertine', sofa: 0xf2eee6, accent: 0xc0653d, rug: 0xd9c7ad, metal: 0xc6a46a, wood: 0xb79064, art: 0xe0a15c } },
  { id: 'deco', title: 'Art Deco', price: 5200, blurb: 'Black walls, white marble, emerald velvet and gold. A 1920s grand hotel.', p: { wall: 0x17181b, floor: 'marble', sofa: 0x1f6b4e, accent: 0xd4af37, rug: 0x0f3b2c, metal: 0xd4af37, wood: 0x2a1c14, art: 0xd4af37 } },
  { id: 'knightsbridge', title: 'Knightsbridge Gold', price: 9000, blurb: 'Ivory walls, white marble, cream velvet, gold and a crystal chandelier. The top of the market.', p: { wall: 0xf4efe4, floor: 'marble', sofa: 0xefe5d0, accent: 0xc9a24a, rug: 0xe9dcc4, metal: 0xd9b45a, wood: 0x3b2a1e, art: 0xb48a3c } },
]

export type LuxeId = 'piano' | 'chandelier' | 'lounge' | 'sculpture' | 'painting' | 'aquarium' | 'winewall' | 'cinema' | 'fireplace' | 'telescope' | 'palms' | 'barcart'
export const LUXE: Array<{ id: LuxeId; title: string; price: number; blurb: string; icon: string }> = [
  { id: 'palms', title: 'Potted palm trio', price: 350, icon: '🌴', blurb: 'Three kentia palms in stone planters.' },
  { id: 'barcart', title: 'Brass bar cart', price: 420, icon: '🍸', blurb: 'Glass shelves, decanters and two tumblers.' },
  { id: 'telescope', title: 'Brass telescope', price: 650, icon: '🔭', blurb: 'On a walnut tripod. Best by a big window.' },
  { id: 'lounge', title: 'Leather lounge chair', price: 900, icon: '💺', blurb: 'Moulded walnut shell, black leather and an ottoman. A design classic, in its own manner.' },
  { id: 'fireplace', title: 'Marble fireplace', price: 1300, icon: '🔥', blurb: 'A carved surround with a living flame.' },
  { id: 'sculpture', title: 'Marble sculpture', price: 1400, icon: '🗿', blurb: 'An abstract figure on a plinth.' },
  { id: 'chandelier', title: 'Crystal chandelier', price: 1600, icon: '💎', blurb: 'Three tiers of crystal over the living room.' },
  { id: 'winewall', title: 'Wine wall', price: 1900, icon: '🍷', blurb: 'A glass-fronted, lit wall of bottles.' },
  { id: 'aquarium', title: 'Reef aquarium', price: 2200, icon: '🐠', blurb: 'A long tank of coral and slow fish.' },
  { id: 'cinema', title: 'Home cinema wall', price: 2500, icon: '🎬', blurb: 'A wall-sized screen and two recliners.' },
  { id: 'piano', title: 'Grand piano', price: 2800, icon: '🎹', blurb: 'Gloss black, lid up.' },
  { id: 'painting', title: 'Old-master style painting', price: 3600, icon: '🖼️', blurb: 'A gilt-framed landscape in the manner of the Dutch masters (an original, not a copy).' },
]

/** Floors on their own: lay any floor you own in any home you own, whatever its look. Oak comes with every home. */
export const FLOORS: Array<{ id: FloorId; title: string; price: number; blurb: string; swatch: string }> = [
  { id: 'oak', title: 'Oak boards', price: 0, blurb: 'Honey oak planks. Every home has these.', swatch: 'linear-gradient(90deg,#d6b286,#c49b6c 50%,#d9b98f)' },
  { id: 'walnut', title: 'Walnut boards', price: 1200, blurb: 'Dark, warm walnut planks.', swatch: 'linear-gradient(90deg,#76503a,#5e3e2c 50%,#7d5640)' },
  { id: 'herringbone', title: 'Herringbone parquet', price: 1200, blurb: 'Short oak blocks laid in a zig-zag. A Paris apartment classic.', swatch: 'repeating-linear-gradient(45deg,#cfa775 0 8px,#b98d5b 8px 16px)' },
  { id: 'marble', title: 'White marble', price: 1200, blurb: 'Polished slabs with soft grey veins.', swatch: 'linear-gradient(135deg,#f4f2ee,#dcdcdf 60%,#f4f2ee)' },
  { id: 'terrazzo', title: 'Terrazzo', price: 1200, blurb: 'Speckled stone chips set in cream. Cheerful and hard-wearing.', swatch: 'radial-gradient(circle at 30% 40%,#c9746a 0 3px,transparent 4px),radial-gradient(circle at 70% 60%,#6f8f86 0 3px,transparent 4px),#eee6da' },
  { id: 'tiles', title: 'Patterned tiles', price: 1200, blurb: 'Blue and cream encaustic-style tiles, laid square.', swatch: 'conic-gradient(#2f5d86 0 25%,#efe7d6 0 50%,#2f5d86 0 75%,#efe7d6 0)' },
  { id: 'concrete', title: 'Polished concrete', price: 1200, blurb: 'Smooth grey, a gallery floor.', swatch: '#8f8f8b' },
  { id: 'slate', title: 'Slate flags', price: 1200, blurb: 'Big dark slate stones with fine joints.', swatch: 'linear-gradient(135deg,#4b5157,#3a3f44)' },
  { id: 'carpet', title: 'Soft carpet', price: 1200, blurb: 'Deep wall-to-wall carpet in oat. Quiet underfoot.', swatch: '#cbbba3' },
]

/** Lamp light: the colour every lamp in a home shines, real light on the room. Free to change. */
export type LampId = 'warm' | 'cool' | 'candle' | 'red' | 'pink' | 'purple' | 'blue' | 'cyan' | 'green' | 'yellow' | 'off'
export const LAMPS: Array<{ id: LampId; title: string; color: number }> = [
  { id: 'warm', title: 'Warm white', color: 0xffd6a0 }, { id: 'cool', title: 'Cool white', color: 0xe6efff }, { id: 'candle', title: 'Candle', color: 0xff9a3c },
  { id: 'red', title: 'Red', color: 0xff3b30 }, { id: 'pink', title: 'Pink', color: 0xff6fb5 }, { id: 'purple', title: 'Purple', color: 0xa45cff },
  { id: 'blue', title: 'Blue', color: 0x3d6bff }, { id: 'cyan', title: 'Cyan', color: 0x35e0ff }, { id: 'green', title: 'Green', color: 0x42e07a },
  { id: 'yellow', title: 'Yellow', color: 0xffe14a }, { id: 'off', title: 'Off', color: 0x000000 },
]

/** Colours for recolouring chairs, sofas, tables and beds (free, in Arrange). */
export const TINTS: number[] = [0xefe7da, 0xc9b9a0, 0x8a6448, 0x3b2a1e, 0x9ea3a6, 0x2b2d31, 0x8fa38a, 0x1f6b4e, 0x2f5d86, 0x1f3a64, 0xc99a2e, 0xc0653d, 0xa8322a, 0xd98fa6, 0x7d5ba6, 0xf2f2f0]

/** The furniture catalogue: everyday pieces to buy for a home you own (in-game dollars), placed with Arrange.
 *  `tint` marks the pieces you can recolour for free; `lamp` pieces shine with the home's lamp colour. */
export type FurnGroup = 'Seating' | 'Tables' | 'Beds' | 'Storage' | 'Lighting' | 'Decor' | 'Play' | 'Garden'
export type FurnTint = 'seat' | 'table' | 'bed'
export const FURN: Array<{ id: string; title: string; icon: string; price: number; group: FurnGroup; foot: [number, number]; tint?: FurnTint; lamp?: boolean }> = [
  { id: 'f-chair', title: 'Dining chair', icon: '🪑', price: 90, group: 'Seating', foot: [0.5, 0.5], tint: 'seat' },
  { id: 'f-barstools', title: 'Two bar stools', icon: '🪑', price: 140, group: 'Seating', foot: [1.1, 0.5], tint: 'seat' },
  { id: 'f-wingback', title: 'Wingback chair', icon: '💺', price: 420, group: 'Seating', foot: [0.9, 0.9], tint: 'seat' },
  { id: 'f-rocker', title: 'Rocking chair', icon: '🪑', price: 260, group: 'Seating', foot: [0.7, 1.0], tint: 'seat' },
  { id: 'f-beanbag', title: 'Bean bag', icon: '🫘', price: 120, group: 'Seating', foot: [0.9, 0.9], tint: 'seat' },
  { id: 'f-pouf', title: 'Round pouf', icon: '🟤', price: 80, group: 'Seating', foot: [0.6, 0.6], tint: 'seat' },
  { id: 'f-loveseat', title: 'Two-seat loveseat', icon: '🛋️', price: 680, group: 'Seating', foot: [1.7, 0.9], tint: 'seat' },
  { id: 'f-daybed', title: 'Daybed', icon: '🛋️', price: 760, group: 'Seating', foot: [2.0, 0.9], tint: 'seat' },
  { id: 'f-office', title: 'Office chair', icon: '🪑', price: 240, group: 'Seating', foot: [0.6, 0.6], tint: 'seat' },
  { id: 'f-eggchair', title: 'Hanging egg chair', icon: '🥚', price: 640, group: 'Seating', foot: [1.0, 1.0], tint: 'seat' },
  { id: 'f-floorcush', title: 'Floor cushions', icon: '🟫', price: 110, group: 'Seating', foot: [0, 0], tint: 'seat' },
  { id: 'f-sidetable', title: 'Round side table', icon: '⚪', price: 120, group: 'Tables', foot: [0.5, 0.5], tint: 'table' },
  { id: 'f-console', title: 'Console table', icon: '▭', price: 260, group: 'Tables', foot: [1.4, 0.4], tint: 'table' },
  { id: 'f-rounddining', title: 'Round dining table', icon: '🍽️', price: 720, group: 'Tables', foot: [2.0, 2.0], tint: 'table' },
  { id: 'f-nesting', title: 'Nesting tables', icon: '◻️', price: 180, group: 'Tables', foot: [0.8, 0.5], tint: 'table' },
  { id: 'f-nightstand', title: 'Bedside table', icon: '🗄️', price: 140, group: 'Tables', foot: [0.5, 0.45], tint: 'table' },
  { id: 'f-gamingdesk', title: 'Gaming desk', icon: '🖥️', price: 900, group: 'Tables', foot: [1.6, 0.8], tint: 'table' },
  { id: 'f-tvunit', title: 'Low media unit', icon: '📺', price: 380, group: 'Tables', foot: [2.0, 0.45], tint: 'table' },
  { id: 'f-bartable', title: 'High bar table', icon: '🍸', price: 220, group: 'Tables', foot: [0.7, 0.7], tint: 'table' },
  { id: 'f-singlebed', title: 'Single bed', icon: '🛏️', price: 420, group: 'Beds', foot: [1.1, 2.1], tint: 'bed' },
  { id: 'f-canopybed', title: 'Four-poster bed', icon: '🛏️', price: 1800, group: 'Beds', foot: [2.0, 2.3], tint: 'bed' },
  { id: 'f-bunkbed', title: 'Bunk beds', icon: '🛏️', price: 760, group: 'Beds', foot: [1.1, 2.1], tint: 'bed' },
  { id: 'f-platformbed', title: 'Low platform bed', icon: '🛏️', price: 980, group: 'Beds', foot: [2.2, 2.3], tint: 'bed' },
  { id: 'f-bookcase', title: 'Tall bookcase', icon: '📚', price: 340, group: 'Storage', foot: [1.0, 0.4] },
  { id: 'f-sideboard', title: 'Sideboard', icon: '🗄️', price: 460, group: 'Storage', foot: [1.8, 0.5] },
  { id: 'f-wardrobe', title: 'Wardrobe', icon: '🚪', price: 520, group: 'Storage', foot: [1.4, 0.6] },
  { id: 'f-shelves', title: 'Ladder shelf', icon: '🪜', price: 150, group: 'Storage', foot: [0.8, 0.45] },
  { id: 'f-arclamp', title: 'Arc floor lamp', icon: '💡', price: 280, group: 'Lighting', foot: [0.5, 0.5], lamp: true },
  { id: 'f-tablelamp', title: 'Table lamp on a stand', icon: '💡', price: 160, group: 'Lighting', foot: [0.5, 0.5], lamp: true },
  { id: 'f-pendant', title: 'Pendant cluster', icon: '💡', price: 340, group: 'Lighting', foot: [0, 0], lamp: true },
  { id: 'f-lantern', title: 'Floor lantern', icon: '🏮', price: 140, group: 'Lighting', foot: [0.4, 0.4], lamp: true },
  { id: 'f-neon', title: 'Neon wave sign', icon: '〰️', price: 300, group: 'Lighting', foot: [0, 0], lamp: true },
  { id: 'f-floorvase', title: 'Floor vase with branches', icon: '🏺', price: 110, group: 'Decor', foot: [0.4, 0.4] },
  { id: 'f-clock', title: 'Standing clock', icon: '🕰️', price: 480, group: 'Decor', foot: [0.5, 0.4] },
  { id: 'f-globe', title: 'Globe on a stand', icon: '🌍', price: 190, group: 'Decor', foot: [0.5, 0.5] },
  { id: 'f-roundrug', title: 'Round rug', icon: '⭕', price: 160, group: 'Decor', foot: [0, 0] },
  { id: 'f-runner', title: 'Striped runner', icon: '▬', price: 120, group: 'Decor', foot: [0, 0] },
  { id: 'f-curtains', title: 'Floor-length curtains', icon: '🪟', price: 230, group: 'Decor', foot: [2.2, 0.2] },
  { id: 'f-fig', title: 'Fiddle-leaf fig', icon: '🌿', price: 140, group: 'Decor', foot: [0.6, 0.6] },
  { id: 'f-cactus', title: 'Cactus trio', icon: '🌵', price: 90, group: 'Decor', foot: [0.8, 0.4] },
  { id: 'f-pooltable', title: 'Pool table', icon: '🎱', price: 1400, group: 'Play', foot: [2.6, 1.5] },
  { id: 'f-pingpong', title: 'Table tennis table', icon: '🏓', price: 820, group: 'Play', foot: [2.8, 1.6] },
  { id: 'f-arcade', title: 'Arcade cabinet', icon: '🕹️', price: 950, group: 'Play', foot: [0.8, 0.8] },
  { id: 'f-treadmill', title: 'Treadmill', icon: '🏃', price: 880, group: 'Play', foot: [0.9, 1.9] },
  { id: 'f-yoga', title: 'Yoga mat and blocks', icon: '🧘', price: 60, group: 'Play', foot: [0, 0] },
  { id: 'f-records', title: 'Record player', icon: '🎶', price: 360, group: 'Play', foot: [0.8, 0.5] },
  { id: 'f-bbq', title: 'Garden grill', icon: '🍖', price: 420, group: 'Garden', foot: [1.1, 0.7] },
  { id: 'f-parasol', title: 'Parasol and two chairs', icon: '⛱️', price: 540, group: 'Garden', foot: [1.6, 1.6] },
  { id: 'f-hammock', title: 'Hammock on a frame', icon: '🌴', price: 390, group: 'Garden', foot: [3.0, 1.0] },
]
export const FURN_BY_ID = new Map(FURN.map((f) => [f.id, f]))

/** The outside of the garden duplex and the hillside mansion: wall finish, wall colour, roof and a glass wall. */
export type FinishId = 'plaster' | 'brick' | 'stone' | 'timber' | 'concrete' | 'tile'
export const FINISHES: Array<{ id: FinishId; title: string; price: number; swatch: string }> = [
  { id: 'plaster', title: 'Smooth plaster', price: 0, swatch: '#eae2d3' },
  { id: 'brick', title: 'Brick', price: 900, swatch: 'repeating-linear-gradient(0deg,#a9563c 0 7px,#d9cbb8 7px 8px)' },
  { id: 'stone', title: 'Stone blocks', price: 900, swatch: 'linear-gradient(135deg,#cbbfa8,#a99c84)' },
  { id: 'timber', title: 'Timber cladding', price: 900, swatch: 'repeating-linear-gradient(90deg,#8a5e3c 0 9px,#6e4a30 9px 10px)' },
  { id: 'concrete', title: 'Board concrete', price: 900, swatch: '#9a9893' },
  { id: 'tile', title: 'Glazed tile', price: 900, swatch: 'repeating-linear-gradient(0deg,#3f7f86 0 6px,#e8efe9 6px 7px)' },
]
export const WALL_COLOURS: Array<{ title: string; color: number }> = [
  { title: 'Natural', color: 0xffffff }, { title: 'Ivory', color: 0xf3ead8 }, { title: 'Sand', color: 0xe2cfae }, { title: 'Sage', color: 0xb9c7ae },
  { title: 'Blush', color: 0xecc6bd }, { title: 'Terracotta', color: 0xc98466 }, { title: 'Slate blue', color: 0x8fa3b8 }, { title: 'Charcoal', color: 0x5a5c60 },
]
export type RoofId = 'flat' | 'slate' | 'clay' | 'zinc' | 'copper' | 'green'
export const ROOFS: Array<{ id: RoofId; title: string; price: number; swatch: string }> = [
  { id: 'flat', title: 'Flat roof', price: 0, swatch: '#9b9b96' },
  { id: 'slate', title: 'Slate tiles', price: 1100, swatch: 'repeating-linear-gradient(0deg,#3d434a 0 6px,#2c3136 6px 7px)' },
  { id: 'clay', title: 'Clay tiles', price: 1100, swatch: 'repeating-linear-gradient(0deg,#b8613e 0 6px,#8f4a2e 6px 7px)' },
  { id: 'zinc', title: 'Zinc seams', price: 1100, swatch: 'repeating-linear-gradient(90deg,#7d8790 0 8px,#626b73 8px 9px)' },
  { id: 'copper', title: 'Green copper', price: 1100, swatch: 'linear-gradient(135deg,#6fae99,#4f8c79)' },
  { id: 'green', title: 'Living green roof', price: 1100, swatch: 'radial-gradient(circle at 40% 40%,#8fbf5a 0 4px,transparent 5px),#5f8f3e' },
]
export const GLASS_WALL_PRICE = 2400
export type Outside = { finish: FinishId; colour: number; roof: RoofId; glass: boolean }
const OUTSIDE0: Outside = { finish: 'plaster', colour: 0xffffff, roof: 'flat', glass: false }

export type Placed = { key: string; id: string; x: number; z: number; r: number; lv: number }
type Store = {
  owned: HomeId[]; styles: StyleId[]; style: Partial<Record<HomeId, StyleId>>; luxe: Partial<Record<HomeId, LuxeId[]>>; layout: Partial<Record<HomeId, Record<string, [number, number, number]>>>
  floors: FloorId[]; floor: Partial<Record<HomeId, FloorId>>; lamp: Partial<Record<HomeId, LampId>>; furn: Partial<Record<HomeId, string[]>>; tint: Partial<Record<HomeId, Record<string, number>>>
  finishes: FinishId[]; roofs: RoofId[]; out: Partial<Record<HomeId, Outside>>
}
const key = () => `${slotKey()}.homes`
const blank = (): Store => ({ owned: [], styles: ['classic'], style: {}, luxe: {}, layout: {}, floors: ['oak'], floor: {}, lamp: {}, furn: {}, tint: {}, finishes: ['plaster'], roofs: ['flat'], out: {} })
export function readHomes(): Store {
  try { return { ...blank(), ...(JSON.parse(localStorage.getItem(key()) ?? '{}') as Partial<Store>) } } catch { return blank() }
}
export function writeHomes(s: Store): void {
  try { localStorage.setItem(key(), JSON.stringify(s)) } catch { /* private mode */ }
  window.dispatchEvent(new Event('gd:homes-changed'))
}
export const ownsHome = (id: HomeId) => readHomes().owned.includes(id)
export const styleOf = (id: HomeId): (typeof STYLES)[number] => STYLES.find((s) => s.id === (readHomes().style[id] ?? 'classic')) ?? STYLES[0]!

export function buyHome(id: HomeId): { ok: boolean; message: string } {
  const h = HOMES.find((x) => x.id === id)!
  const s = readHomes()
  if (s.owned.includes(id)) return { ok: false, message: `The ${h.title.toLowerCase()} is already yours.` }
  const paid = spendInGame(h.price, `Bought the ${h.title.toLowerCase()}`, h.where)
  if (!paid.ok) return paid
  s.owned.push(id)
  writeHomes(s)
  return { ok: true, message: `The ${h.title.toLowerCase()} is yours. Welcome home.` }
}
/** Owning a look lets you apply it to any home you own, as often as you like. */
export function buyStyle(id: StyleId): { ok: boolean; message: string } {
  const st = STYLES.find((x) => x.id === id)!
  const s = readHomes()
  if (s.styles.includes(id)) return { ok: true, message: `${st.title} is already yours.` }
  const paid = spendInGame(st.price, `Bought the ${st.title} look`, 'Whole-room style for your homes')
  if (!paid.ok) return paid
  s.styles.push(id)
  writeHomes(s)
  return { ok: true, message: `${st.title} is yours. Apply it to any home you own.` }
}
export function applyStyle(home: HomeId, id: StyleId): { ok: boolean; message: string } {
  const s = readHomes()
  if (!s.owned.includes(home)) return { ok: false, message: 'Buy the home first.' }
  if (!s.styles.includes(id)) return { ok: false, message: 'Buy the look first, or try it on.' }
  s.style[home] = id
  writeHomes(s)
  return { ok: true, message: `${STYLES.find((x) => x.id === id)!.title} applied.` }
}
export function buyLuxe(home: HomeId, id: LuxeId): { ok: boolean; message: string } {
  const it = LUXE.find((x) => x.id === id)!
  const s = readHomes()
  if (!s.owned.includes(home)) return { ok: false, message: 'Buy the home first.' }
  const list = s.luxe[home] ?? []
  if (list.includes(id)) return { ok: false, message: `The ${it.title.toLowerCase()} is already in this home.` }
  const paid = spendInGame(it.price, `Bought a ${it.title.toLowerCase()}`, HOMES.find((x) => x.id === home)!.title)
  if (!paid.ok) return paid
  s.luxe[home] = [...list, id]
  writeHomes(s)
  return { ok: true, message: `The ${it.title.toLowerCase()} is in. Tap Arrange to move it.` }
}
export function saveLayout(home: HomeId, pieceKey: string, x: number, z: number, r: number): void {
  const s = readHomes()
  const l = (s.layout[home] ??= {})
  l[pieceKey] = [Math.round(x * 100) / 100, Math.round(z * 100) / 100, Math.round(r * 100) / 100]
  writeHomes(s)
}
export function resetLayout(home: HomeId): void { const s = readHomes(); delete s.layout[home]; writeHomes(s) }

const titleOf = (home: HomeId) => HOMES.find((x) => x.id === home)!.title
/** Buy a floor once (in-game dollars), then lay it in any home you own as often as you like. */
export function layFloor(home: HomeId | null, id: FloorId): { ok: boolean; message: string } {
  const f = FLOORS.find((x) => x.id === id)!
  const s = readHomes()
  if (!s.floors.includes(id)) {
    const paid = spendInGame(f.price, `Bought ${f.title.toLowerCase()}`, 'Floor for your homes')
    if (!paid.ok) return paid
    s.floors.push(id)
  }
  if (home && s.owned.includes(home)) s.floor[home] = id
  writeHomes(s)
  return { ok: true, message: home && s.owned.includes(home) ? `${f.title} laid in your ${titleOf(home).toLowerCase()}. Visitors see it too.` : `${f.title} is yours. Lay it in any home you own.` }
}
export function setLamp(home: HomeId, id: LampId): void { const s = readHomes(); if (!s.owned.includes(home)) return; s.lamp[home] = id; writeHomes(s) }
export function lampOf(home: HomeId): LampId { return readHomes().lamp[home] ?? 'warm' }
export function buyFurn(home: HomeId, id: string): { ok: boolean; message: string } {
  const it = FURN_BY_ID.get(id)
  const s = readHomes()
  if (!it) return { ok: false, message: 'That piece is not in the catalogue.' }
  if (!s.owned.includes(home)) return { ok: false, message: 'Buy the home first.' }
  const list = s.furn[home] ?? []
  if (list.length >= 40) return { ok: false, message: 'This home is full: 40 pieces is the most it holds.' }
  if (list.filter((x) => x === id).length >= 4) return { ok: false, message: `Four ${it.title.toLowerCase()}s is the most for one home.` }
  const paid = spendInGame(it.price, `Bought a ${it.title.toLowerCase()}`, titleOf(home))
  if (!paid.ok) return paid
  s.furn[home] = [...list, id]
  writeHomes(s)
  return { ok: true, message: `The ${it.title.toLowerCase()} is in. Tap Arrange in the home to move it${it.tint ? ' or change its colour' : ''}.` }
}
/** Recolour a chair, sofa, table or bed: free. `color` null puts the original colour back. */
export function setTint(home: HomeId, pieceKey: string, color: number | null): void {
  const s = readHomes()
  if (!s.owned.includes(home)) return
  const t = (s.tint[home] ??= {})
  if (color === null) delete t[pieceKey]; else t[pieceKey] = color
  writeHomes(s)
}
export const outsideOf = (home: HomeId): Outside => ({ ...OUTSIDE0, ...(readHomes().out[home] ?? {}) })
/** Outside kit: finishes and roofs are bought once and used on any home; the colour is free; the glass wall is per home. */
export function setOutside(home: HomeId, change: Partial<Outside>): { ok: boolean; message: string } {
  const s = readHomes()
  if (!s.owned.includes(home)) return { ok: false, message: 'Buy the home first.' }
  const cur = { ...OUTSIDE0, ...(s.out[home] ?? {}) }
  if (change.finish && !s.finishes.includes(change.finish)) {
    const f = FINISHES.find((x) => x.id === change.finish)!
    const paid = spendInGame(f.price, `Bought ${f.title.toLowerCase()} walls`, 'Outside kit for your homes')
    if (!paid.ok) return paid
    s.finishes.push(change.finish)
  }
  if (change.roof && !s.roofs.includes(change.roof)) {
    const r = ROOFS.find((x) => x.id === change.roof)!
    const paid = spendInGame(r.price, `Bought a ${r.title.toLowerCase()}`, 'Outside kit for your homes')
    if (!paid.ok) return paid
    s.roofs.push(change.roof)
  }
  if (change.glass && !cur.glass) {
    const paid = spendInGame(GLASS_WALL_PRICE, 'Full glass wall', titleOf(home))
    if (!paid.ok) return paid
  }
  s.out[home] = { ...cur, ...change }
  writeHomes(s)
  return { ok: true, message: change.glass ? 'A full glass wall in slim frames. The garden comes inside.' : change.glass === false ? 'The solid wall is back.' : 'Done. Step into the garden to see it.' }
}

/** Everything that makes a home look like yours: sent with a home invite so visitors see the same room. */
export type HomeLook = { style: StyleId; floor: FloorId | null; lamp: LampId; luxe: LuxeId[]; furn: string[]; layout: Record<string, [number, number, number]>; tint: Record<string, number>; out: Outside }
export function lookOf(home: HomeId): HomeLook {
  const s = readHomes()
  return { style: s.style[home] ?? 'classic', floor: s.floor[home] ?? null, lamp: s.lamp[home] ?? 'warm', luxe: s.luxe[home] ?? [], furn: s.furn[home] ?? [], layout: s.layout[home] ?? {}, tint: s.tint[home] ?? {}, out: outsideOf(home) }
}
/** A look from another player is checked piece by piece: only known ids, finite numbers and sane sizes are kept. */
export function cleanLook(raw: unknown): HomeLook | null {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as Record<string, unknown>
  const num = (v: unknown, lo: number, hi: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : null)
  const style = STYLES.find((x) => x.id === r.style)?.id ?? 'classic'
  const floor = FLOORS.find((x) => x.id === r.floor)?.id ?? null
  const lamp = LAMPS.find((x) => x.id === r.lamp)?.id ?? 'warm'
  const luxe = (Array.isArray(r.luxe) ? r.luxe : []).filter((x): x is LuxeId => LUXE.some((l) => l.id === x)).slice(0, LUXE.length)
  const furn = (Array.isArray(r.furn) ? r.furn : []).filter((x): x is string => typeof x === 'string' && FURN_BY_ID.has(x)).slice(0, 40)
  const layout: Record<string, [number, number, number]> = {}
  if (r.layout && typeof r.layout === 'object') for (const [k, v] of Object.entries(r.layout as Record<string, unknown>).slice(0, 120)) {
    if (!/^[a-z0-9-]{1,40}$/i.test(k) || !Array.isArray(v)) continue
    const [x, z, a] = [num(v[0], -400, 400), num(v[1], -400, 400), num(v[2], -20, 20)]
    if (x !== null && z !== null && a !== null) layout[k] = [x, z, a]
  }
  const tint: Record<string, number> = {}
  if (r.tint && typeof r.tint === 'object') for (const [k, v] of Object.entries(r.tint as Record<string, unknown>).slice(0, 80)) { const c = num(v, 0, 0xffffff); if (/^[a-z0-9-]{1,40}$/i.test(k) && c !== null) tint[k] = Math.round(c) }
  const o = (r.out && typeof r.out === 'object' ? r.out : {}) as Record<string, unknown>
  const out: Outside = {
    finish: FINISHES.find((x) => x.id === o.finish)?.id ?? 'plaster',
    colour: Math.round(num(o.colour, 0, 0xffffff) ?? 0xffffff),
    roof: ROOFS.find((x) => x.id === o.roof)?.id ?? 'flat',
    glass: o.glass === true,
  }
  return { style, floor, lamp, luxe, furn, layout, tint, out }
}

// ---------------------------------------------------------------- the Homes panel

type H = { para: (text: string, c?: string) => HTMLElement; button: (text: string, c: string, f: () => void) => HTMLElement; finish: (m: string) => void; reopen: () => void; starter?: { label: string; claimed: boolean; open: () => void; goHome?: () => void } }
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n }
const usd = (n: number) => `$${n.toLocaleString('en-US')}`
let tab: 'homes' | 'styles' | 'floors' | 'furniture' | 'luxe' | 'outside' | 'resale' = 'homes'
let furnGroup: FurnGroup = 'Seating'
/** Open the Homes panel on a given tab next time (the in-home Lights key opens Furniture). */
export function homesTab(t: typeof tab): void { tab = t }
const hex = (c: number) => `#${c.toString(16).padStart(6, '0')}`
/** Which home the Styles and Luxury tabs act on: the one you are in, else your newest. */
export let homeInView: HomeId | null = null
export function setHomeInView(id: HomeId | null): void { homeInView = id }
const go = (detail: Record<string, unknown>) => window.dispatchEvent(new CustomEvent('gd:home', { detail }))

export function homesNodes(h: H): HTMLElement[] {
  const s = readHomes()
  const bal = getSave().ledger
  const target: HomeId | null = homeInView && s.owned.includes(homeInView) ? homeInView : s.owned[s.owned.length - 1] ?? null
  // An exterior applies to a specific owned home, not to a different house while the player is inside one.
  const outer = homeInView
    ? supportsOutside(homeInView) && s.owned.includes(homeInView) ? homeInView : null
    : [...s.owned].reverse().find(supportsOutside) ?? null
  if (!outer && tab === 'outside') tab = 'homes'
  if (!hasResaleShelf() && tab === 'resale') tab = 'homes'
  const tabs = el('div', `homes-tabs${outer ? ' has-outside' : ''}`)
  tabs.setAttribute('role', 'group')
  tabs.setAttribute('aria-label', 'Realty categories')
  for (const [id, label] of [['homes', 'Homes'], ['styles', 'Styles'], ['floors', 'Floors'], ['furniture', 'Furniture'], ['luxe', 'Luxury'], ['outside', 'Outside'], ['resale', 'Resale']] as const) {
    if (id === 'outside' && !outer) continue
    if (id === 'resale' && !hasResaleShelf()) continue
    const control = h.button(label, 'realty-tab', () => {
      const wasFocused = document.activeElement === control
      tab = id
      h.reopen()
      if (wasFocused) document.querySelector<HTMLButtonElement>('#sheet .realty-tab[aria-pressed="true"]')?.focus({ preventScroll: true })
    })
    control.setAttribute('aria-pressed', String(tab === id))
    tabs.append(control)
  }
  const out: HTMLElement[] = [tabs]
  if (tab === 'homes') {
    out.push(h.para(`Grind Realty. ${h.starter ? 'Your starter room is free. Upgraded homes use in-game dollars and stay yours.' : 'Every home is paid with in-game dollars and stays yours.'} Book a free viewing first. You have ${usd(Math.floor(bal))}.`, 'muted'))
    if (!outer) out.push(h.para(homeInView && !supportsOutside(homeInView)
      ? 'This home has a fixed exterior. The Outside kit is for an owned Garden duplex or Hillside mansion.'
      : 'The Outside kit is available once you own the Garden duplex or Hillside mansion.', 'muted realty-outside-note'))
    const catalog = el('div', 'home-catalog')
    if (h.starter) {
      const starter = h.starter
      const card = el('div', 'home-card home-starter')
      const head = el('div', 'home-head')
      head.append(el('b', '', 'Starter home'), el('span', 'home-price', 'Free'))
      const row = el('div', 'home-acts')
      if (starter.goHome) row.append(h.button('Go home', 'primary', starter.goHome))
      row.append(h.button('House details', starter.goHome ? 'ghost' : 'primary', starter.open))
      card.append(head, el('p', 'home-where', starter.label),
        el('p', 'home-pitch', starter.claimed ? 'Your free home · key claimed.' : 'Your free home · claim your key.'), row)
      catalog.append(card)
    }
    for (const home of HOMES) {
      const own = s.owned.includes(home.id)
      const card = el('div', 'home-card')
      const photo = el('img', 'home-photo')
      photo.alt = HOME_PHOTO_ALT[home.id]
      photo.width = 640
      photo.height = 360
      photo.loading = 'lazy'
      photo.decoding = 'async'
      photo.src = `/assets/realty/${home.id}.webp`
      const head = el('div', 'home-head')
      head.append(el('b', '', home.title), el('span', 'home-price', own ? 'Yours' : usd(home.price)))
      card.append(photo, head, el('p', 'home-where', home.where), el('p', 'home-pitch', home.pitch))
      const row = el('div', 'home-acts')
      if (own) row.append(h.button('Go home', 'primary', () => go({ op: 'enter', id: home.id })))
      else {
        row.append(h.button('Free viewing', 'ghost', () => go({ op: 'enter', id: home.id, viewing: true })))
        row.append(h.button(`Buy · ${usd(home.price)}`, 'primary', () => { const r = buyHome(home.id); h.finish(r.message); if (r.ok) h.reopen() }))
      }
      card.append(row)
      catalog.append(card)
    }
    out.push(catalog)
  } else if (tab === 'resale') {
    out.push(resaleShelfView(h.reopen,h.finish))
  } else if (tab === 'styles') {
    out.push(h.para(target ? `A whole look in one tap for your ${HOMES.find((x) => x.id === target)!.title.toLowerCase()}: walls, floors, sofas, rugs, lamps and art change together. Try any look first; buy it once and use it in every home you own.` : 'Buy a home first. You can still try looks on during a free viewing.', 'muted'))
    const cur = target ? styleOf(target).id : 'classic'
    const grid = el('div', 'style-grid')
    for (const st of STYLES) {
      const own = s.styles.includes(st.id)
      const card = el('div', `style-card${st.id === cur ? ' on' : ''}`)
      const sw = el('div', 'style-swatch')
      for (const c of [st.p.wall, st.p.sofa, st.p.accent, st.p.metal]) { const d = el('i'); d.style.background = `#${c.toString(16).padStart(6, '0')}`; sw.append(d) }
      card.append(sw, el('b', '', st.title), el('span', 'style-blurb', st.blurb), el('span', 'style-price', st.price ? (own ? 'Yours' : usd(st.price)) : 'Free'))
      const acts = el('div', 'style-acts')
      acts.append(h.button('Try', 'ghost', () => go({ op: 'try', style: st.id })))
      if (own && target) acts.append(h.button(st.id === cur ? 'In use' : 'Apply', st.id === cur ? 'ghost' : 'primary', () => { const r = applyStyle(target, st.id); h.finish(r.message); go({ op: 'restyle' }); h.reopen() }))
      else if (!own) acts.append(h.button(`Buy · ${usd(st.price)}`, 'primary', () => { const r = buyStyle(st.id); if (r.ok && target) applyStyle(target, st.id); h.finish(r.message); go({ op: 'restyle' }); h.reopen() }))
      card.append(acts)
      grid.append(card)
    }
    out.push(grid)
  } else if (tab === 'floors') {
    const name = target ? HOMES.find((x) => x.id === target)!.title.toLowerCase() : ''
    out.push(h.para(target ? `Lay a new floor in your ${name}, whatever its look. Buy a floor once (${usd(1200)}) and use it in every home you own. Visitors see it too.` : 'Buy a home first, then choose its floor here.', 'muted'))
    const cur = target ? s.floor[target] ?? null : null
    const grid = el('div', 'style-grid')
    for (const f of FLOORS) {
      const own = s.floors.includes(f.id)
      const card = el('div', `style-card floor-card${cur === f.id ? ' on' : ''}`)
      const sw = el('div', 'floor-swatch'); sw.style.background = f.swatch
      card.append(sw, el('b', '', f.title), el('span', 'style-blurb', f.blurb), el('span', 'style-price', own ? (f.price ? 'Yours' : 'Free') : usd(f.price)))
      const acts = el('div', 'style-acts')
      if (target && cur === f.id) acts.append(h.button('Laid', 'ghost', () => undefined))
      else acts.append(h.button(own ? (target ? 'Lay it' : 'Yours') : `Buy · ${usd(f.price)}`, own ? 'ghost' : 'primary', () => { if (own && !target) return; const r = layFloor(target, f.id); h.finish(r.message); if (r.ok) go({ op: 'restyle' }); h.reopen() }))
      card.append(acts)
      grid.append(card)
    }
    out.push(grid)
    if (target && cur) out.push(h.button('Use the look\'s own floor', 'ghost', () => { const st = readHomes(); delete st.floor[target]; writeHomes(st); go({ op: 'restyle' }); h.finish('The look\'s own floor is back.'); h.reopen() }))
  } else if (tab === 'furniture') {
    const name = target ? HOMES.find((x) => x.id === target)!.title.toLowerCase() : ''
    out.push(h.para(target ? `Everyday pieces for your ${name}. Each one goes in at once; tap Arrange in the home to move it. Chairs, sofas, tables and beds can be recoloured for free: in Arrange, tap the piece, then a colour.` : 'Buy a home first, then furnish it here.', 'muted'))
    if (target) {
      // Lamp light: every lamp in the home shines this colour on the room (real light), free to change.
      const lampNow = s.lamp[target] ?? 'warm'
      const row = el('div', 'lamp-row'); row.setAttribute('role', 'radiogroup'); row.setAttribute('aria-label', 'Lamp light colour')
      for (const l of LAMPS) {
        const b = el('button', `lamp-dot${l.id === lampNow ? ' on' : ''}${l.id === 'off' ? ' off' : ''}`)
        b.type = 'button'; b.title = l.title; b.setAttribute('aria-label', `Lamp light: ${l.title}`); b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(l.id === lampNow))
        if (l.id !== 'off') b.style.background = hex(l.color)
        b.onclick = () => { setLamp(target, l.id); go({ op: 'lamp' }); h.reopen() }
        row.append(b)
      }
      const lab = el('p', 'lamp-label', `Lamp light · ${LAMPS.find((x) => x.id === lampNow)!.title}`)
      out.push(lab, row)
    }
    const groups = [...new Set(FURN.map((f) => f.group))]
    const gtabs = el('div', 'furn-groups')
    for (const g of groups) { const b = el('button', `furn-group${g === furnGroup ? ' on' : ''}`, g); b.type = 'button'; b.onclick = () => { furnGroup = g; h.reopen() }; gtabs.append(b) }
    out.push(gtabs)
    const have = target ? s.furn[target] ?? [] : []
    const grid = el('div', 'luxe-grid')
    for (const it of FURN.filter((f) => f.group === furnGroup)) {
      const card = el('div', 'luxe-card')
      const n = have.filter((x) => x === it.id).length
      card.append(el('span', 'luxe-icon', it.icon), el('b', '', it.title), el('span', 'luxe-blurb', `${it.tint ? 'Recolour free · ' : ''}${it.lamp ? 'Real light · ' : ''}${n ? `${n} in your home` : 'Placed with Arrange'}`))
      card.append(h.button(n >= 4 ? 'Four in place' : usd(it.price), n >= 4 ? 'ghost' : 'primary', () => { if (!target) { h.finish('Buy a home first.'); return } if (n >= 4) return; const r = buyFurn(target, it.id); h.finish(r.message); if (r.ok) go({ op: 'restyle' }); h.reopen() }))
      grid.append(card)
    }
    out.push(grid)
  } else if (tab === 'outside') {
    if (outer) {
      const o = outsideOf(outer)
      out.push(h.para(`Your ${titleOf(outer).toLowerCase()}. Use purchased wall finishes in either house. Wall colour is free; step into the garden to see it.`, 'muted'))
      const section = (title: string) => out.push(el('p', 'kit-head', title))
      section('Wall finish')
      const fin = el('div', 'kit-row')
      for (const f of FINISHES) {
        const own = s.finishes.includes(f.id)
        const b = el('button', `kit-chip${o.finish === f.id ? ' on' : ''}`); b.type = 'button'
        const sw = el('i'); sw.style.background = f.swatch; b.append(sw, el('span', '', f.title), el('small', '', own ? (o.finish === f.id ? 'On' : f.price ? 'Yours' : 'Free') : usd(f.price)))
        b.onclick = () => { const r = setOutside(outer, { finish: f.id }); h.finish(r.message); if (r.ok) go({ op: 'restyle' }); h.reopen() }
        fin.append(b)
      }
      out.push(fin)
      section('Wall colour · free')
      const col = el('div', 'lamp-row')
      for (const c of WALL_COLOURS) { const b = el('button', `lamp-dot${o.colour === c.color ? ' on' : ''}`); b.type = 'button'; b.title = c.title; b.setAttribute('aria-label', `Wall colour: ${c.title}`); b.style.background = hex(c.color); b.onclick = () => { setOutside(outer, { colour: c.color }); go({ op: 'restyle' }); h.reopen() }; col.append(b) }
      out.push(col)
      if (outer === 'duplex') {
        section('Roof')
        const roof = el('div', 'kit-row')
        for (const rf of ROOFS) {
          const own = s.roofs.includes(rf.id)
          const b = el('button', `kit-chip${o.roof === rf.id ? ' on' : ''}`); b.type = 'button'
          const sw = el('i'); sw.style.background = rf.swatch; b.append(sw, el('span', '', rf.title), el('small', '', own ? (o.roof === rf.id ? 'On' : rf.price ? 'Yours' : 'Free') : usd(rf.price)))
          b.onclick = () => { const r = setOutside(outer, { roof: rf.id }); h.finish(r.message); if (r.ok) go({ op: 'restyle' }); h.reopen() }
          roof.append(b)
        }
        out.push(roof)
      } else out.push(h.para('The mansion\'s roof is its terrace, with the pool and the helipad.', 'muted'))
      section('Full glass wall')
      out.push(h.para(outer === 'duplex' ? 'Swap the east wall, both floors, for floor-to-ceiling glass in slim black frames.' : 'Swap the west wall of the hall for floor-to-ceiling glass in slim black frames.', 'muted'))
      out.push(h.button(o.glass ? 'Back to a solid wall' : `Glass wall · ${usd(GLASS_WALL_PRICE)}`, o.glass ? 'ghost' : 'primary', () => { const r = setOutside(outer, { glass: !o.glass }); h.finish(r.message); if (r.ok) go({ op: 'restyle' }); h.reopen() }))
    }
  } else {
    out.push(h.para(target ? `Premium pieces for your ${HOMES.find((x) => x.id === target)!.title.toLowerCase()}. Each one goes in at once; tap Arrange in the home to move it.` : 'Buy a home first, then furnish it here.', 'muted'))
    const have = target ? s.luxe[target] ?? [] : []
    const grid = el('div', 'luxe-grid')
    for (const it of LUXE) {
      const card = el('div', 'luxe-card')
      card.append(el('span', 'luxe-icon', it.icon), el('b', '', it.title), el('span', 'luxe-blurb', it.blurb))
      if (have.includes(it.id)) card.append(el('span', 'luxe-price', 'In your home'))
      else card.append(h.button(usd(it.price), 'primary', () => { if (!target) { h.finish('Buy a home first.'); return } const r = buyLuxe(target, it.id); h.finish(r.message); if (r.ok) go({ op: 'restyle' }); h.reopen() }))
      grid.append(card)
    }
    out.push(grid)
  }
  return out
}
