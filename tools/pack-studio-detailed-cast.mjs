import {NodeIO} from '@gltf-transform/core'
import {ALL_EXTENSIONS} from '@gltf-transform/extensions'
import {prune,meshopt} from '@gltf-transform/functions'
import {MeshoptDecoder,MeshoptEncoder} from 'meshoptimizer'
import sharp from 'sharp'
import fs from 'node:fs/promises'
await MeshoptDecoder.ready;await MeshoptEncoder.ready
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder})
const src=process.argv[2],out=process.argv[3],doc=await io.read(src),r=doc.getRoot()
for(const a of r.listAnimations())a.dispose()
const keep=new Set(['Body','Hair','Outfit_original','Skin_original','Shoes'])
for(const n of r.listNodes())if(n.getMesh()&&!keep.has(n.getName()))n.dispose()
const names=['eyeBlinkLeft','eyeBlinkRight','jawOpen','mouthSmileLeft','mouthSmileRight','browInnerUp','eyeSquintLeft','eyeSquintRight']
for(const m of r.listMeshes()){
 for(const p of m.listPrimitives()){
  const targets=p.listTargets()
  if(!targets.length)continue
  const keep=targets.map((t,i)=>({t,i})).filter(({t})=>['Mesh.002','Mesh'].includes(m.getName()) && names.includes(t.getName()))
  for(const t of targets)p.removeTarget(t)
  for(const {t} of keep)p.addTarget(t)
  m.setWeights(keep.map(()=>0))
 }
}
await doc.transform(prune({keepLeaves:false}))
for(const tex of r.listTextures()){
 const bytes=tex.getImage();if(!bytes)continue
 const normal=/normal|rough/i.test(tex.getName())
 const size=/head/i.test(tex.getName())&&!normal?1024:512
 const img=await sharp(bytes).resize(size,size,{fit:'inside',withoutEnlargement:true}).webp({quality:normal?86:82,alphaQuality:90}).toBuffer()
 tex.setImage(img).setMimeType('image/webp')
}
await doc.transform(prune({keepLeaves:false}))
await fs.mkdir(out.slice(0,out.lastIndexOf('/')),{recursive:true})
await doc.transform(meshopt({encoder:MeshoptEncoder,level:'medium'}));await io.write(out,doc)
console.log(out,(await fs.stat(out)).size)
