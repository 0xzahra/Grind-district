// Explicit, isolated city session. Not installed in the live game.
// The caller must first disable legacy economy mutations and full-save sync,
// and establish a separately authenticated, sealed staging account.
import {bindResaleStorefront} from './storefront-binding.ts'
import {CityCheckpointClient,type CityPoint} from './checkpoint-client.ts'
import type {projectResale,Cosmetic} from './projection.ts'
type Projection=ReturnType<typeof projectResale>
type Catalog=Parameters<typeof projectResale>[4]
type Options={
 player:string
 catalog:Catalog
 transport:(action:Record<string,unknown>)=>Promise<unknown>
 // Must become false synchronously on sign-out or authority cutover failure.
 authorityReady:()=>boolean
 apply:(projection:Projection,preferences:Record<string,unknown>)=>void
 applyCheckpoint:(point:CityPoint)=>void
 cosmetic:()=>Cosmetic
 label:(sku:string)=>string
}
export function createIsolatedCitySession(o:Options){
 let disposed=false,started=false,starting=false,checkpointFresh=false
 let shelf:Awaited<ReturnType<typeof bindResaleStorefront>>|null=null
 let queue:Promise<unknown>=Promise.resolve()
 const ready=()=>!disposed&&!!o.player&&o.authorityReady()
 const transport=async(a:Record<string,unknown>)=>{
  if(!ready())throw Error('City authority unavailable')
  const result=await o.transport(a)
  if(!ready())throw Error('Account changed')
  return result
 }
 const checkpoint=new CityCheckpointClient(transport)
 const serial=<T>(fn:()=>Promise<T>):Promise<T>=>{
  const task=queue.then(async()=>{if(!started||!ready())throw Error('City session unavailable');return fn()})
  queue=task.catch(()=>undefined)
  return task
 }
 const dispose=()=>{
  disposed=true;started=false;checkpointFresh=false
  checkpoint.reset(async()=>{throw Error('Account changed')})
  shelf?.dispose();shelf=null
 }
 return {
  async start(){
   if(!ready()||started||starting)throw Error('City session unavailable')
   starting=true
   try{
    const point=await checkpoint.read()
    if(!ready())throw Error('Account changed')
    const next=await bindResaleStorefront({...o,transport,authorityReady:ready,
     runMutation:(_action,perform)=>serial(async()=>{checkpointFresh=false;return perform()})})
    if(!ready()){next.dispose();throw Error('Account changed')}
    shelf=next
    if(point)o.applyCheckpoint(point)
    checkpointFresh=true;started=true
   }catch(e){dispose();throw e}
   finally{starting=false}
  },
  mutate(action:Record<string,unknown>){
   return serial(async()=>{
    // A confirmed transaction can advance the balance revision. Never
    // mistake a checkpoint refresh failure for a failed purchase.
    checkpointFresh=false
    return shelf!.coordinator.mutate(action,o.cosmetic())
   })
  },
  saveCheckpoint(point:CityPoint){
   return serial(async()=>{
    if(!checkpointFresh){await checkpoint.read();checkpointFresh=true}
    try{await checkpoint.write(point)}catch(e){checkpointFresh=false;throw e}
   })
  },
  refresh(){
   return serial(async()=>{
    checkpointFresh=false
    await shelf!.refresh()
    await checkpoint.read()
    checkpointFresh=true
   })
  },
  dispose
 }
}
