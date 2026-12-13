import { studio, node } from './studioPlayer.ts'
import { teenLessons, filmFor, type Film, type Beat } from './studio.ts'

// A self-contained learning game. No chat, uploads, trading, payments or account required.
const stops:[string,Beat['scene'],string,string,string,string,string][]=[
 ['Campus','wire','Phone|Server|Reply','You tap the school timetable. Your phone asks a computer called a server for the page. The server sends a reply.','Which one sends the page back?','The server','The charger'],
 ['Safety Desk','shield','Pause|Block|Tell','A stranger offers free game coins for your home address. Keep it private. Block the message and show a trusted adult.','What do you share with the stranger?','My street','Nothing'],
 ['Café','scale','10 coins|6 lunch|4 left','You have ten pretend coins. Save six for lunch before buying stickers. You can spend four and still afford lunch.','Which pack leaves enough for lunch?','Four coins','Six coins'],
 ['Influencer Row','chat','Ask|Listen|Respect','Ada takes a photo of a friend. She asks before sharing it. Her friend says no. Ada keeps it private.','Can Ada post it if she adds a filter?','Yes','No'],
 ['Builders Hub','steps','Draw|Test|Improve','Musa draws a map for new pupils. A friend follows it but misses the library. Musa adds a clear arrow and tries again.','How can Musa check the fix?','Ask another pupil to try','Add more colours and stop'],
]
export function juniorCampus(teen:boolean){
 const dialog=node('dialog','studio-modal')
 dialog.id='junior-campus'
 const title=teen?'Teen Campus':'Junior Campus'
 dialog.setAttribute('aria-label',title)
 const films:Film[]=stops.map(([heading,scene,labels,text,prompt,a,b],i)=>({
  id:'stop'+i,title:heading,beats:[{heading,scene,labels,text,level:title}],anchors:[0],
  checks:[{prompt,choices:[a,b],answer:i%2,hint:text}],sources:''
 }))
 if(teen)for(const id of teenLessons){
   const f=filmFor(id);if(f)films.push(f)
 }
 const solved=new Set<string>()
 const leave=()=>dialog.close()
 function path(){
   const list=node('section','studio')
   list.append(node('h2','',title),node('p','','Explore the city one decision at a time. '+solved.size+' / '+films.length+' stops solved this visit.'))
   for(const f of films){
     const key=node('button',solved.has(f.id)?'st-go':'',(solved.has(f.id)?'✓ ':'')+f.title)
     key.onclick=()=>dialog.replaceChildren(studio(f,{junior:true,back:path,leave,finish:answers=>{
       if(answers.every(n=>n>=0))solved.add(f.id)
     }}))
     list.append(key)
   }
   const exit=node('button','','Back to title')
   exit.onclick=leave;list.append(exit)
   dialog.replaceChildren(list)
 }
 path()
 dialog.onclose=()=>dialog.remove()
 document.body.append(dialog);dialog.showModal()
}
