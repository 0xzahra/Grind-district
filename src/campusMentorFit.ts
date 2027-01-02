// Lesson-only cloth relaxation; never mutates the shared avatar asset.
import * as T from 'three'
export function smoothLessonMentor(root: T.Object3D){
 const m=root.getObjectByName('Person') as T.SkinnedMesh | undefined;if(!m)return
 root.updateMatrixWorld(true)
 let g=m.geometry.clone();m.geometry=g
 const originalNormals=g.getAttribute('normal').clone()
 const old=g.getAttribute('position'),n=old.count, points: T.Vector3[]=[], groups=new Map<string,number[]>(), groupOf: string[]=[]
 for(let i=0;i<n;i++){
  const p=new T.Vector3().fromBufferAttribute(old,i);points.push(p)
  const key=p.toArray().map(x=>Math.round(x*100000)).join(',')
  if(!groups.has(key))groups.set(key,[])
  groups.get(key)!.push(i);groupOf[i]=key
 }
 const neighbors=new Map<string,Set<string>>([...groups.keys()].map(k=>[k,new Set<string>()]))
 const ix=g.index
 for(let i=0;i<(ix?ix.count:n);i+=3){
  let ids=[0,1,2].map(k=>ix?ix.getX(i+k):i+k)
  for(let a of ids)for(let b of ids)if(groupOf[a]!==groupOf[b])neighbors.get(groupOf[a]!)!.add(groupOf[b]!)
 }
 // Weight by the posed height so only the shoulder and shirt region is relaxed.
 const skinIndex=g.getAttribute('skinIndex'),skinWeight=g.getAttribute('skinWeight')
 const weights=Array.from({length:n},(_,i)=>{
  let v=m.getVertexPosition(i,new T.Vector3());m.localToWorld(v)
  let torso=0
  for(let k=0;k<4;k++){
   const bone=m.skeleton.bones[skinIndex.getComponent(i,k)]?.name??''
   if(/Spine|Pelvis|Clavicle/.test(bone))torso+=skinWeight.getComponent(i,k)
  }
  return Math.max(0,Math.min(1,(v.y-1.17)/.06,(1.51-v.y)/.06))*Math.min(1,torso*1.35)
 })
 let vals=new Map<string,T.Vector3>([...groups].map(([k,ids])=>[k,points[ids[0]!]!.clone()]))
 for(let iter=0;iter<4;iter++){
  let next=new Map<string,T.Vector3>()
  for(let [k,ids] of groups){
   const near=neighbors.get(k)!,p=vals.get(k)!.clone(),avg=new T.Vector3()
   for(const q of near)avg.add(vals.get(q)!)
   if(near.size) p.lerp(avg.multiplyScalar(1/near.size),.42*weights[ids[0]!]!)
   next.set(k,p)
  }
  vals=next
 }
 const a=new T.Float32BufferAttribute(n*3,3)
 for(let i=0;i<n;i++){const p=vals.get(groupOf[i]!)!;a.setXYZ(i,p.x,p.y,p.z)}
 g.setAttribute('position',a);g.computeVertexNormals()
 const normal=g.getAttribute('normal')
 for(const ids of groups.values()){
  let v=new T.Vector3();for(let i of ids)v.add(new T.Vector3().fromBufferAttribute(normal,i));v.normalize()
  for(let i of ids){const oldN=new T.Vector3().fromBufferAttribute(originalNormals,i);oldN.lerp(v,weights[i]!).normalize();normal.setXYZ(i,oldN.x,oldN.y,oldN.z)}
 }
 normal.needsUpdate=true;g.computeBoundingBox();g.computeBoundingSphere()
}
