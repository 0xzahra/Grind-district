import assert from 'node:assert/strict'
import {stat} from 'node:fs/promises'
import {NodeIO} from '@gltf-transform/core'
import {ALL_EXTENSIONS} from '@gltf-transform/extensions'
import {MeshoptDecoder} from 'meshoptimizer'
import {detailedCastFile} from '../src/studioHumanRig.ts'
await MeshoptDecoder.ready
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder})
for(const id of ['man1','man2','man3','man4','woman1','woman2','woman3','woman4'] as const){
 assert.equal(detailedCastFile(id),id)
 const path='public/models/figures/r4/'+id+'.glb'
 assert.ok((await stat(path)).size<5_000_000,id+' exceeds the mobile asset budget')
 const doc=await io.read(path),r=doc.getRoot()
 assert.ok(r.listSkins().length>=1,id)
 const names=r.listNodes().filter(n=>n.getMesh()).map(n=>n.getName())
 for(const part of ['Body','Outfit_original','Skin_original','Shoes'])assert.ok(names.includes(part),id+': '+part)
 assert.ok(r.listMaterials().some(m=>m.getNormalTexture()),id+' needs normal maps')
 const face=r.listMeshes().find(m=>m.getName()==='Mesh.002')
 assert.ok(face?.listPrimitives()[0]?.listTargets().length,id+' needs face shapes')
 assert.ok(r.listSkins()[0]!.listJoints().some(n=>n.getName()==='mixamorig:Head'))
}
assert.equal(detailedCastFile('zahra-mentor-official'),'woman2')
console.log('PASS Studio detailed cast: 8 skinned figures, PBR maps, facial shapes and mobile size budgets')
