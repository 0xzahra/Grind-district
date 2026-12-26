import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {NodeIO} from '@gltf-transform/core'
import {ALL_EXTENSIONS} from '@gltf-transform/extensions'
import {MeshoptDecoder} from 'meshoptimizer'
await MeshoptDecoder.ready
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder})
const [source,candidate='public/models/figures/r2/zahra-mentor-official.glb']=process.argv.slice(2)
assert.ok(source,'provide the archived original GLB')
const orig=await io.read(source),next=await io.read(candidate)
const roots=[orig,next].map(d=>d.getRoot())
const skins=roots.map(r=>r.listSkins()[0]);assert.equal(skins[1].listJoints().length,23)
assert.deepEqual(skins[0].listJoints().map(b=>b.getName()),skins[1].listJoints().map(b=>b.getName()))
assert.deepEqual([...skins[0].getInverseBindMatrices().getArray()],[...skins[1].getInverseBindMatrices().getArray()])
for(const [a,b] of skins[0].listJoints().map((j,i)=>[j,skins[1].listJoints()[i]])){
 assert.deepEqual(a.getTranslation(),b.getTranslation());assert.deepEqual(a.getRotation(),b.getRotation());assert.deepEqual(a.getScale(),b.getScale())
}
assert.deepEqual(roots[0].listScenes()[0].getExtras(),roots[1].listScenes()[0].getExtras())
const hash=b=>createHash('sha256').update(b).digest('hex')
assert.equal(hash(roots[0].listTextures()[0].getImage()),hash(roots[1].listTextures()[0].getImage()),'original face and brand atlas preserved')
const primitive=roots[1].listMeshes()[0].listPrimitives()[0],count=primitive.getAttribute('POSITION').getCount()
const w=primitive.getAttribute('WEIGHTS_0').getArray(),j=primitive.getAttribute('JOINTS_0').getArray(),ind=primitive.getIndices().getArray()
for(let i=0;i<count;i++){assert.equal(w.slice(i*4,i*4+4).reduce((s,x)=>s+x,0),255);assert.ok(j.slice(i*4,i*4+4).every(x=>x<23))}
assert.ok(ind.every(i=>i<count));assert.ok(ind.length%3===0)
console.log('PASS exact original 23-joint rig, bind matrices, original atlas and normalized weights;',count,'vertices,',ind.length/3,'triangles')
