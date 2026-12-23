import './summitDesk.css'
import { summitSeatCount } from './summitPlan.ts'
import { heldNearProof } from './state.ts'
type EventRow={id:string;title:string;agenda:string;starts_at:string;ends_at:string;capacity:number;registered?:number;checked_in?:number;published:boolean;summit_organizers?:{organization:string}}
type Result={error?:string;events?:EventRow[];tickets?:{event_id:string;id:string}[];organizer?:string;drafts?:EventRow[];url?:string}
const el=<K extends keyof HTMLElementTagNameMap>(tag:K,txt='')=>{const x=document.createElement(tag);x.textContent=txt;return x}
async function request(action:string, values:Record<string,unknown>={}):Promise<Result>{
 const {accessToken}=await import('./login.ts');const token=await accessToken();const near=token?null:heldNearProof()
 if(!token&&!near)return {error:'Sign in to register or host an event.'}
 try{const r=await fetch('/api/profile?op=summit',{method:'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify({action,...values,...(near?{near}:{})})});return await r.json()}catch{return {error:'Event service unavailable. Try again later.'}}
}
export function openSummitDesk(){
 document.querySelector('#summit-desk')?.remove()
 const d=el('dialog');d.id='summit-desk';d.className='gd-section-cert';d.style.cssText='width:min(94vw,660px);max-height:85dvh;overflow:auto;padding:20px;border:1px solid #d4b475;border-radius:22px'
 d.setAttribute('aria-label','Summit registration')
 const status=el('p','Loading event calendar…');status.setAttribute('role','status')
 const content=el('section');content.style.cssText='display:grid;gap:12px'
 const btn=(label:string,fn:()=>void)=>{const b=el('button',label);b.className='primary';b.type='button';b.onclick=fn;return b}
 const ticket=(ev:EventRow,id:string)=>{const t=el('p','Ticket '+id.slice(0,8).toUpperCase()+' · '+ev.title);t.style.cssText='padding:14px;border:1px solid #d4b475;border-radius:12px;font-weight:700';return t}
 const run=async(action:string,v:Record<string,unknown>)=>{status.textContent='Please wait…';const r=await request(action,v);if(r.error){status.textContent=r.error;return}await refresh()}
 const refresh=async()=>{
  const r=await request('list');content.replaceChildren()
  status.textContent=r.error??'Select an event to reserve your free ticket. No wallet payment.'
  if(r.error){content.append(el('p','The venue is open for exploration. Real registration is available only when enabled and verified.'));if(r.error.startsWith('Sign in'))content.append(btn('Sign in',()=>{d.close();void import('./login.ts').then(m=>m.openLogin('Sign in to reserve your summit ticket.'))}));return}
  if(!r.events?.length)content.append(el('p','No published summits yet.'))
  for(const e of [...(r.events??[])].sort((a,b)=>Number(b.id===new URLSearchParams(location.search).get('summit'))-Number(a.id===new URLSearchParams(location.search).get('summit')))){
   const card=el('article');card.style.cssText='border:1px solid #d4b475;border-radius:14px;padding:12px;display:grid;gap:7px'
   card.append(el('h3',e.title),el('p',(e.summit_organizers?.organization??'Grind District')+' · '+new Date(e.starts_at).toLocaleString()),el('p',e.agenda),el('p',e.registered+' registered / '+e.capacity+' tickets · '+e.checked_in+' checked in'))
   const mine=r.tickets?.find(t=>t.event_id===e.id)
   if(mine){card.append(ticket(e,mine.id),btn('Cancel reservation',()=>void run('cancel',{id:e.id})),btn('Check in to event',async()=>{const x=await request('checkin',{id:e.id});if(x.error){status.textContent=x.error;return}if(x.url){const a=el('a','Open approved event stream');a.href=x.url;a.target='_blank';a.rel='noopener noreferrer';card.append(a)}}))}
   else{const label=el('label',' I agree to store my game account ID and ticket for this event.');const consent=el('input');consent.type='checkbox';label.prepend(consent);card.append(label,btn('Reserve free ticket',()=>{if(!consent.checked){status.textContent='Please agree to registration first.';return}void run('register',{id:e.id,consent:true})}))}
   const link=el('a','Share event link');const u=new URL(location.origin);u.searchParams.set('summit',e.id);link.href=u.toString();link.target='_blank';link.rel='noopener noreferrer';card.append(link);content.append(card)
  }
  if(r.organizer){
   const form=el('form');form.style.cssText='display:grid;gap:8px'
   form.append(el('h3','Host as '+r.organizer))
   const input=(name:string,type:string,placeholder:string)=>{const a=el('input');a.name=name;a.type=type;a.placeholder=placeholder;a.setAttribute('aria-label',placeholder);form.append(a);return a}
   const title=input('title','text','Event title'),agenda=input('agenda','text','Agenda'),starts=input('starts','datetime-local','Start time'),ends=input('ends','datetime-local','End time'),capacity=input('capacity','number','Ticket capacity (up to 1,000)'),join=input('join','url','Approved live stream URL (optional)')
   capacity.value='1000';capacity.min='1';capacity.max='1000'
   form.append(btn('Save organizer draft',()=>{if(!starts.value||!ends.value){status.textContent='Choose a start and end time.';return}void run('create',{title:title.value,agenda:agenda.value,starts:new Date(starts.value).toISOString(),ends:new Date(ends.value).toISOString(),capacity:Number(capacity.value),join:join.value})}))
   form.onsubmit=e=>e.preventDefault();content.append(form)
   for(const draft of r.drafts??[])if(!draft.published)content.append(btn('Publish '+draft.title,()=>void run('publish',{id:draft.id})))
  }else content.append(el('p','Represent a blockchain organization? Partner hosting requires approval from Grind District.'))
 }
 d.append(el('h2','Grind District Summit'),el('p',summitSeatCount()+' modeled seats · online concurrency not yet certified'),status,content,btn('Close',()=>d.close()))
 d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);d.showModal();void refresh()
}
