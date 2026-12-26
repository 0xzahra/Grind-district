import { companyCase, companyDecisions } from './corporateRecordsData.ts'
import { track } from './track.ts'
import './corporateRecordsPractice.css'

export function mountCorporateRecords(root: HTMLElement) {
 const el = <K extends keyof HTMLElementTagNameMap>(tag:K,text='',cls='') => {
  const n=document.createElement(tag); n.textContent=text; if(cls)n.className=cls; return n
 }
 const docs = {registry:'Company registry',income:'Income statement',balance:'Balance sheet',cash:'Cash flow statement',notes:'Notes & audit excerpt'} as const
 const view=el('section','','gd-company-file')
 const title=el('h3',companyCase.name)
 const intro=el('p',companyCase.period+' · All figures are illustrative ₦ millions. Read the file, make a decision, then follow the evidence. No real bank account or transaction.','gd-pg-lead')
 root.append(title,intro,view)
 let step=0, firstCorrect=0, attempted=false, finished=false
 track('practice_start',{course:'corporateRecords'})
 function draw(focus=false) {
  view.replaceChildren()
  if(step===companyDecisions.length) {
   const h=el('h3','Investigation complete'); h.tabIndex=-1
   view.append(h,el('p',`You resolved ${companyDecisions.length} decisions. Correct on first attempt: ${firstCorrect}/${companyDecisions.length}.`),
    el('p','Analyst memo: the fictional company reported a profit but has low cash and overdue customer invoices. Its near-term obligations, related-party purchase and audit qualification require more evidence before a commitment. No fraud finding was established.'))
   const retry=el('button','Investigate again','gd-pg-action gd-pg-primary');retry.type='button';retry.onclick=()=>{step=0;firstCorrect=0;attempted=false;finished=false;track('practice_start',{course:'corporateRecords'});draw(true)}
   view.append(retry)
   if(!finished){finished=true;track('practice_complete',{course:'corporateRecords'})}
   if(focus)h.focus({preventScroll:true})
   return
  }
  const item=companyDecisions[step]!
  const heading=el('h3',`File ${step+1} of ${companyDecisions.length} · ${item.title}`);heading.tabIndex=-1
  const detail=el('details','','gd-company-record');detail.open=true
  detail.append(el('summary',docs[item.document]))
  const table=el('table')
  const head=el('thead');const tr=el('tr')
  const labels=item.document==='balance'?['Item','Opening','Closing']:['Item',item.document==='registry'||item.document==='notes'?'Record':'₦m']
  for(const label of labels){const th=el('th',label);th.scope='col';tr.append(th)}
  head.append(tr);table.append(head)
  const body=el('tbody')
  for(const row of companyCase[item.document]){
   const line=el('tr');row.forEach((value,i)=>{if(i===0){const th=el('th',value);th.scope='row';line.append(th)}else line.append(el('td',value))});body.append(line)
  }
  table.append(body);detail.append(table)
  const question=el('p',item.prompt,'gd-company-question')
  const options=el('div','','gd-pg-actions gd-company-options')
  const response=el('p','','gd-pg-result');response.setAttribute('role','status');response.setAttribute('aria-live','polite')
  const next=el('button',step+1===companyDecisions.length?'Write analyst memo':'Open next file','gd-pg-action gd-pg-primary');next.type='button';next.hidden=true
  next.onclick=()=>{step++;attempted=false;draw(true)}
  item.choices.forEach((choice,index)=>{
   const b=el('button',choice,'gd-pg-action');b.type='button'
   b.onclick=()=>{
    const correct=index===item.answer
    if(!attempted&&correct)firstCorrect++
    attempted=true
    response.textContent=correct?'Correct. '+item.feedback:'Not established by this record. Read the figures or source again and try another decision.'
    response.dataset.tone=correct?'win':'miss'
    if(correct){options.querySelectorAll('button').forEach(n=>n.disabled=true);next.hidden=false}
   }
   options.append(b)
  })
  view.append(heading,detail,question,options,response,next)
  if(focus)heading.focus({preventScroll:true})
 }
 draw()
}
