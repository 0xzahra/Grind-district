type Entry = { name: string; data: Blob }
const encoder = new TextEncoder()
const table = Uint32Array.from({length:256},(_,n)=>{
 for(let bit=0;bit<8;bit++)n=(n&1)?(0xedb88320^(n>>>1)):n>>>1
 return n>>>0
})
const u16=(d:DataView,i:number,n:number)=>d.setUint16(i,n,true)
const u32=(d:DataView,i:number,n:number)=>d.setUint32(i,n,true)
async function crc(data:Blob,signal?:AbortSignal) {
 const reader=data.stream().getReader()
 let n=0xffffffff
 try {
  for(;;){
   signal?.throwIfAborted()
   const chunk=await reader.read(); if(chunk.done)break
   for(const b of chunk.value)n=(n>>>8)^table[(n^b)&255]!
  }
  return (~n)>>>0
 } finally { await reader.cancel().catch(()=>{});reader.releaseLock() }
}
/** STORE-only ZIP. MP4 is already compressed; preserving its bytes avoids extra
 * CPU and doesn't need a dependency, worker or browser media recorder. */
export async function lessonZip(entries:readonly Entry[],signal?:AbortSignal) {
 const body:BlobPart[]=[], directory:BlobPart[]=[]
 const names=new Set<string>()
 if(!entries.length||entries.length>32)throw Error('Invalid lesson archive.')
 let offset=0, dirSize=0
 for(const {name,data} of entries) {
  if(!/^[A-Za-z0-9][A-Za-z0-9 ._-]{0,100}$/.test(name)||name.endsWith('.')||names.has(name)||data.size>0x4000000)throw Error('Invalid archive entry.')
  names.add(name)
  const file=encoder.encode(name)
  const check=await crc(data,signal)
  const local=new Uint8Array(30+file.length), head=new DataView(local.buffer)
  u32(head,0,0x04034b50);u16(head,4,20);u16(head,6,0x800);u16(head,12,0x21)
  u32(head,14,check);u32(head,18,data.size);u32(head,22,data.size)
  u16(head,26,file.length);local.set(file,30)
  const at=new Uint8Array(46+file.length), cd=new DataView(at.buffer)
  u32(cd,0,0x02014b50);u16(cd,4,20);u16(cd,6,20);u16(cd,8,0x800);u16(cd,14,0x21)
  u32(cd,16,check);u32(cd,20,data.size);u32(cd,24,data.size);u16(cd,28,file.length);u32(cd,42,offset)
  at.set(file,46)
  body.push(local,data);directory.push(at);offset+=local.length+data.size;dirSize+=at.length
 }
 signal?.throwIfAborted()
 const end=new Uint8Array(22), e=new DataView(end.buffer)
 u32(e,0,0x06054b50);u16(e,8,entries.length);u16(e,10,entries.length);u32(e,12,dirSize);u32(e,16,offset)
 return new Blob([...body,...directory,end],{type:'application/zip'})
}
