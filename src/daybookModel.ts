import { localDayKey, practiceNames, type DayRecapRecord } from './dayRecap.ts'
import { SKILL_META, type Activity, type SkillId } from './logic.ts'

export type DaybookPage = {
  day: string
  activeMs: number | null
  lessonCount: number
  lessons: string[]
  practice: { label: string; count: number }[]
  work: number
  purchases: number
  players: number
  agents: number
}

const lessonLabels = new Map(Object.entries(SKILL_META).map(([id, m]) => ['Passed '+m.title, id as SkillId]))
export function daybookDate(key: string): Date | null {
  if (!/^\d{4}-\d\d-\d\d$/.test(key)) return null
  const d = new Date(key+'T12:00:00')
  return Number.isFinite(d.getTime()) && localDayKey(d.getTime()) === key ? d : null
}
export function daybookLabel(key: string, locale?: string) {
  return daybookDate(key)?.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) ?? key
}
const count = (n: number | undefined): number => Number.isSafeInteger(n) && n! > 0 ? n! : 0

/** Fold old activity into dated, non-financial rows. Never copy labels, details, IDs or contact names into book pages. */
export function makeDaybook(recaps: readonly DayRecapRecord[], activities: readonly Activity[], now = Date.now()): DaybookPage[] {
  const today = localDayKey(now)
  const book = new Map<string, { recap?: DayRecapRecord; ids: Set<SkillId>; trades: number; work: number; purchases: number }>()
  const open = (day: string) => {
    let p = book.get(day)
    if (!p) { p = { ids: new Set(), trades: 0, work: 0, purchases: 0 }; book.set(day, p) }
    return p
  }
  for (const recap of recaps) {
    if (recap.day > today || !daybookDate(recap.day)) continue
    const p = open(recap.day)
    p.recap = recap
    for (const id of recap.lessons) if (Object.hasOwn(SKILL_META,id)) p.ids.add(id)
  }
  for (const event of activities) {
    if (!Number.isFinite(event.at) || event.at > now) continue
    const day = localDayKey(event.at)
    if (!daybookDate(day)) continue
    const lessonId = event.kind === 'skill' ? lessonLabels.get(event.label) : undefined
    if (lessonId) { open(day).ids.add(lessonId); continue }
    if (event.kind === 'trade') open(day).trades++
    if (event.kind === 'gig') open(day).work++
    if (event.kind === 'money' && /^Bought /.test(event.label)) open(day).purchases++
  }
  open(today)
  return [...book.entries()].sort(([a],[b])=>b.localeCompare(a)).map(([day,p])=>{
    const c = p.recap?.counts ?? {}
    const practice: DaybookPage['practice']=[]
    for(const [id,label] of Object.entries(practiceNames) as [keyof typeof practiceNames,string][]) {
      const n=count(c[id]);if(n)practice.push({label,count:n})
    }
    if(p.trades&&!count(c.risk)&&!count(c.defi))practice.push({label:'Trade and DeFi',count:p.trades})
    return {
      day, activeMs:p.recap?.ms??null, lessonCount: Math.max(count(c.lesson),p.ids.size),
      lessons: [...p.ids].map(id=>SKILL_META[id].title), practice, work:p.work,
      purchases:Math.max(count(c.purchase),p.purchases), players:count(c.interaction), agents:count(c.metAgent),
    }
  })
}

export type DaybookSection = { label:string; rows:string[] }
const quantity = (n:number,one:string,many=one+'s') => [n, n===1 ? one : many].join(' ')
export function privateDaybookSections(p:DaybookPage, includeCounts=false):DaybookSection[]{
  const sections:DaybookSection[]=[]
  if(p.lessonCount) sections.push({label:'Learning',rows:[quantity(p.lessonCount,'lesson completed','lessons completed'),...p.lessons]})
  if(p.practice.length) sections.push({label:'Playground & practice',rows:p.practice.map(({label,count:n})=>label+' · '+quantity(n,'practice','practices'))})
  if(p.work) sections.push({label:'Work & career',rows:[quantity(p.work,'recorded activity','recorded activities')]})
  if(includeCounts){
    if(p.purchases)sections.push({label:'Purchases',rows:[quantity(p.purchases,'in-game purchase')]})
    const people=[p.players?quantity(p.players,'player interaction'):'',p.agents?quantity(p.agents,'agent interaction'):''].filter(Boolean)
    if(people.length)sections.push({label:'People & agents',rows:people})
  }
  return sections
}
