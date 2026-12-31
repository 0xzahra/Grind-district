// Optional preview binding. Never call this until every credit mutation,
// legacy migration and profile sync is protected by the same authority.
import {installResaleShelf,removeResaleShelf, type ResaleShelf} from '../../src/resaleShelf.ts'
import {ResaleCoordinator} from './client-coordinator.ts'
import type {projectResale,Cosmetic} from './projection.ts'
type Projection=ReturnType<typeof projectResale>
type Catalog=Parameters<typeof projectResale>[4]
type Options={
 player:string; catalog:Catalog;
 transport:(action:Record<string,unknown>)=>Promise<unknown>
 authorityReady:()=>boolean
 apply:(projection:Projection,prefs:Record<string,unknown>)=>void
 label:(sku:string)=>string
 cosmetic:()=>Cosmetic
 // Optional shared session queue, used by the isolated city runtime.
 runMutation?:(action:Record<string,unknown>,perform:()=>Promise<unknown>)=>Promise<unknown>
}
export async function bindResaleStorefront(o:Options){
 if(!o.authorityReady())throw Error('Complete account authority required')
 let quotes:Projection['refundable']=[],active=true,valid=false
 const coordinator=new ResaleCoordinator(o.player,o.transport,o.catalog,(p,prefs)=>{
  if(!active||!o.authorityReady())throw Error('Storefront disabled')
  try{o.apply(p,prefs);quotes=p.refundable}catch(e){valid=false;quotes=[];throw e}
 })
 await coordinator.refresh(o.cosmetic())
 if(!o.authorityReady())throw Error('Storefront disabled')
 const view:ResaleShelf={
  quotes:()=>active&&valid&&o.authorityReady()?quotes:[],
  refresh:async()=>{
   if(!active||!o.authorityReady())throw Error('Storefront disabled')
   valid=false
   if(!await coordinator.refresh(o.cosmetic()))throw Error('Refresh required')
   valid=true
  },
  label:o.label,
  sell:async receipt=>{
   if(!active||!valid||!o.authorityReady()||!quotes.some(q=>q.id===receipt))throw Error('Sale unavailable')
   try{
    const action={op:'sell',receipt}
    const perform=()=>coordinator.mutate(action,o.cosmetic())
    await (o.runMutation?o.runMutation(action,perform):perform())
   }catch(e){valid=false;throw e}
  }
 }
 valid=true;installResaleShelf(view)
 return {
  coordinator,
  refresh:()=>view.refresh(),
  dispose:()=>{active=false;quotes=[];coordinator.reset('');removeResaleShelf(view)}
 }
}
