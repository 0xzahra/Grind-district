// Text-only study mode: uses the canonical course's grading, no new awards.
import type { Course } from './courses.ts'
import { hausaStudy } from './hausaStudy.ts'
type Options={course:Course;title:string;hausa:boolean;back:()=>void;film:()=>void;track:(i:number,checking:boolean)=>void;finish:(picks:number[],missed:Set<number>)=>void}
export function textStudy(o:Options):HTMLElement{
 const tr=o.hausa?hausaStudy(o.course):null
 const root=document.createElement('section');root.className='gd-text-study';root.lang=tr?'ha':'en';root.dir='ltr';root.setAttribute('aria-label',tr?.title??o.title)
 const e=<K extends keyof HTMLElementTagNameMap>(tag:K,text:string)=>{const el=document.createElement(tag);el.textContent=text;return el}
 const b=(text:string,fn:()=>void)=>{const el=e('button',text);el.type='button';el.className='ghost';el.onclick=fn;return el}
 const back=b(tr?'Koma Campus':'Back to Campus',o.back),film=b(tr?'Buɗe bidiyo (Turanci)':'Watch lesson',o.film)
 const bar=e('div','');bar.className='gd-text-nav'
 let tone:'light'|'dark'='light';try{if(localStorage.getItem('gd.studio.studyTone')==='dark')tone='dark'}catch{}
 root.dataset.studyTone=tone
 const theme=b('☾',()=>{tone=tone==='light'?'dark':'light';root.dataset.studyTone=tone;theme.setAttribute('aria-pressed',String(tone==='dark'));try{localStorage.setItem('gd.studio.studyTone',tone)}catch{}})
 theme.setAttribute('aria-label',tr?'Canja haske da duhu':'Toggle dark reading mode');theme.setAttribute('aria-pressed',String(tone==='dark'))
 bar.append(back,film,theme)
 root.append(bar,e('h2',tr?.title??o.title))
 const note=e('p',tr?'Darasin karatu na Hausa (fassarar gwaji; bidiyo da murya har yanzu na Turanci). Babu kuɗin gaske.':'Text-only study. The same graded decisions and course progress; no video or audio required.')
 note.className='gd-text-note';root.append(note)
 const content=e('div','');root.append(content)
 const choices:number[]=[],missed=new Set<number>()
 let index=0,submitted=false
 const focus=(h:HTMLElement)=>{h.tabIndex=-1;h.focus({preventScroll:true});h.scrollIntoView({block:'nearest'})}
 const showRead=()=>{content.replaceChildren();const h=e('h3',tr?'Karanta darasin':'Read the lesson');content.append(h);for(const para of tr?.paragraphs??o.course.paragraphs)content.append(e('p',para));const start=b(tr?'Fara tambayoyi':'Start graded decisions',next);start.className='primary';content.append(start);o.track(0,false)}
 const next=()=>{
  content.replaceChildren()
  if(index===o.course.questions.length){
   const h=e('h3',tr?'An kammala tambayoyi':'Decisions completed')
   const done=b(tr?'Ajiye sakamako':'Finish lesson',()=>{if(submitted)return;submitted=true;done.disabled=true;o.finish([...choices],missed)});done.className='primary';content.append(h,done);focus(h);return
  }
  const original=o.course.questions[index]!,view=tr?.questions[index]??original
  const h=e('h3',tr?`Tambaya ${index+1} / ${o.course.questions.length}`:`Decision ${index+1} of ${o.course.questions.length}`)
  const prompt=e('p',view.prompt);const feedback=e('p','');feedback.setAttribute('role','status');feedback.setAttribute('aria-live','polite')
  const group=e('div','');group.className='gd-text-choices'
  content.append(h,prompt,group,feedback)
  let answered=false
  view.choices.forEach((label,n)=>group.append(b(label,()=>{
   if(answered)return
   if(n!==original.answer){missed.add(index);feedback.textContent=tr?'Sake gwadawa. '+view.hint:'Try again. '+view.hint;return}
   answered=true;choices.push(n);group.querySelectorAll('button').forEach(button=>button.disabled=true)
   feedback.textContent=tr?'Daidai. '+view.hint:'Correct. '+view.hint
   const proceed=b(tr?'Ci gaba':'Continue',()=>{index++;next()});proceed.className='primary';content.append(proceed);proceed.focus()
  })))
  o.track(index,true);focus(h)
 }
 showRead();return root
}
