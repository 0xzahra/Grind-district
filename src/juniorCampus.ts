import { studio, node } from './studioPlayer.ts'
import { teenLessons, filmFor, type Film } from './studio.ts'
import { cityStops, welcome } from './juniorStories.ts'

// The age choice and stars last only for this visit.
export function juniorCampus(teen:boolean){
 const dialog=node('dialog','studio-modal')
 dialog.id='junior-campus'
 const title=teen?'Teen Campus':'Junior Campus'
 dialog.setAttribute('aria-label',title)
 const storyLength=teen?0:welcome.length
 const stops=teen?cityStops:[...welcome,...cityStops]
 const films:Film[]=stops.map(([heading,scene,labels,text,prompt,correct,other],i)=>({
  id:'stop'+i,title:heading,beats:[{heading,scene,labels,text,level:i<storyLength?'Ada’s first day':title}],anchors:[0],
  checks:[{prompt,choices:i%2?[other,correct]:[correct,other],answer:i%2,hint:text}],sources:''
 }))
 if(teen)for(const id of teenLessons){
   const f=filmFor(id);if(f)films.push(f)
 }
 const solved=new Set<string>()
 const leave=()=>dialog.close()
 function play(i:number){
   const f=films[i]!
   dialog.replaceChildren(studio(f,{junior:true,back:path,leave,
     onward:i+1<films.length?()=>play(i+1):undefined,
     finish:answers=>{if(answers.every(n=>n>=0))solved.add(f.id)}
   }))
 }
 function path(){
   const list=node('section','studio')
   const progress=node('p','',solved.size===films.length?'★ You finished every stop!':solved.size+' / '+films.length+' stars this visit')
   const meter=node('div','st-meter')
   meter.setAttribute('aria-hidden','true')
   films.forEach(f=>meter.append(node('i',solved.has(f.id)?'done':'')))
   list.append(node('h2','',title),progress,meter)
   if(!teen)list.append(node('strong','','Ada’s first day'),node('p','','Listen, say the words and help Ada find the owner of a missing bag.'))
   films.forEach((f,i)=>{
     if(i===storyLength)list.append(node('strong','','Around the city'))
     if(teen&&i===cityStops.length)list.append(node('strong','','Life and technology'))
     const key=node('button',solved.has(f.id)?'st-go':'',(solved.has(f.id)?'★ ':'')+f.title)
     key.onclick=()=>play(i)
     list.append(key)
   })
   const exit=node('button','','Back to title')
   exit.onclick=leave;list.append(exit)
   dialog.replaceChildren(list)
 }
 path()
 dialog.onclose=()=>dialog.remove()
 document.body.append(dialog);dialog.showModal()
}
