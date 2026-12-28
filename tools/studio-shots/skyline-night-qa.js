import * as THREE from 'three'
import {createSkyline} from '../../src/skyline.ts'
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(54,390/720,.08,500)
const r=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
r.setSize(390,720);r.toneMapping=THREE.ACESFilmicToneMapping;r.outputColorSpace=THREE.SRGBColorSpace;document.body.append(r.domElement)
const skyline=createSkyline(scene,'high'),hemi=new THREE.HemisphereLight(0xdce7fa,0x9d8b7e,1.2),sun=new THREE.DirectionalLight(0xfff9ec,2)
sun.position.set(-15,40,20);scene.add(hemi,sun)
const glass=[];scene.traverse(o=>{if(o.isInstancedMesh&&o.material.transparent&&o.material.emissiveMap)glass.push(o)})
const mat=new THREE.Matrix4(),pos=new THREE.Vector3()
glass[0].getMatrixAt(0,mat);pos.setFromMatrixPosition(mat)
cam.position.set(pos.x*.58,2.3,pos.z*.58);cam.lookAt(pos.x,24,pos.z)
globalThis.captureSkyline=night=>{
 scene.background=new THREE.Color(night?0x101b2c:0xb7d6ee);hemi.intensity=night?.28:1.2;sun.intensity=night?.08:2
 skyline.tick(0,night?1:0);r.render(scene,cam)
 return {glass:glass.map(o=>({count:o.count,emission:o.material.emissiveIntensity})),drawCalls:r.info.render.calls,triangles:r.info.render.triangles}
}
globalThis.skylineReady=true
