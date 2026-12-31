// Build a Studio-only mentor texture while preserving the original mesh and rig.
// Requires Python with numpy, scipy and Pillow. Never overwrites the original.
import {NodeIO} from '@gltf-transform/core'
import {ALL_EXTENSIONS} from '@gltf-transform/extensions'
import {MeshoptDecoder,MeshoptEncoder} from 'meshoptimizer'
import sharp from 'sharp'
import {createHash} from 'node:crypto'
import {mkdtemp,readFile,rm,mkdir} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
const source='public/models/figures/r2/zahra-mentor-official.glb'
const portrait='public/campus/mentor/studio-mentor-portrait-v1.webp'
const target='public/models/figures/r3/zahra-mentor-studio.glb'
const digest=b=>createHash('sha256').update(b).digest('hex')
if(digest(await readFile(source))!=='1e91860502dd585c715794c25d1056c84d5dc9e94728a68422fdfc0cabb61dd1')throw Error('Unexpected source rig')
await MeshoptDecoder.ready;await MeshoptEncoder.ready
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder})
const doc=await io.read(source),tex=doc.getRoot().listTextures()[0]
if(!tex)throw Error('Missing source atlas')
const tmp=await mkdtemp(join(tmpdir(),'studio-portrait-'))
try {
 const before=join(tmp,'before.png'),after=join(tmp,'after.png')
 await sharp(tex.getImage()).png().toFile(before)
 execFileSync('python3',[fileURLToPath(new URL('./project.py',import.meta.url)),before,resolve(portrait),after])
 tex.setImage(await sharp(after).webp({quality:88,alphaQuality:95}).toBuffer()).setMimeType('image/webp')
 const scene=doc.getRoot().listScenes()[0]
 scene.setExtras({...scene.getExtras(),studioPortrait:1})
 await mkdir('public/models/figures/r3',{recursive:true})
 await io.write(target,doc)
} finally {await rm(tmp,{recursive:true,force:true})}
