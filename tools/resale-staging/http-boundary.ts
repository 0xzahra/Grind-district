// Unmounted HTTP boundary for an isolated preview only.
// Authentication and eligibility are required dependencies, never request fields.
import {dispatchResale,RequestError,type Rpc,type Context} from './dispatch.ts'
type Request={method?:string;headers:Record<string,string|undefined>;body?:unknown}
type Response={status:number;body:unknown;headers:Record<string,string>}
type Dependencies={
 enabled:()=>boolean
 verify:(headers:Request['headers'],nearSession:unknown)=>Promise<string|null>
 exists:(player:string)=>Promise<boolean>
 authorize:(player:string,action:Parameters<Context['authorize']>[0],resource:string)=>Promise<boolean>
 rpc:Rpc
}
const record=(x:unknown):x is Record<string,unknown>=>!!x&&typeof x==='object'&&!Array.isArray(x)
const reply=(status:number,body:unknown):Response=>({status,body,headers:{'Cache-Control':'private, no-store','Content-Type':'application/json'}})
export function createStageBoundary(deps:Dependencies) {
 return async(req:Request):Promise<Response>=>{
  if(!deps.enabled())return reply(404,{error:'not_found'})
  if(req.method!=='POST')return reply(405,{error:'method_not_allowed'})
  const b=req.body
  if(!record(b)||Object.keys(b).some(k=>!['nearSession','action'].includes(k))||!record(b.action))return reply(400,{error:'invalid_request'})
  try{if(JSON.stringify(b).length>8192)return reply(413,{error:'request_too_large'})}catch{return reply(400,{error:'invalid_request'})}
  try{
   const player=await deps.verify(req.headers,b.nearSession)
   if(!player)return reply(401,{error:'sign_in'})
   if(!await deps.exists(player))return reply(404,{error:'player_not_found'})
   const data=await dispatchResale({player,rpc:deps.rpc,authorize:(a,r)=>deps.authorize(player,a,r)},b.action)
   return reply(200,data)
  }catch(e){
   if(e instanceof RequestError)return reply(e.code==='not_eligible'?403:400,{error:e.code})
   // Do not disclose database details, tokens or account identifiers.
   const message=e instanceof Error?e.message:''
   if(/stale (balance |preference |checkpoint )?revision|course version changed/i.test(message))return reply(409,{error:'refresh_required'})
   if(/event closed/i.test(message))return reply(409,{error:'event_closed'})
   if(/invalid event/i.test(message))return reply(400,{error:'invalid_request'})
   if(/insufficient|ownership limit|already own|sell attached|no verified owned purchase/i.test(message))return reply(409,{error:'operation_refused'})
   return reply(503,{error:'temporarily_unavailable'})
  }
 }
}
