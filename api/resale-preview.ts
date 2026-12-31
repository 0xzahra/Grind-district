// Isolated preview only. Production and every other branch return 404.
import {createClient} from '@supabase/supabase-js'
import {stageConfig} from '../tools/resale-staging/preview-config.ts'
import {createStageBoundary} from '../tools/resale-staging/http-boundary.ts'
import {verifyStageActor} from '../tools/resale-staging/server-auth.ts'

type Req={method?:string;headers:Record<string,string|string[]|undefined>;body?:unknown}
type Res={setHeader(k:string,v:string):void;status(n:number):{json(v:unknown):void}}
export default async function handler(req:Req,res:Res){
 res.setHeader('Cache-Control','private, no-store')
 const config=stageConfig(process.env)
 if(!config)return res.status(404).json({error:'not_found'})
 const db=createClient(config.url,config.key,{auth:{persistSession:false,autoRefreshToken:false}})
 const boundary=createStageBoundary({
  enabled:()=>true,
  verify:async(headers,session)=>{
   const actor=await verifyStageActor(headers,session)
   return actor&&config.players.has(actor)?actor:null
  },
  exists:async player=>{
   const r=await db.from('resale_stage_balance').select('player').eq('player',player).maybeSingle()
   return !r.error&&r.data?.player===player
  },
  authorize:async(player,action,resource)=>config.players.has(player)&&config.allowed[action].has(resource),
  rpc:async(name,args)=>{
   const {data,error}=await db.rpc(name,args)
   if(error)throw Error(error.message)
   return data
  }
 })
 const headers:Record<string,string|undefined>={}
 for(const [k,v] of Object.entries(req.headers))if(typeof v==='string')headers[k.toLowerCase()]=v
 const out=await boundary({method:req.method,headers,body:req.body})
 for(const [k,v] of Object.entries(out.headers))res.setHeader(k,v)
 return res.status(out.status).json(out.body)
}
