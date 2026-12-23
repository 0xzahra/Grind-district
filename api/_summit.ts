// Only invoked after existing Privy/NEAR session and claimed-player authentication.
import type { SupabaseClient } from '@supabase/supabase-js'
const validID=(x:unknown):x is string=>typeof x==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x)
const text=(x:unknown,max:number)=>typeof x==='string'?x.trim().slice(0,max):''
function safeJoin(raw:unknown):string|null{
 try{const u=new URL(String(raw));const allow=(process.env.SUMMIT_ALLOWED_HOSTS??'').split(',').map(s=>s.trim().toLowerCase()).filter(Boolean);
 return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&allow.includes(u.hostname)?u.toString():null}catch{return null}
}
export async function summit(db:SupabaseClient,userId:string,body:Record<string,unknown>={}){
 const action=String(body.action||'list')
 // Do not enable registration on main or unknowingly use the production DB.
 if(process.env.VERCEL_ENV!=='preview'||process.env.SUMMIT_STAGING!=='enabled'||!process.env.SUMMIT_STAGING_DB||process.env.SUMMIT_STAGING_DB!==process.env.SUPABASE_URL) return {status:503,data:{error:'Summit registration is not open yet.'}}
 const host=await db.from('summit_organizers').select('organization').eq('user_id',userId).maybeSingle()
 if(host.error)return {status:503,data:{error:'Registration unavailable'}}
 if(action==='list'){
  const results=await db.from('summit_events').select('id,title,agenda,starts_at,ends_at,capacity,published,summit_organizers(organization)').eq('published',true).gte('ends_at',new Date().toISOString()).order('starts_at').limit(30)
  const mine=await db.from('summit_tickets').select('event_id,id').eq('user_id',userId)
  if(results.error||mine.error)return {status:503,data:{error:'Event calendar unavailable'}}
  const drafts=host.data?await db.from('summit_events').select('id,title,starts_at,published').eq('host_id',userId).order('starts_at').limit(30):null
  const counts=await db.rpc('summit_counts',{p_events:(results.data??[]).map(e=>e.id)})
  if(counts.error)return {status:503,data:{error:'Event counts unavailable'}}
  return {status:200,data:{events:(results.data??[]).map(e=>({...e,registered:counts.data?.find((c:{event_id:string})=>c.event_id===e.id)?.registered??0,checked_in:counts.data?.find((c:{event_id:string})=>c.event_id===e.id)?.checked_in??0})),tickets:mine.data??[],organizer:host.data?.organization??null,drafts:drafts?.data??[]}}
 }
 if(action==='register'||action==='cancel'){
  if(!validID(body.id)|| (action==='register'&&body.consent!==true))return {status:400,data:{error:'Choose event and consent first.'}}
  const r=await db.rpc('summit_rsvp',{p_event:body.id,p_user:userId,p_register:action==='register'})
  return r.error?{status:503,data:{error:'Registration unavailable'}}:{status:r.data?.error?409:200,data:r.data}
 }
 if(action==='checkin'&&validID(body.id)){
  const e=await db.from('summit_events').select('join_url,starts_at,ends_at,published').eq('id',body.id).maybeSingle()
  const t=await db.from('summit_tickets').select('id').eq('event_id',body.id).eq('user_id',userId).maybeSingle()
  if(!t.data||!e.data?.published||Date.parse(e.data.starts_at)>Date.now()+900000||Date.parse(e.data.ends_at)<Date.now())return {status:403,data:{error:'Your ticket is required and doors must be open.'}}
  const url=safeJoin(e.data.join_url);if(!url)return {status:503,data:{error:'The organizer has not configured an approved stream.'}}
  const check=await db.from('summit_tickets').update({checked_in_at:new Date().toISOString()}).eq('event_id',body.id).eq('user_id',userId).select('id').maybeSingle()
  return check.error||!check.data?{status:503,data:{error:'Check-in unavailable'}}:{status:200,data:{url}}
 }
 if(!host.data)return {status:403,data:{error:'Organizer access requires Grind District approval.'}}
 if(action==='create'){
  const title=text(body.title,120),agenda=text(body.agenda,1500),starts=new Date(String(body.starts??'')),ends=new Date(String(body.ends??'')),capacity=Number(body.capacity)
  if(title.length<3||!agenda||!(starts.getTime()>Date.now())||!(ends.getTime()>starts.getTime())||!Number.isInteger(capacity)||capacity<1||capacity>1000)return {status:400,data:{error:'Enter a valid future agenda, time and capacity.'}}
  const join=safeJoin(body.join);if(body.join&&!join)return {status:400,data:{error:'Use an approved HTTPS event service.'}}
  const r=await db.from('summit_events').insert({host_id:userId,title,agenda,starts_at:starts.toISOString(),ends_at:ends.toISOString(),capacity,join_url:join}).select('id').single()
  return r.error?{status:503,data:{error:'Could not save draft'}}:{status:200,data:{id:r.data.id}}
 }
 if(action==='publish'&&validID(body.id)){
  const r=await db.from('summit_events').update({published:true}).eq('id',body.id).eq('host_id',userId).gt('starts_at',new Date().toISOString()).select('id').maybeSingle()
  return r.error||!r.data?{status:404,data:{error:'Draft unavailable'}}:{status:200,data:{published:true}}
 }
 return {status:400,data:{error:'Unknown event action'}}
}
