import { SKILL_META, type SkillId } from './logic.ts'
// On-device only. No usernames, typed text, wallet details, signed requests or event timelines.
// Elapsed time is stored by local calendar day. Older days remain in the all-time total.
export const practiceNames = { risk:'Trading', daos:'Governance', nfts:'NFTs', agents:'Agents', airdrops:'Nodes & airdrops', p2pSharks:'P2P', community:'Community', scams:'Security', builderPaths:'Builder paths', defi:'DeFi', wallet:'Wallets', contracts:'Smart contracts', token:'Token creation' } as const
type Practice = keyof typeof practiceNames
export type RecapEvent = 'lesson'|'purchase'|'interaction'|'metAgent'|Practice
type Day = { lessons?:SkillId[]; ms:number; counts:Partial<Record<RecapEvent,number>> }
type Book = { all:number; through:number; days:Record<string,Day> }
const fresh = ():Book=>({all:0,through:0,days:{}})
export const localDayKey = (t:number)=>{const d=new Date(t); return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
const day = (b:Book,t:number)=>b.days[localDayKey(t)]??=( {ms:0,counts:{}} )
const IDLE=120_000, HEART=10_000
export const blankBook = fresh
export function addSpan(b:Book,from:number,to:number) {
  // A suspended computer, clock correction or stale tab must not create hours of play.
  if(!Number.isFinite(from)||!Number.isFinite(to)||to<=from||to-from>HEART*3)return
  from=Math.max(from,b.through)
  if(from>=to)return
  b.through=to
  while(from<to){
    const midnight=new Date(from);midnight.setHours(24,0,0,0)
    const end=Math.min(to,midnight.getTime()), length=end-from
    day(b,from).ms+=length; b.all+=length; from=end
  }
}
export const RECAP_HISTORY_DAYS=365
function prune(b:Book,now:number){
  const floor=new Date(now);floor.setDate(floor.getDate()-(RECAP_HISTORY_DAYS-1))
  for(const k of Object.keys(b.days))if(k<localDayKey(floor.getTime()))delete b.days[k]
}
export function totals(b:Book, now=Date.now()){
  const mon=new Date(now); mon.setDate(mon.getDate()-(mon.getDay()+6)%7)
  const current=localDayKey(now),start=localDayKey(mon.getTime()),today=b.days[current]
  return {today:today?.ms??0,week:Object.entries(b.days).reduce((n,[k,d])=>n+(k>=start&&k<=current?d.ms:0),0),all:b.all,lessons:[...(today?.lessons??[])],counts:{...today?.counts}}
}
const validCount = (v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v)&&v>=0
function read(k:string):Book {
  try{
    const raw=JSON.parse(localStorage.getItem(k)??'null') as Book|null
    if(!raw||!validCount(raw.all)||!validCount(raw.through)||!raw.days||typeof raw.days!=='object')return fresh()
    const b:Book={all:raw.all,through:raw.through,days:{}}
    for(const [key,d] of Object.entries(raw.days)){
      if(!/^\d{4}-\d\d-\d\d$/.test(key)||!d||!validCount(d.ms))continue
      const safe:Day={ms:d.ms,counts:{}}
      if(Array.isArray(d.lessons))safe.lessons=d.lessons.filter(id=>typeof id==='string'&&Object.hasOwn(SKILL_META,id)).slice(0,Object.keys(SKILL_META).length)
      for(const nm of ['lesson','purchase','interaction','metAgent',...Object.keys(practiceNames)] as RecapEvent[]){
        const n=d.counts?.[nm];if(validCount(n)&&Number.isSafeInteger(n)&&n>0)safe.counts[nm]=n
      }
      b.days[key]=safe
    }
    return b
  }catch{return fresh()}
}
let owner:()=>string|null=()=>null, started=false, epoch=0, recent=0, lastKey:string|null=null, lastReset='', running=false
export const recapScope=()=>{const s=owner();return s?'gd.day.v1.'+s:null}
const localReset = new Map<string, string>()
/** A reset in another tab also invalidates this tab's pending export and unrecorded time. */
export function recapStamp(scope=recapScope()):string {
  if(!scope)return ''
  try { return localStorage.getItem(scope+'.reset') ?? localReset.get(scope) ?? '' } catch { return localReset.get(scope) ?? '' }
}
function write(k:string,b:Book,now:number){
  keepWrappedYears(k,b)
  prune(b,now)
  try{localStorage.setItem(k,JSON.stringify(b))}catch{/* Browser storage unavailable, never claim persisted time. */}
}
function flush(now=Date.now()){
  const k=recapScope(),reset=recapStamp(k)
  if(k&&lastKey===k&&lastReset===reset&&running&&now>epoch&&epoch<recent+IDLE){
    const end=Math.min(now,recent+IDLE)
    if(end>epoch&&now-epoch<=HEART*3){const b=read(k);addSpan(b,epoch,end);write(k,b,now)}
  }
  epoch=now;lastKey=k;lastReset=reset
}
export function beginRecap(getScope:()=>string|null){
  if(started)return; started=true;owner=getScope
  // Copy dated days into the per-year Wrapped archive before the 365-day window drops them.
  { const k=recapScope(); if(k)keepWrappedYears(k,read(k)) }
  const active=()=>document.visibilityState==='visible'&&document.hasFocus()
  const restart=()=>{flush();running=active();recent=epoch}
  const stop=()=>{flush();running=false}
  const nudge=()=>{const n=Date.now(); if(!active())return; if(!running||n-recent>=IDLE||recapScope()!==lastKey){flush(n);running=true}recent=n}
  restart()
  for(const type of ['pointerdown','keydown','wheel','touchstart'])window.addEventListener(type,nudge,{passive:true,capture:true})
  window.addEventListener('focus',restart);window.addEventListener('blur',stop)
  document.addEventListener('visibilitychange',()=>active()?restart():stop())
  window.addEventListener('pagehide',stop);window.addEventListener('pageshow',restart)
  window.addEventListener('gd-auth-changed',restart)
  window.addEventListener('gd:recap-practice',e=>{
    const k=(e as CustomEvent<unknown>).detail
    if(typeof k==='string'&&Object.hasOwn(practiceNames,k))noteRecap(k as Practice)
  })
  let seenSlider:HTMLInputElement|null=null, seenTime=''
  window.setInterval(()=>{
    if(!active()){if(running)stop();return}
    if(!running){restart();return}
    // A visible lesson that is moving counts as active viewing. A paused lesson or
    // frozen player does not override the inactivity timer. Read no form content.
    const slider=document.querySelector?.<HTMLInputElement>('.st-timeline input[type="range"]')??null
    if(slider&&slider.getClientRects().length&&(seenSlider!==slider||seenTime!==slider.value))recent=Date.now()
    seenSlider=slider;seenTime=slider?.value??''
    flush()
  },HEART)
}
export function noteLesson(id:SkillId){
  const k=recapScope();if(!k||!Object.hasOwn(SKILL_META,id))return
  const now=Date.now(),b=read(k),d=day(b,now),ids=d.lessons??=[]
  if(ids.includes(id))return
  ids.push(id);d.counts.lesson=ids.length;write(k,b,now)
}
export function noteRecap(kind:RecapEvent, expected=recapScope()){
  const k=recapScope()
  if(!k||expected!==k||!['lesson','purchase','interaction','metAgent',...Object.keys(practiceNames)].includes(kind))return
  const now=Date.now();const b=read(k),d=day(b,now)
  d.counts[kind]=(d.counts[kind]??0)+1;write(k,b,now)
}
export function clearRecap(){
  const k=recapScope()
  if(k){
    const reset=String(Date.now())+':'+Math.random().toString(36)
    localReset.set(k,reset)
    try { localStorage.setItem(k+'.reset',reset); localStorage.removeItem(k); localStorage.removeItem(wrappedArchiveKey(k)); localStorage.removeItem('gd.study-rhythm.v1.'+k.slice('gd.day.v1.'.length)) } catch { /* no persisted reset */ }
    lastReset=reset
  }
  epoch=recent=Date.now()
}
export function snapshot(){flush();const k=recapScope();return totals(k?read(k):fresh())}
export type DayRecapRecord = { day:string; ms:number; lessons:SkillId[]; counts:Day['counts'] }
/** Private summaries only, copied from the current browser/account slot; never read another slot. */
export function recapHistory(now=Date.now()):DayRecapRecord[]{
  flush(now)
  return readRecapHistory(now)
}
/** Wrap and other read-only views use committed days, never force a timer write. */
export function readRecapHistory(now=Date.now()):DayRecapRecord[]{
  const k=recapScope()
  if(!k)return []
  const b=read(k),current=localDayKey(now)
  prune(b,now)
  return Object.entries(b.days).flatMap(([day,d])=>day<=current&&d.ms+Object.values(d.counts).reduce((n,value)=>n+value,0)>0
    ? [{day,ms:d.ms,lessons:[...new Set(d.lessons??[])],counts:{...d.counts}}] : [])
}
/** The standalone display reads committed totals without flushing, sharing, or updating the recorder. */
export function readScreenTime(now = Date.now()): { today: number; week: number; all: number } | null {
  const scope = recapScope()
  if (!scope) return null
  const { today, week, all } = totals(read(scope), now)
  return { today, week, all }
}
export function timeLabel(ms:number){
  const min=Math.floor(ms/60_000);if(!min)return ms>0?'<1 min':'0 min'
  return min<60?min+' min':Math.floor(min/60)+' h'+(min%60?' '+min%60+' min':'')
}
export function recapRows(s:ReturnType<typeof totals>, privateCounts=false){
  const n=s.counts, out:string[]=[]
  if(n.lesson){out.push(n.lesson+(n.lesson===1?' lesson completed':' lessons completed')); for(const id of s.lessons.slice(0,2))out.push('✓ '+SKILL_META[id].title)}
  const labs=(Object.keys(practiceNames) as Practice[]).filter(k=>n[k])
  for(const k of labs)out.push(practiceNames[k]+' practice ×'+n[k])
  if(privateCounts&&n.purchase)out.push(n.purchase+(n.purchase===1?' in-game purchase':' in-game purchases'))
  if(privateCounts&&n.interaction)out.push(n.interaction+(n.interaction===1?' player interaction':' player interactions'))
  if(privateCounts&&n.metAgent)out.push(n.metAgent+(n.metAgent===1?' agent interaction':' agent interactions'))
  return out
}

// ---------------------------------------------------------------------------
// Wrapped archive. The day book keeps only the last 365 days, so each calendar
// year's dated days are copied here, keyed by year, and kept for later Wrapped
// editions. Same privacy rules: on-device only, current owner slot only.
export const wrappedArchiveKey = (scope: string) => 'gd.wrapped.v1.' + scope.slice('gd.day.v1.'.length)
type ArchiveDay = { ms: number; lessons?: SkillId[]; counts: Partial<Record<RecapEvent, number>> }
type WrappedArchive = { v: 1; reset: string; years: Record<string, Record<string, ArchiveDay>> }
const validDayKey = (k: string) => {
  if (!/^\d{4}-\d\d-\d\d$/.test(k)) return false
  const d = new Date(k + 'T00:00:00.000Z')
  return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === k
}
function readWrappedArchive(scope: string): WrappedArchive {
  const reset = recapStamp(scope)
  const empty = (): WrappedArchive => ({ v: 1, reset, years: {} })
  try {
    const raw = JSON.parse(localStorage.getItem(wrappedArchiveKey(scope)) ?? 'null') as WrappedArchive | null
    // A reset (progress cleared) since the archive was written drops the old years.
    if (!raw || raw.v !== 1 || raw.reset !== reset || !raw.years || typeof raw.years !== 'object') return empty()
    const out = empty()
    for (const [year, days] of Object.entries(raw.years)) {
      if (!/^\d{4}$/.test(year) || !days || typeof days !== 'object') continue
      for (const [key, d] of Object.entries(days)) {
        if (!validDayKey(key) || key.slice(0, 4) !== year || !d || !validCount(d.ms)) continue
        const safe: ArchiveDay = { ms: d.ms, counts: {} }
        if (Array.isArray(d.lessons)) safe.lessons = d.lessons.filter(id => typeof id === 'string' && Object.hasOwn(SKILL_META, id))
        for (const nm of ['lesson', 'purchase', 'interaction', 'metAgent', ...Object.keys(practiceNames)] as RecapEvent[]) {
          const n = d.counts?.[nm]; if (validCount(n) && Number.isSafeInteger(n) && n > 0) safe.counts[nm] = n
        }
        ;(out.years[year] ??= {})[key] = safe
      }
    }
    return out
  } catch { return empty() }
}
const dayActivity = (d: { ms: number; counts: Partial<Record<string, number>> }) =>
  d.ms + Object.values(d.counts).reduce<number>((n, v) => n + (v ?? 0), 0)
/** Merge the stored day book into the archive. Days are aggregates, so keep the larger value, never add twice. */
function keepWrappedYears(scope: string, b: Book) {
  try {
    const archive = readWrappedArchive(scope)
    let changed = false
    for (const [key, d] of Object.entries(b.days)) {
      if (!validDayKey(key) || !(dayActivity(d) > 0)) continue
      const year = key.slice(0, 4), days = (archive.years[year] ??= {})
      const prev = days[key]
      const next: ArchiveDay = { ms: Math.max(prev?.ms ?? 0, d.ms), counts: { ...(prev?.counts ?? {}) } }
      const lessons = [...new Set([...(prev?.lessons ?? []), ...(d.lessons ?? [])])]
      if (lessons.length) next.lessons = lessons
      for (const [nm, n] of Object.entries(d.counts) as [RecapEvent, number][]) next.counts[nm] = Math.max(next.counts[nm] ?? 0, n)
      if (!prev || JSON.stringify(prev) !== JSON.stringify(next)) { days[key] = next; changed = true }
    }
    if (!changed) return
    if (Object.keys(archive.years).length) localStorage.setItem(wrappedArchiveKey(scope), JSON.stringify(archive))
  } catch { /* storage unavailable or full: Wrapped still reads the live day book */ }
}
/** Dated days for Wrapped: the archive plus the live day book (which migrates older saves on read). Read-only. */
export function readWrappedDays(now = Date.now()): DayRecapRecord[] {
  const scope = recapScope()
  if (!scope) return []
  const current = localDayKey(now)
  const merged = new Map<string, ArchiveDay>()
  const take = (key: string, d: ArchiveDay) => {
    if (!validDayKey(key) || key > current) return
    const prev = merged.get(key)
    const next: ArchiveDay = { ms: Math.max(prev?.ms ?? 0, d.ms), counts: { ...(prev?.counts ?? {}) } }
    const lessons = [...new Set([...(prev?.lessons ?? []), ...(d.lessons ?? [])])]
    if (lessons.length) next.lessons = lessons
    for (const [nm, n] of Object.entries(d.counts) as [RecapEvent, number][]) if (validCount(n)) next.counts[nm] = Math.max(next.counts[nm] ?? 0, n)
    merged.set(key, next)
  }
  for (const days of Object.values(readWrappedArchive(scope).years)) for (const [key, d] of Object.entries(days)) take(key, d)
  for (const [key, d] of Object.entries(read(scope).days)) take(key, d)
  return [...merged].filter(([, d]) => dayActivity(d) > 0).sort(([a], [b]) => a < b ? -1 : 1)
    .map(([day, d]) => ({ day, ms: d.ms, lessons: [...new Set(d.lessons ?? [])], counts: { ...d.counts } }))
}
