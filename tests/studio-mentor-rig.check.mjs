import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {NodeIO} from '@gltf-transform/core'
import {ALL_EXTENSIONS} from '@gltf-transform/extensions'
import {MeshoptDecoder} from 'meshoptimizer'
await MeshoptDecoder.ready
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder})
const [old,next]=await Promise.all(['public/models/figures/r2/zahra-mentor-official.glb','public/models/figures/r3/zahra-mentor-studio.glb'].map(p=>io.read(p)))
const a=old.getRoot(),b=next.getRoot(),hash=v=>createHash('sha256').update(v).digest('hex')
assert.equal(a.listSkins()[0].listJoints().length,23)
assert.deepEqual(a.listSkins()[0].listJoints().map(j=>j.getName()),b.listSkins()[0].listJoints().map(j=>j.getName()))
for(const attr of ['POSITION','NORMAL','TEXCOORD_0','JOINTS_0','WEIGHTS_0']){
 const x=a.listMeshes()[0].listPrimitives()[0].getAttribute(attr).getArray()
 const y=b.listMeshes()[0].listPrimitives()[0].getAttribute(attr).getArray()
 assert.deepEqual(Buffer.from(x.buffer,x.byteOffset,x.byteLength),Buffer.from(y.buffer,y.byteOffset,y.byteLength),attr)
}
assert.deepEqual(a.listMeshes()[0].listPrimitives()[0].getIndices().getArray(),b.listMeshes()[0].listPrimitives()[0].getIndices().getArray())
assert.deepEqual(a.listSkins()[0].getInverseBindMatrices().getArray(),b.listSkins()[0].getInverseBindMatrices().getArray())
assert.notEqual(hash(a.listTextures()[0].getImage()),hash(b.listTextures()[0].getImage()))
console.log('PASS Studio mentor: new atlas, original geometry, UVs and 23-joint skin weights.')
