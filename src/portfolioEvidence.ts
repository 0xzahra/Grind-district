// Practice evidence is opt-in, account-slot scoped, local and never certified.
// No profile sync, analytics, network submission or background access.
export type PracticeEvidence = { id: string; title: string; at: string; rubric: string; work: string; source: 'local-practice-v1' }
const key = (slot: string) => slot + '.practiceEvidence.v1'
export function readPracticeEvidence(slot:string): PracticeEvidence[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(key(slot)) ?? '[]')
    if (!Array.isArray(raw)) return []
    return raw.filter((r):r is PracticeEvidence => r && r.source==='local-practice-v1' &&
      typeof r.id==='string' && typeof r.title==='string' && typeof r.at==='string' &&
      typeof r.rubric==='string' && typeof r.work==='string').slice(0,50)
  } catch { return [] }
}
export function savePracticeEvidence(slot:string, record:PracticeEvidence): boolean {
  try {
    localStorage.setItem(key(slot), JSON.stringify([record,...readPracticeEvidence(slot).filter(r=>r.id!==record.id)].slice(0,50)))
    return true
  } catch { return false }
}
export function deletePracticeEvidence(slot:string, id?:string):boolean {
  try {
    if (id) localStorage.setItem(key(slot),JSON.stringify(readPracticeEvidence(slot).filter(r=>r.id!==id)))
    else localStorage.removeItem(key(slot))
    return true
  } catch { return false }
}
export function downloadPracticeEvidence(records:PracticeEvidence[]):void {
  const body = ['GRIND DISTRICT — PRIVATE PRACTICE PORTFOLIO','Self-exported browser practice; not an independently verified qualification.','',...records.flatMap(r=>[r.title,r.at,r.rubric,r.work,''])].join('\n')
  const url=URL.createObjectURL(new Blob([body],{type:'text/plain;charset=utf-8'}))
  const link=document.createElement('a');link.href=url;link.download='grind-district-practice-portfolio.txt';link.click()
  setTimeout(()=>URL.revokeObjectURL(url),1000)
}
export function evidencePanel(slot:string, current:()=>string):HTMLElement {
  const root=document.createElement('section')
  const label=document.createElement('h4');label.textContent='My private practice portfolio'
  const info=document.createElement('p');info.textContent='Saved only on this device for your current player. Nothing is public or independently verified. Export or delete your own records.'
  const list=document.createElement('div')
  const button=(text:string,run:()=>void)=>{const b=document.createElement('button');b.type='button';b.className='cr-btn';b.textContent=text;b.onclick=run;return b}
  const paint=()=>{
    list.replaceChildren()
    if(current()!==slot){list.textContent='Player changed. Reopen the portfolio.';return}
    const rows=readPracticeEvidence(slot)
    if(!rows.length)list.textContent='No saved practice work yet. Complete an AI Evaluation drill or career assignment and choose Save privately.'
    for(const r of rows){
      const item=document.createElement('details'), title=document.createElement('summary')
      title.textContent=r.title+' · '+r.at.slice(0,10)
      const p=document.createElement('p');p.textContent=r.rubric
      const w=document.createElement('p');w.textContent=r.work
      item.append(title,p,w,button('Delete this sample',()=>{if(current()===slot)deletePracticeEvidence(slot,r.id);paint()}));list.append(item)
    }
    if(rows.length)list.append(button('Download my practice portfolio',()=>{if(current()===slot)downloadPracticeEvidence(readPracticeEvidence(slot))}),
      button('Clear saved practice work',()=>{if(current()===slot&&confirm('Delete all practice portfolio samples on this device?'))deletePracticeEvidence(slot);paint()}))
  }
  root.append(label,info,list);paint();return root
}
