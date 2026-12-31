// Optional preview binding. Never call this until every credit mutation,
// legacy migration and profile sync is protected by the same authority.
import {installResaleShelf,removeResaleShelf, type ResaleShelf} from '../../src/resaleShelf.ts'
import {ResaleCoordinator} from './client-coordinator.ts'
import type {projectResale,Preserved,Cosmetic} from './projection.ts'
type Projection=ReturnType<typeof projectResale>
type Catalog=Parameters<typeof projectResale>[4]
type Options={
 player:string; catalog:Catalog; legacy:readonly Preserved[];
 transport:(action:Record<string,unknown>)=>Promise<unknown>
 authorityReady:()=>boolean
 apply:(projection:Projection,prefs:Record<string,unknown>)=>void
 label:(sku:string)=>string
 cosmetic:()=>Cosmetic
}
export async function bindResaleStorefront(o:Options){
 if(!o.authorityReady())throw Error('Complete account authority required')
 let quotes:Projection['refundable']=[],active=true,valid=false
 const coordinator=new ResaleCoordinator(o.player,o.transport,o.catalog,o.legacy,(p,prefs)=>{
  if(!active||!o.authorityReady())throw Error('Storefront disabled')
  quotes=p.refundable;o.apply(p,prefs)
 })
 await coordinator.refresh(o.cosmetic())
 if(!o.authorityReady())throw Error('Storefront disabled')
 const view:ResaleShelf={
  quotes:()=>active&&valid&&o.authorityReady()?quotes:[],
  refresh:async()=>{
   if(!active||!o.authorityReady())throw Error('Storefront disabled')
   await coordinator.refresh(o.cosmetic());valid=true
  },
  label:o.label,
  sell:async receipt=>{
   if(!active||!valid||!o.authorityReady()||!quotes.some(q=>q.id===receipt))throw Error('Sale unavailable')
   try{await coordinator.mutate({op:'sell',receipt},o.cosmetic())}catch(e){valid=false;throw e}
  }
 }
 valid=true;installResaleShelf(view)
 return {
  coordinator,
  refresh:()=>coordinator.refresh(o.cosmetic()),
  dispose:()=>{active=false;quotes=[];coordinator.reset('',[]);installResaleShelf(null)}
 }
}
