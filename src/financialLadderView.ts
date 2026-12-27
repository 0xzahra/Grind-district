import { FINANCIAL_LADDER, eligible, milestoneLessonTitle, passedLessons, scoreMilestone, validCompletion, type Milestone } from './financialLadder.ts'
import { type SkillId, type Save } from './logic.ts'
import './financialLadder.css'
const el=<K extends keyof HTMLElementTagNameMap>(tag:K,text='',cls='')=>{const n=document.createElement(tag);n.textContent=text;if(cls)n.className=cls;return n}
const button=(text:string,run:()=>void,cls='ghost')=>{const b=el('button',text,cls);b.type='button';b.onclick=run;return b}
export function financialLadderView(slot:string,save:Save,own:()=>boolean,openLesson:(id:SkillId)=>void):HTMLElement {
  const root=el('section','','gd-fi-ladder');root.setAttribute('aria-label','Financial independence practice ladder')
  const key=slot+'.financialLadder.v1'
  const read=()=>{try{return own()?validCompletion(JSON.parse(localStorage.getItem(key)||'[]')):[]}catch{return []}}
  const draw=()=>{
    root.replaceChildren()
    if(!own()){root.append(el('p','Reopen your own profile to view this practice path.'));return}
    const done=read(),head=el('div','','gd-fi-head');head.append(el('small','PRACTICE MILESTONES'),el('h3','Your financial independence ladder'),el('p',`${done.length} of 6 practice milestones complete`));root.append(head,el('p','This is a private learning path, separate from your existing city rank. No purchase, real money, new XP, rewards or certificate. Your current rank and save are unchanged.','gd-fi-note'))
    const list=el('ol','','gd-fi-steps')
    for(const [i,m] of FINANCIAL_LADDER.entries()){
      const item=el('li','',`gd-fi-step ${done.includes(m.id)?'complete':i===done.length?'current':'later'}`);const head=el('div','','gd-fi-stephead')
      head.append(el('span',String(i+1).padStart(2,'0'),'gd-fi-number'),el('strong',m.id[0]!.toUpperCase()+m.id.slice(1)+' · '+m.name),el('span',done.includes(m.id)?'Practised':i===done.length?'Next':'Later','gd-fi-state'));item.append(head,el('p',m.focus))
      if(i===done.length){const passed=passedLessons(m,save.skills);item.append(el('p',`${passed.length}/${m.skills.length} required lessons passed`,'gd-fi-note'));const lessons=el('ul','','gd-fi-lessons');for(const id of m.skills){const li=el('li');li.append(el('span',(passed.includes(id)?'✓ ':'')+milestoneLessonTitle(id)));if(!passed.includes(id))li.append(button('Learn',()=>{if(own())openLesson(id)}));lessons.append(li)}item.append(lessons);const start=button('Start practice decisions',()=>run(m,[]),'primary');start.disabled=!eligible(m,save.skills,done);item.append(start)}
      list.append(item)
    }
    root.append(list,el('p','Completion is saved only on this device for this player. It is not independent proof of financial ability or real-world wealth.','gd-fi-note'))
  }
  const run=(m:Milestone,picks:number[])=>{
    if(!own()||!eligible(m,save.skills,read()))return draw()
    root.replaceChildren();const q=m.decisions[picks.length]
    const h=el('h3',m.name+' · practice');h.tabIndex=-1;root.append(h)
    if(!q){if(!scoreMilestone(m,picks))return draw();try{localStorage.setItem(key,JSON.stringify([...read(),m.id]));draw()}catch{root.append(el('p','This device could not save the result.'),button('Back',draw))}return}
    root.append(el('small',`Decision ${picks.length+1} of ${m.decisions.length}`),el('p',q.prompt));const status=el('p','','gd-fi-note');status.setAttribute('role','status');const options=el('div','','gd-fi-options');const next=button('Continue',()=>run(m,[...picks,q.correct]),'primary');next.hidden=true
    for(const [i,label] of q.options.entries()){const b=button(label,()=>{if(!own())return draw();status.textContent=i===q.correct?'Correct. '+q.why:'Review the scenario and try another decision.';if(i===q.correct){for(const child of options.querySelectorAll('button'))child.disabled=true;next.hidden=false;next.focus()}},'ghost');options.append(b)}root.append(options,status,next,button('Back to ladder',draw));h.focus({preventScroll:true})
  }
  draw();return root
}
