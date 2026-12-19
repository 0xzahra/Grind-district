// Account copies of the small stores kept beside the save: needs and mood, the (legacy) Grind Pass, career and job
// progress, the makeup kit and the wardrobe. They used to live only on the device, so a new phone lost them.
//
// How it works, without changing the save format or any server code:
// - Upload: the copy of the save sent to the account carries one extra key, `extras`, holding these stores.
//   The local save is untouched, and the save loader builds a save field by field, so it ignores the key.
// - Restore: on sign-in, when the account's save is loaded, `extras` is merged into this device's stores.
//   Nothing bought is ever lost in a merge: owned things are kept from both sides and progress takes the
//   higher number.
// - The wardrobe and makeup kit are stored per device, not per account. A marker remembers which account
//   they belong to, so signing in as someone else swaps them for that account's own instead of mixing them.
// The Stockholders' Club is deliberately not here: its wallet address never leaves the device.
import { slotKey } from './state.ts'
import { getMorph, hasLocalMorph, restoreMorph } from './morph.ts'

const MAKEUP = 'gd.makeup.v1'
const WARDROBE = 'gd.wardrobe.v1'
const OWNER = 'gd.extras.owner'
type Obj = Record<string, unknown>
export type Extras = { v: 1; at: number; needs?: Obj; pass?: Obj; career?: Obj; makeup?: Obj; wardrobe?: Obj; morph?: Obj; homes?: Obj; ref?: Obj; lookTint?: string | null; wornGadgets?: string[] }

const get = (k: string): Obj | undefined => { try { const v = JSON.parse(localStorage.getItem(k) ?? 'null') as unknown; return v && typeof v === 'object' && !Array.isArray(v) ? (v as Obj) : undefined } catch { return undefined } }
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0)
const strs = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [])
const union = (a: unknown, b: unknown) => [...new Set([...strs(a), ...strs(b)])]
const obj = (v: unknown): Obj | undefined => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Obj) : undefined)

// Only explicitly identified nonfinancial wardrobe preferences may leave this browser.
const wearIds = new Set(['camglasses', 'watch', 'earbuds', 'vrset'])
const safeLook = (v: unknown) => typeof v === 'string' && /^[a-z0-9-]{1,64}$/.test(v) ? v : null
const wearList = (v: unknown) => Array.from(new Set(strs(v).filter(id => wearIds.has(id))))

/** The stores to send with the save. The city feed is left out (it is large and rebuilds itself). */
export function collectExtras(): Extras {
  const slot = slotKey()
  const out: Extras = { v: 1, at: Date.now() }
  const needs = get(`${slot}.needs`); if (needs) out.needs = needs
  const pass = get(`${slot}.pass`); if (pass) out.pass = pass
  const career = get(`${slot}.career`); if (career) { const { feed: _f, feedSeen: _s, ...rest } = career; out.career = rest }
  const makeup = get(MAKEUP); if (makeup) out.makeup = makeup
  const wardrobe = get(WARDROBE); if (wardrobe) out.wardrobe = wardrobe
  if (hasLocalMorph()) out.morph = getMorph()
  const homes = get(`${slot}.homes`); if (homes) out.homes = homes
  const ref = get(`${slot}.ref`); if (ref) out.ref = ref
  out.lookTint = safeLook(localStorage.getItem('gd.lookTint'))
  const rawWear = localStorage.getItem('gd.wear.gadgets')
  try { out.wornGadgets = wearList(JSON.parse(rawWear ?? '[]')) } catch { /* malformed optional preference */ }
  return out
}

