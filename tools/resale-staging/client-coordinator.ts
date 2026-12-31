// Preview integration helper. The server remains the only ownership and credit authority.
import {projectResale,type Snapshot,type Cosmetic} from './projection.ts'
type Catalog=Parameters<typeof projectResale>[4]
type Envelope={authority:Snapshot;preferenceRevision:number;preferences:Record<string,unknown>}
type Transport=(action:Record<string,unknown>)=>Promise<unknown>
type Projected=ReturnType<typeof projectResale>
const integer=(n:unknown):n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=0
function envelope(raw:unknown):Envelope {
 if(!raw||typeof raw!=='object')throw Error('Invalid server snapshot')
 const v=raw as Envelope,a=v.authority
 if(!a||typeof a.player!=='string'||!integer(a.revision)||!integer(a.earned)||!integer(a.toppedUp)||!Array.isArray(a.receipts)||!Array.isArray(a.legacy)||!integer(v.preferenceRevision)||!v.preferences||typeof v.preferences!=='object')throw Error('Invalid server snapshot')
 return v
}
export class ResaleCoordinator {
 private generation=0
 private player:string
 private revision=-1
 private prefRevision=-1
 private current:Envelope|null=null
 private queue:Promise<unknown>=Promise.resolve()
 private transport:Transport
 private catalog:Catalog
 private apply:(projection:Projected,prefs:Record<string,unknown>)=>void
 constructor(player:string,transport:Transport,catalog:Catalog,apply:(projection:Projected,prefs:Record<string,unknown>)=>void){
  this.player=player;this.transport=transport;this.catalog=catalog;this.apply=apply
 }
 // Call on sign-out or before binding a different account. In-flight responses
 // from the previous account must not change the next account's city.
 reset(player:string){
  this.generation++;this.player=player;this.revision=-1;this.prefRevision=-1;this.current=null;this.queue=Promise.resolve()
 }
 private accept(raw:unknown,generation:number,cosmetic:Cosmetic){
  if(generation!==this.generation)return false
  const e=envelope(raw),s=e.authority
  if(s.player!==this.player)throw Error('Wrong account snapshot')
  if(s.revision<this.revision||e.preferenceRevision<this.prefRevision)return false
  // Projection validates every receipt and excludes sold items. Never union
  // local inventory or accept a client balance as a server snapshot.
  const p=projectResale(this.player,Math.max(0,this.revision),s,s.legacy!,this.catalog,cosmetic)
  // Advance the high-water marks even if local application fails, but never
  // permit a mutation until the corresponding snapshot has been applied.
  this.revision=s.revision;this.prefRevision=e.preferenceRevision;this.current=null
  this.apply(p,e.preferences)
  this.current=e
  return true
 }
 async refresh(cosmetic:Cosmetic={}){
  const g=this.generation
  return this.accept(await this.transport({op:'read'}),g,cosmetic)
 }
 // Serialize mutations on this device. Other devices are protected by server
 // revisions. Do not silently retry a rejected purchase or sale.
 mutate(action:Record<string,unknown>,cosmetic:Cosmetic={}):Promise<unknown>{
  if(!['buy','sell','bundle','preferences','course-step'].includes(String(action.op)))return Promise.reject(Error('Invalid operation'))
  const g=this.generation
  const task=this.queue.then(async()=>{
   if(g!==this.generation||!this.current)throw Error('Refresh your account first')
   const a={...action}
   if(['buy','sell','bundle'].includes(String(a.op)))a.revision=this.revision
   if(a.op==='preferences'){a.balanceRevision=this.revision;a.preferenceRevision=this.prefRevision}
   try{
    const response=await this.transport(a) as {result:unknown;snapshot:unknown}
    if(g!==this.generation)throw Error('Account changed')
    if(!this.accept(response.snapshot,g,cosmetic) && !await this.refresh(cosmetic))
     throw Error('Refresh required after confirmed mutation')
    return response.result
   }catch(e){
    // A network loss can follow a committed transaction. Refresh, but never
    // repeat the mutation automatically; retain its original request ID.
    if(g===this.generation)try{await this.refresh(cosmetic)}catch{/* preserve original error */}
    throw e
   }
  })
  this.queue=task.catch(()=>undefined)
  return task
 }
}
