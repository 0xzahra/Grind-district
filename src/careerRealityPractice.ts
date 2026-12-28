import { createRealityProgress, realityCases } from './careerRealityData.ts'
import './careerRealityPractice.css'

export function mountCareerReality(root:HTMLElement,onComplete:()=>void,onDecision:(message:string)=>void=()=>{}){
 const el=<K extends keyof HTMLElementTagNameMap>(tag:K,text='',cls='')=>{const n=document.createElement(tag);n.textContent=text;if(cls)n.className=cls;return n}
 const btn=(text:string,cls='gd-pg-action')=>{const n=el('button',text,cls);n.type='button';return n}
 const progress=createRealityProgress()
 const wrap=el('section','','gd-reality')
 wrap.append(el('h3','Behind the hustle'),el('p','Four fictional career cases. Review the evidence, choose a responsible action and complete each case. No money, orders, wallet or personal records are involved.','gd-pg-lead'))
 const menu=el('div','','gd-reality-cases');menu.setAttribute('aria-label','Choose a case')
 const meter=el('p','','gd-reality-meter');meter.setAttribute('aria-live','polite')
 const pane=el('div','','gd-reality-pane')
 wrap.append(menu,meter,pane);root.append(wrap)
 let sent=false
 function draw(focus=false) {
  menu.replaceChildren()
  for (const c of realityCases){
   const b=btn(c.title+(progress.completed.includes(c.id)?' · Complete':''));b.setAttribute('aria-pressed',String(progress.case.id===c.id))
   b.onclick=()=>{progress.select(c.id);draw(true)};menu.append(b)
  }
  meter.textContent=progress.completed.length+' of '+realityCases.length+' cases completed in this practice session.'
  pane.replaceChildren()
  const c=progress.case
  const heading=el('h3',c.title);heading.tabIndex=-1
  pane.append(heading,el('p',c.summary,'gd-pg-lead'))
  if(progress.finished){
   pane.append(el('h4','Case complete'),el('p',c.takeaway,'gd-pg-result'))
   if(progress.completed.length===realityCases.length){
    pane.append(el('p','All four cases complete. You have reviewed fictional evidence and practised safer decisions. This is practice, not a credential or financial advice.','gd-reality-complete'))
    if(!sent){sent=true;onComplete()}
   } else {
    const next=realityCases.find(x=>!progress.completed.includes(x.id))!
    const b=btn('Open next case: '+next.title,'gd-pg-action gd-pg-primary');b.onclick=()=>{progress.select(next.id);draw(true)};pane.append(b)
   }
   const retry=btn('Review this case again');retry.onclick=()=>{progress.select(c.id);draw(true)};pane.append(retry)
  }else{
   const dl=el('dl','','gd-reality-records')
   for(const [key,value] of c.records){const row=el('div');row.append(el('dt',key),el('dd',value));dl.append(row)}
   const d=c.decisions[progress.step]!
   const title=el('h4','Decision '+(progress.step+1)+' of '+c.decisions.length)
   const question=el('p',d.prompt,'gd-reality-question')
   const feedback=el('p','','gd-pg-result');feedback.setAttribute('role','status')
   const options=el('div','','gd-reality-options')
   const next=btn(progress.step===c.decisions.length-1?'Complete case':'Next decision','gd-pg-action gd-pg-primary');next.hidden=true
   next.onclick=()=>{if(progress.next())draw(true)}
   d.choices.forEach((choice,i)=>{const b=btn(choice.label);b.onclick=()=>{const picked=progress.answer(i);if(!picked)return;feedback.textContent=(picked.correct?'Correct. ':'Try again. ')+picked.feedback;feedback.dataset.tone=picked.correct?'win':'miss';onDecision(picked.feedback);if(picked.correct){for(const option of options.querySelectorAll('button'))option.disabled=true;next.hidden=false}};options.append(b)})
   pane.append(dl,title,question,options,feedback,next)
  }
  if(focus)heading.focus({preventScroll:true})
 }
 draw()
}
