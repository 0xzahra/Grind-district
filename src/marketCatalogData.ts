export type MarketAsset = { id: string; name: string; sym: string }
export type MarketQuote = { usd: number; chg: number | null; at: string }
export const ID = /^[a-z0-9_-]{1,100}$/
export function parseCatalog(raw: unknown): MarketAsset[] {
  if (!raw || typeof raw !== 'object' || !Array.isArray((raw as {coins?:unknown}).coins)) return []
  const seen = new Set<string>()
  return ((raw as {coins:unknown[]}).coins).flatMap(c => {
    if (!c || typeof c !== 'object') return []
    const {id,name,sym} = c as Partial<MarketAsset>
    if (typeof id !== 'string' || !ID.test(id) || seen.has(id) || typeof name !== 'string' || typeof sym !== 'string') return []
    seen.add(id)
    return [{id,name:name.slice(0,100),sym:sym.toUpperCase().slice(0,32)}]
  })
}
export function searchCatalog(coins: readonly MarketAsset[], query: string): MarketAsset[] {
  const q = query.trim().toLowerCase()
  if (!q) return [...coins].sort((a,b)=>a.name.localeCompare(b.name))
  const rank = (a:MarketAsset) => a.id===q ? 0 : a.sym.toLowerCase()===q ? 1 : a.name.toLowerCase()===q ? 2 : a.name.toLowerCase().startsWith(q) || a.sym.toLowerCase().startsWith(q) ? 3 : 4
  return coins.filter(a=>[a.name,a.sym,a.id].some(s=>s.toLowerCase().includes(q))).sort((a,b)=>rank(a)-rank(b)||a.name.localeCompare(b.name))
}
