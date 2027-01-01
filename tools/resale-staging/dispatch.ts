// Server-only staging adapter. Not an HTTP route. The caller must verify the
// session and resolve the player before invoking this adapter.
import {checkCourseStep} from './course-step.ts'

export type Rpc = (name:string,args:Record<string,unknown>)=>Promise<unknown>
export type Context = {
 player:string
 rpc:Rpc
 // Required server-side eligibility check. Never accept these decisions from a client.
 authorize:(action:'buy'|'bundle'|'course'|'event',resource:string)=>Promise<boolean>
}
export class RequestError extends Error {
 code:string
 constructor(code:string){super(code);this.code=code}
}
const fail=(code='invalid_request'):never=>{throw new RequestError(code)}
const uuid=(v:unknown):string=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v)?v:fail()
const word=(v:unknown):string=>typeof v==='string'&&/^[a-zA-Z0-9_:-]{1,100}$/.test(v)?v:fail()
const offerId=(v:unknown):string=>typeof v==='string'&&/^[a-zA-Z0-9_:+-]{1,200}$/.test(v)?v:fail()
const revision=(v:unknown):number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0?v:fail()
const obj=(v:unknown):Record<string,unknown>=>v!==null&&typeof v==='object'&&!Array.isArray(v)?v as Record<string,unknown>:fail()
function keys(v:Record<string,unknown>,allowed:string[]) {
 if(Object.keys(v).some(k=>!allowed.includes(k)))fail()
}
export async function dispatchResale(ctx:Context,input:unknown) {
 if(!ctx.player||ctx.player.length>100)fail('unauthenticated')
 const v=obj(input),p=ctx.player
 const permit=async(action:'buy'|'bundle'|'course'|'event',resource:string)=>{
  if(!await ctx.authorize(action,resource))fail('not_eligible')
 }
 let result:unknown
 switch(v.op) {
  case 'read':
   keys(v,['op']);return ctx.rpc('resale_stage_preferences_read',{p_player:p})
  case 'event-progress':
   keys(v,['op']);return ctx.rpc('resale_stage_event_progress',{p_player:p})
  case 'checkpoint-read':
   keys(v,['op']);return ctx.rpc('resale_stage_checkpoint_read',{p_player:p})
  case 'checkpoint-write':
   keys(v,['op','balanceRevision','checkpointRevision','checkpoint'])
   return ctx.rpc('resale_stage_checkpoint_write',{p_player:p,p_balance_revision:revision(v.balanceRevision),p_checkpoint_revision:revision(v.checkpointRevision),p_checkpoint:obj(v.checkpoint)})
  case 'preferences':
   keys(v,['op','balanceRevision','preferenceRevision','preferences'])
   result=await ctx.rpc('resale_stage_preferences_write',{p_player:p,p_balance_revision:revision(v.balanceRevision),p_pref_revision:revision(v.preferenceRevision),p_prefs:obj(v.preferences)})
   return {result,snapshot:result}
  case 'buy': {
   keys(v,['op','sku','receipt','parent','revision'])
   const sku=word(v.sku),receipt=uuid(v.receipt),parent=v.parent==null?null:uuid(v.parent),rev=revision(v.revision)
   await permit('buy',sku)
   result=await ctx.rpc('resale_stage_buy',{p_player:p,p_sku:sku,p_receipt:receipt,p_parent:parent,p_revision:rev})
   break
  }
  case 'sell':
   keys(v,['op','receipt','revision'])
   result=await ctx.rpc('resale_stage_sell',{p_player:p,p_receipt:uuid(v.receipt),p_revision:revision(v.revision)})
   break
  case 'bundle': {
   keys(v,['op','offer','request','look','jewel','revision'])
   const offer=offerId(v.offer),request=uuid(v.request),look=uuid(v.look),jewel=uuid(v.jewel),rev=revision(v.revision)
   await permit('bundle',offer)
   result=await ctx.rpc('resale_stage_buy_bundle',{p_player:p,p_offer:offer,p_request:request,p_look:look,p_jewel:jewel,p_revision:rev})
   break
  }
  case 'event-join': {
   keys(v,['op','event'])
   const id=typeof v.event==='string'&&/^20\d{2}-\d{2}-\d{2}-(AMA|Spaces talk|Demo day|Panel|Workshop)$/.test(v.event)?v.event:fail()
   await permit('event',id)
   result=await ctx.rpc('resale_stage_register_event',{p_player:p,p_id:id})
   break
  }
  case 'course-step': {
   keys(v,['op','course','question','choice'])
   let step:ReturnType<typeof checkCourseStep>
   try{step=checkCourseStep(v.course,v.question,v.choice)}catch{ return fail() }
   await permit('course',step.course)
   result=await ctx.rpc('resale_stage_course_step_with_milestones',{p_player:p,p_course:step.course,p_total:step.total,p_question:step.question,p_correct:step.correct})
   break
  }
  default: return fail()
 }
 // Never construct a balance or ownership from the request or local save.
 // A later concurrent operation may advance this snapshot again; clients must
 // reject snapshots older than their last observed revision.
 const snapshot=await ctx.rpc('resale_stage_preferences_read',{p_player:p})
 return {result,snapshot}
}