/** Merge the account's stores into this device's, after its save has been adopted. Returns true if anything changed. */
export function applyExtras(serverSave: unknown, userId: string, fromGuest = false): boolean {
  const x = obj(obj(serverSave)?.extras)
  const slot = slotKey()
  const owner = localStorage.getItem(OWNER) // A denied read is not an unowned or guest store.
  // Another account's wardrobe and kit are on this device: start from this account's own, not a mix.
  const foreign = owner !== userId && !(owner === null && fromGuest)
  let changed = false
  const set = (k: string, v: Obj) => { const was = localStorage.getItem(k); const now = JSON.stringify(v); if (was !== now) { localStorage.setItem(k, now); changed = true } }

  if (x) {
    const sNeeds = obj(x.needs), lNeeds = get(`${slot}.needs`)
    if (sNeeds && (!lNeeds || num(sNeeds.at) > num(lNeeds.at))) set(`${slot}.needs`, sNeeds)

    const sPass = obj(x.pass), lPass = get(`${slot}.pass`)
    if (sPass) {
      const free = Math.max(lPass?.free == null ? -1 : num(lPass.free), sPass.free == null ? -1 : num(sPass.free))
      set(`${slot}.pass`, { ...lPass, ...sPass, owned: lPass?.owned === true || sPass.owned === true, at: num(lPass?.at) || num(sPass.at), granted: Math.max(num(lPass?.granted), num(sPass.granted)), ...(free >= 0 ? { free } : {}) })
    }

    const sCareer = obj(x.career), lCareer = get(`${slot}.career`)
    if (sCareer) {
      set(`${slot}.career`, {
        ...lCareer, ...sCareer,
        seasonPts: Math.max(num(lCareer?.seasonPts), num(sCareer.seasonPts)), jobXp: Math.max(num(lCareer?.jobXp), num(sCareer.jobXp)),
        trades: Math.max(num(lCareer?.trades), num(sCareer.trades)), events: Math.max(num(lCareer?.events), num(sCareer.events)),
        houseItems: union(lCareer?.houseItems, sCareer.houseItems),
        feed: lCareer?.feed ?? [], feedSeen: lCareer?.feedSeen ?? [],
      })
    }

    // Luxury homes (homesShop.ts): every home, look and premium piece bought on either side is kept.
    const sHomes = obj(x.homes), lHomes = get(`${slot}.homes`)
    if (sHomes) {
      const sl = obj(sHomes.luxe) ?? {}, ll = obj(lHomes?.luxe) ?? {}
      const luxe: Obj = {}
      for (const k of new Set([...Object.keys(sl), ...Object.keys(ll)])) luxe[k] = union(ll[k], sl[k])
      const sf = obj(sHomes.furn) ?? {}, lf = obj(lHomes?.furn) ?? {}
      const furn: Obj = {}
      for (const k of new Set([...Object.keys(sf), ...Object.keys(lf)])) furn[k] = union(lf[k], sf[k])
      set(`${slot}.homes`, {
        floors: union(lHomes?.floors, sHomes.floors), finishes: union(lHomes?.finishes, sHomes.finishes),
        roofs: union(lHomes?.roofs, sHomes.roofs), furn,
        floor: { ...obj(lHomes?.floor), ...obj(sHomes.floor) }, lamp: { ...obj(lHomes?.lamp), ...obj(sHomes.lamp) },
        tint: { ...obj(lHomes?.tint), ...obj(sHomes.tint) }, out: { ...obj(lHomes?.out), ...obj(sHomes.out) },
        owned: union(lHomes?.owned, sHomes.owned), styles: union(lHomes?.styles, sHomes.styles),
        style: { ...(obj(sHomes.style) ?? {}), ...(obj(lHomes?.style) ?? {}) }, luxe,
        layout: { ...(obj(sHomes.layout) ?? {}), ...(obj(lHomes?.layout) ?? {}) },
      })
    }

    // Referral rewards already collected (referrals.ts): never paid twice across devices.
    const sRef = obj(x.ref), lRef = get(`${slot}.ref`)
    if (sRef) {
      const sc = obj(sRef.claimed) ?? {}, lc = obj(lRef?.claimed) ?? {}
      const claimed: Obj = {}
      for (const k of new Set([...Object.keys(sc), ...Object.keys(lc)])) claimed[k] = Math.max(num(sc[k]), num(lc[k]))
      set(`${slot}.ref`, { gift: sRef.gift === true || lRef?.gift === true, claimed })
    }
  }

  const sMakeup = obj(x?.makeup), lMakeup = foreign ? undefined : get(MAKEUP)
  if (sMakeup || foreign) {
    const owned = lMakeup?.owned === true || sMakeup?.owned === true
    set(MAKEUP, { owned, m: (sMakeup?.owned === true ? obj(sMakeup.m) : obj(lMakeup?.m)) ?? {} })
  }

  const morph = obj(x?.morph)
  if (morph || foreign) restoreMorph(morph)
  const sWard = obj(x?.wardrobe), lWard = foreign ? undefined : get(WARDROBE)
  if (sWard || foreign) {
    const worn = obj(sWard?.worn) ?? obj(lWard?.worn) ?? {}
    set(WARDROBE, { owned: union(lWard?.owned, sWard?.owned), worn: { ...worn, acc: strs(worn.acc) } })
  }

  if (foreign || (x && 'lookTint' in x)) {
    const tint = safeLook(x?.lookTint)
    if (tint) localStorage.setItem('gd.lookTint', tint)
    else localStorage.removeItem('gd.lookTint')
  }
  if (foreign || (x && 'wornGadgets' in x)) localStorage.setItem('gd.wear.gadgets', JSON.stringify(wearList(x?.wornGadgets)))
  localStorage.setItem(OWNER, userId)
  // Modules that keep these stores in memory read them again.
  if (changed) window.dispatchEvent(new Event('gd:extras-applied'))
  return changed
}
