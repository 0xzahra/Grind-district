// ArewaOS/Grok can call this locally with anonymous, aggregate JSON on stdin.
// No network, credentials, storage, emails or posts. Invalid data → no report.
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'

const channels = new Set(['campus-whatsapp','founder-x','founder-telegram','campus-qr','other-consented'])
const stages = ['starters','firstWins','priceConversations','bookings','paid','delivered']
const fields = ['channel','week',...stages,'d1Observed','d1Returned','d7Observed','d7Returned','medianUnassistedSeconds']
export function review(data) {
  if (!Array.isArray(data) || data.length>260) throw Error('Use an array of up to 260 weekly channel rows.')
  const seen=new Set()
  const pct=(n,d)=>d===0?'unknown':Math.round(n/d*100)+'% ('+n+'/'+d+')'
  let lines=['# Grind District: observed, not projected','Review only. No messages, charges or analytics uploads.']
  for (const r of data) {
    if (!r || typeof r!=='object' || Array.isArray(r) || Object.keys(r).some(k=>!fields.includes(k)) || fields.some(k=>!Object.hasOwn(r,k))) throw Error('Use only the documented aggregate fields.')
    if (!channels.has(r.channel) || typeof r.week!=='string'||!/^\d{4}-W(?:0[1-9]|[1-4]\d|5[0-3])$/.test(r.week)) throw Error('Invalid channel or ISO week.')
    const key=r.week+':'+r.channel
    if(seen.has(key)) throw Error('Duplicate week/channel row.'); seen.add(key)
    for (const f of stages.concat(['d1Observed','d1Returned','d7Observed','d7Returned'])) if(!Number.isSafeInteger(r[f])||r[f]<0) throw Error('Counts must be nonnegative whole numbers.')
    if(stages.some((f,i)=>i>0&&r[f]>r[stages[i-1]])) throw Error('Keep each gated stage within its prior denominator.')
    if((r.medianUnassistedSeconds!==null&&(!Number.isSafeInteger(r.medianUnassistedSeconds)||r.medianUnassistedSeconds<=0))||(!r.firstWins&&r.medianUnassistedSeconds!==null)) throw Error('Use positive seconds from observed first wins, or null when unknown.')
    for(const d of ['d1','d7']) if(r[d+'Observed']>r.starters||r[d+'Returned']>r[d+'Observed']) throw Error('Return counts must fit the observed cohort.')
    lines.push('',r.week+' · '+r.channel,'Unassisted lesson → certificate → opened CV: '+pct(r.firstWins,r.starters)+'; median link-to-CV: '+(r.medianUnassistedSeconds===null?'unknown':r.medianUnassistedSeconds+' s')+'.','Priced conversations: '+r.priceConversations+'; specific bookings: '+r.bookings+'; cleared payments: '+r.paid+'; clinics delivered: '+r.delivered+'.')
    for(const d of ['d1','d7']) lines.push(d.toUpperCase()+' unprompted return among observable starters: '+pct(r[d+'Returned'],r[d+'Observed'])+'; unknown: '+(r.starters-r[d+'Observed'])+'.')
  }
  if(!data.length) lines.push('No cohorts recorded. Demand and retention are unknown.')
  return lines.join('\n')
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try {console.log(review(JSON.parse(readFileSync(0,'utf8'))))} catch(e){console.error('Review not generated: '+e.message); process.exitCode=1}
}
