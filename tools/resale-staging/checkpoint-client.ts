// Isolated city resume client. A checkpoint is never an economy or ownership source.
export type CityPoint = Readonly<{posX:number;posZ:number;seenIntro:boolean}>
type Checkpoint = {balanceRevision:number;checkpointRevision:number;checkpoint:CityPoint|null}
type Transport = (action:Record<string,unknown>)=>Promise<unknown>
const record=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v)
const revision=(v:unknown):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0
function point(v:unknown):CityPoint {
 if(!record(v)||Object.keys(v).some(k=>!['posX','posZ','seenIntro'].includes(k))||
 typeof v.posX!=='number'||!Number.isFinite(v.posX)||Math.abs(v.posX)>10000||
 typeof v.posZ!=='number'||!Number.isFinite(v.posZ)||Math.abs(v.posZ)>10000||
 typeof v.seenIntro!=='boolean')throw Error('Invalid city checkpoint')
 return {posX:v.posX,posZ:v.posZ,seenIntro:v.seenIntro}
}
function decode(v:unknown):Checkpoint {
 if(!record(v)||!revision(v.balanceRevision)||!revision(v.checkpointRevision)||!record(v.checkpoint))throw Error('Invalid checkpoint response')
 const empty=Object.keys(v.checkpoint).length===0
 if(empty&&v.checkpointRevision!==0)throw Error('Invalid empty checkpoint')
 return {balanceRevision:v.balanceRevision,checkpointRevision:v.checkpointRevision,checkpoint:empty?null:point(v.checkpoint)}
}
export class CityCheckpointClient {
 private generation=0
 private current:Checkpoint|null=null
 private highBalance=-1
 private highCheckpoint=-1
 private queue:Promise<unknown>=Promise.resolve()
 private transport:Transport
 constructor(transport:Transport){this.transport=transport}
 // Replace the transport as well as the generation at every account change.
 reset(transport:Transport){this.generation++;this.transport=transport;this.current=null;this.highBalance=-1;this.highCheckpoint=-1;this.queue=Promise.resolve()}
 private accept(raw:unknown,g:number):Checkpoint|null {
  if(g!==this.generation)return null
  const next=decode(raw)
  if(next.balanceRevision<this.highBalance||next.checkpointRevision<this.highCheckpoint)return null
  this.highBalance=next.balanceRevision;this.highCheckpoint=next.checkpointRevision
  this.current=next
  return next
 }
 async read():Promise<CityPoint|null>{
  const g=this.generation,transport=this.transport
  const next=this.accept(await transport({op:'checkpoint-read'}),g)
  if(!next)throw Error('Checkpoint changed; refresh required')
  return next.checkpoint
 }
 write(input:CityPoint):Promise<void>{
  const p=point(input),g=this.generation,transport=this.transport
  const task=this.queue.then(async()=>{
   if(g!==this.generation||!this.current)throw Error('Read checkpoint first')
   const c=this.current
   try{
    const raw=await transport({op:'checkpoint-write',balanceRevision:c.balanceRevision,checkpointRevision:c.checkpointRevision,checkpoint:p})
    if(!this.accept(raw,g))throw Error('Checkpoint changed; refresh required')
   }catch(e){
    if(g===this.generation){
     // A lost response may already have committed. Refresh, never replay it.
     this.current=null
     try{this.accept(await transport({op:'checkpoint-read'}),g)}catch{/* remain blocked */}
    }
    throw e
   }
  })
  this.queue=task.catch(()=>undefined)
  return task
 }
}
