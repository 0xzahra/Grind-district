// Portraits of the Live Space and mock interview cast, drawn from the actual 3D game figures (humans.ts) with the
// city's own renderer (main.ts registers the maker). Each portrait is drawn once and kept for the visit.
import type { HumanModel, Look } from './humans.ts'

export type CastFigure = { m: HumanModel; h: number; l?: Look }

// Named residents use the same figure, skin, hair and top the crowd gives them in the street (npcs.ts, citizens.ts).
export const CAST: Record<string, CastFigure> = {
  Zahra: { m: 'woman2', h: 1.68 }, // the Campus mentor, exactly as she stands in the city
  Amara: { m: 'woman1', h: 1.68, l: { skin: 0x8d5a3b, hair: 0x1b1411, top: 0xff6f61 } },
  Tunde: { m: 'man2', h: 1.78, l: { skin: 0xcf9f78, hair: 0x2a1a12, top: 0xf0d7b0 } },
  Zainab: { m: 'woman4', h: 1.68, l: { skin: 0xa8714b, hair: 0x4a2c1a, top: 0x3f6b5a } },
  Hana: { m: 'woman2', h: 1.68, l: { skin: 0xeac3a6, hair: 0x3a2618, top: 0x9fd4ff } },
  Diego: { m: 'man4', h: 1.78, l: { skin: 0x6f4329, hair: 0x16100d, top: 0xf0d7b0 } },
  Kelechi: { m: 'man3', h: 1.78, l: { skin: 0x6f4329, hair: 0x16110e, top: 0x1f6b4f } },
  'Mrs Bello': { m: 'woman3', h: 1.68, l: { skin: 0x7a4a30, hair: 0x1a1210, top: 0x1d2a44 } },
  Samuel: { m: 'man1', h: 1.78, l: { skin: 0x55321f, hair: 0x0e0a08, top: 0x33363b } },
}

let maker: ((c: CastFigure) => Promise<string | null>) | null = null
const waiting: Array<() => void> = []
/** main.ts draws the cast portraits with the game's own renderer. */
export function setLivePortraitMaker(fn: (c: CastFigure) => Promise<string | null>): void { maker = fn; for (const w of waiting.splice(0)) w() }

const cache = new Map<string, Promise<string | null>>()
export function castPortrait(name: string): Promise<string | null> {
  const fig = CAST[name]
  if (!fig) return Promise.resolve(null)
  let p = cache.get(name)
  if (!p) {
    p = new Promise<string | null>((ok) => {
      const go = () => { maker!(fig).then(ok, () => ok(null)) }
      if (maker) go(); else waiting.push(go)
    })
    cache.set(name, p)
    void p.then((url) => { if (!url) cache.delete(name) })
  }
  return p
}
