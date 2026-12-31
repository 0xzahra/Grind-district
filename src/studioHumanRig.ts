// Studio cast uses full skinned, normal-mapped Rocketbox figures. The compact
// original figures remain the fallback for custom wardrobe and low-memory modes.
import * as THREE from 'three'
import type { HumanModel, Look } from './humans.ts'

const files:Partial<Record<HumanModel,string>>={
  man1:'man1',man2:'man2',man3:'man3',man4:'man4',
  woman1:'woman1',woman2:'woman2',woman3:'woman3',woman4:'woman4',
  'zahra-mentor-official':'woman2',
}
export function detailedCastFile(model:HumanModel):string|undefined { return files[model] }
const bones:Record<string,string>={
 Hips:'Bip01_Pelvis',Spine:'Bip01_Spine',Spine1:'Bip01_Spine1',Spine2:'Bip01_Spine2',
 Neck:'Bip01_Neck',Head:'Bip01_Head',
}
for(const [side,short] of [['Left','L'],['Right','R']]) {
 for(const [part,to] of Object.entries({Shoulder:'Clavicle',Arm:'UpperArm',ForeArm:'Forearm',Hand:'Hand',
  UpLeg:'Thigh',Leg:'Calf',Foot:'Foot',ToeBase:'Toe0'}))bones[side+part]='Bip01_'+short+'_'+to
}

/** A three-dimensional cloth shell with an open face, attached to the actual
 * head and neck bones. It remains on the figure during turns and walking. */
function addCoveredHead(scene:THREE.Group,headMesh:THREE.SkinnedMesh,official:boolean) {
 const head=scene.getObjectByName('Bip01_Head'),neck=scene.getObjectByName('Bip01_Neck')
 if(!head||!neck)return
 scene.updateMatrixWorld(true)
 const b=new THREE.Box3().setFromObject(headMesh,true),c=b.getCenter(new THREE.Vector3()),s=b.getSize(new THREE.Vector3())
 if(!Number.isFinite(s.y)||s.y<.08||s.y>.5)return
 const cloth=new THREE.MeshStandardMaterial({color:official?0x124d39:0x234c3e,roughness:.88,side:THREE.DoubleSide})
 const seam=new THREE.MeshStandardMaterial({color:official?0x28634d:0x38604e,roughness:.9})
 const rx=s.x*.55,ry=s.y*.55,rz=s.z*.57
 const points:number[]=[],uv:number[]=[],indices:number[]=[],edgeL:THREE.Vector3[]=[],edgeR:THREE.Vector3[]=[]
 const rows=28,cols=44
 for(let j=0;j<=rows;j++){
  const v=j/rows,lat=-Math.PI/2+v*Math.PI,y=Math.sin(lat),r=Math.cos(lat)
  // Open around the face; close under the chin and over the crown.
  const opening=.93*Math.sin(Math.PI*THREE.MathUtils.clamp((y+.85)/1.63,0,1))
  const width=Math.pow(Math.max(0,opening),.48)*1.22
  for(let i=0;i<=cols;i++){
   const u=i/cols,theta=width+u*(Math.PI*2-2*width)
   const fold=1+.018*Math.sin(theta*9+y*3)*(1-Math.abs(y))
   const p=new THREE.Vector3(c.x+Math.sin(theta)*rx*r*fold,c.y+y*ry,c.z+Math.cos(theta)*rz*r*fold-.008)
   points.push(p.x,p.y,p.z);uv.push(u,v)
   if(j>4&&j<25){if(i===0)edgeL.push(p.clone());if(i===cols)edgeR.push(p.clone())}
   if(j<rows&&i<cols){const a=j*(cols+1)+i;indices.push(a,a+1,a+cols+1,a+1,a+cols+2,a+cols+1)}
  }
 }
 const geo=new THREE.BufferGeometry()
 geo.setIndex(indices);geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3))
 geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.computeVertexNormals()
 const shell=new THREE.Mesh(geo,cloth);shell.name='Fitted fabric head covering';shell.userData.studioAccessory=true;scene.add(shell)
 scene.updateMatrixWorld(true);head.attach(shell)
 for(const edge of [edgeL,edgeR]){
  const m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(edge),24,.0022,5,false),seam)
  m.userData.studioAccessory=true;scene.add(m);scene.updateMatrixWorld(true);head.attach(m)
 }
 const neckPos=neck.getWorldPosition(new THREE.Vector3())
 // A narrow folded wrap follows the neck. The free end falls diagonally
 // across the jacket, rather than covering the shoulders like a rigid collar.
 const wrapPos:number[]=[],wrapUv:number[]=[],wrapIndex:number[]=[]
 for(let j=0;j<=12;j++)for(let i=0;i<=48;i++){
  const v=j/12,a=i/48*Math.PI*2,ridge=.004*Math.sin(v*Math.PI*6+a*1.4)
  const w=rx*(.66+.24*v)+ridge,d=rz*(.65+.29*v)+ridge
  wrapPos.push(neckPos.x+Math.sin(a)*w,neckPos.y+.045-v*.11+.009*Math.sin(a),neckPos.z+Math.cos(a)*d)
  wrapUv.push(i/48,v)
  if(j<12&&i<48){const k=j*49+i;wrapIndex.push(k,k+1,k+49,k+1,k+50,k+49)}
 }
 const makeCloth=(pos:number[],uv:number[],index:number[])=>{
  const g=new THREE.BufferGeometry();g.setIndex(index)
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals()
  const m=new THREE.Mesh(g,cloth);m.userData.studioAccessory=true
  scene.add(m);scene.updateMatrixWorld(true);neck.attach(m)
 }
 makeCloth(wrapPos,wrapUv,wrapIndex)
 const outfit=scene.getObjectByName('Person') as THREE.SkinnedMesh|undefined
 const ray=new THREE.Raycaster(),origin=new THREE.Vector3(),back=new THREE.Vector3(0,0,-1)
 if(outfit){outfit.skeleton.update();outfit.computeBoundingSphere()}
 const tail:number[]=[],tailUv:number[]=[],tailIndex:number[]=[]
 for(let j=0;j<=18;j++)for(let i=0;i<=16;i++){
  const v=j/18,u=i/16,x=neckPos.x+v*.065+(u-.5)*(.20-.12*v)
  const y=neckPos.y-.035-v*.18
  let z=neckPos.z+rz*.87+v*.04
  if(outfit){
   origin.set(x,y,neckPos.z+.8);ray.set(origin,back)
   const hit=ray.intersectObject(outfit,false)[0]
   if(hit)z=Math.max(z,hit.point.z+.014)
  }
  z+=.0035*Math.sin(u*Math.PI*6+v*2)*Math.sin(Math.PI*u)
  tail.push(x,y,z);tailUv.push(u,v)
  if(j<18&&i<16){const k=j*17+i;tailIndex.push(k,k+1,k+17,k+1,k+18,k+17)}
 }
 makeCloth(tail,tailUv,tailIndex)
}

/** Normalize the source skeleton names to the game's shared motion library.
 * Meshes retain their PBR maps, skin weights and facial morph targets. */
export function prepareDetailedCast(scene:THREE.Group,model:HumanModel):THREE.SkinnedMesh {
 const nodes:THREE.Object3D[]=[];scene.traverse(o=>nodes.push(o))
 for(const n of nodes){
  const clean=n.name.replace(/:/g,'')
  if(clean.startsWith('mixamorig')){
   const next=bones[clean.slice('mixamorig'.length)]
   if(next)n.name=next
  }
 }
 // Rocketbox's original pelvis has the same world rest pose as the
 // game's two-node Biped root. Split it without changing the bind pose.
 const hips=scene.getObjectByName('Bip01_Pelvis')
 if(hips&&hips.parent){
  const parent=hips.parent,root=new THREE.Bone()
  root.name='Bip01';root.position.copy(hips.position)
  root.quaternion.set(-.5,-.5,-.5,.5)
  const q=hips.quaternion.clone()
  parent.add(root);root.add(hips)
  hips.position.set(0,0,0)
  hips.quaternion.copy(root.quaternion).invert().multiply(q)
 }
 let primary:THREE.SkinnedMesh|undefined,head:THREE.SkinnedMesh|undefined
 const covered=model==='woman2'||model==='zahra-mentor-official'
 for(const n of nodes){
  if(!(n as THREE.SkinnedMesh).isSkinnedMesh)continue
  const m=n as THREE.SkinnedMesh
  const part=m.name
  m.userData.studioPart=part
  m.frustumCulled=false;m.castShadow=true
  const mat=m.material as THREE.MeshStandardMaterial
  if(mat.map){mat.map.colorSpace=THREE.SRGBColorSpace;mat.map.anisotropy=4}
  if(part==='Hair'){
   mat.alphaTest=.42;mat.side=THREE.DoubleSide;mat.roughness=.82
   if(covered)m.visible=false
  }
  if(part==='Body')head=m
  if(part==='Outfit_original'){
   primary=m;m.name='Person'
   scene.updateMatrixWorld(true);m.skeleton.update()
   const count=m.geometry.getAttribute('position').count,heights=new Float32Array(count),v=new THREE.Vector3()
   for(let i=0;i<count;i++){m.getVertexPosition(i,v).applyMatrix4(m.matrixWorld);heights[i]=THREE.MathUtils.clamp(v.y/1.74,0,1)}
   m.geometry.setAttribute('gdRestHeight',new THREE.BufferAttribute(heights,1))
  }
 }
 if(!primary||!head)throw Error('Detailed cast is missing body or outfit')
 scene.userData.studioDetailed=true;scene.userData.officialMentor=model==='zahra-mentor-official'
 if(covered)addCoveredHead(scene,head,model==='zahra-mentor-official')
 return primary
}

function owner(mesh:THREE.SkinnedMesh):THREE.Object3D|null{
 let p:THREE.Object3D|null=mesh
 while(p&&!p.userData.studioDetailed)p=p.parent
 return p
}

type Dye={top:THREE.Color;bottom:THREE.Color;skin:THREE.Color;hair:THREE.Color;shoe:THREE.Color;
 uses:THREE.Vector4;shoeUse:number}
const dyes=new WeakMap<THREE.MeshStandardMaterial,Dye>()
function dyeMaterial(mat:THREE.MeshStandardMaterial,part:string,look:Look|undefined,official:boolean){
 let d=dyes.get(mat)
 if(!d){
  d={top:new THREE.Color(),bottom:new THREE.Color(),skin:new THREE.Color(),hair:new THREE.Color(),shoe:new THREE.Color(),
   uses:new THREE.Vector4(),shoeUse:0}
  dyes.set(mat,d)
  const u=d
  mat.onBeforeCompile=shader=>{
   shader.uniforms.gdTop={value:u.top};shader.uniforms.gdBottom={value:u.bottom}
   shader.uniforms.gdSkin={value:u.skin};shader.uniforms.gdHair={value:u.hair};shader.uniforms.gdShoe={value:u.shoe}
   shader.uniforms.gdUses={value:u.uses}
   shader.uniforms.gdShoeUse={get value(){return u.shoeUse}}
   shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\n attribute float gdRestHeight; varying float vGdHeight;')
    .replace('#include <begin_vertex>','#include <begin_vertex>\n vGdHeight=gdRestHeight;')
   shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
    varying float vGdHeight; uniform vec3 gdTop; uniform vec3 gdBottom; uniform vec3 gdSkin;
    uniform vec3 gdHair; uniform vec3 gdShoe; uniform vec4 gdUses; uniform float gdShoeUse;`)
    .replace('#include <color_fragment>',`#include <color_fragment>
     float gdLum=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
     float gdShade=.56+.62*sqrt(max(0.,gdLum));
     ${part==='Outfit_original'?`float gdUpper=smoothstep(.49,.56,vGdHeight);
      vec3 gdCloth=mix(gdBottom,gdTop,gdUpper);
      float gdUse=mix(gdUses.y,gdUses.x,gdUpper);
      diffuseColor.rgb=mix(diffuseColor.rgb,gdCloth*gdShade,gdUse);`:
      part==='Body'||part==='Skin_original'?`float gdSat=max(max(diffuseColor.r,diffuseColor.g),diffuseColor.b)-min(min(diffuseColor.r,diffuseColor.g),diffuseColor.b);
      float gdSkinMask=smoothstep(.015,.075,gdSat)*(1.-smoothstep(.72,.96,gdLum));
      diffuseColor.rgb=mix(diffuseColor.rgb,gdSkin*(.72+.50*sqrt(max(0.,gdLum))),gdUses.z*gdSkinMask);`:
      part==='Hair'?'diffuseColor.rgb=mix(diffuseColor.rgb,gdHair*gdShade,gdUses.w);':
      'diffuseColor.rgb=mix(diffuseColor.rgb,gdShoe*gdShade,gdShoeUse);'}`)
  }
  mat.customProgramCacheKey=()=> 'gd-detailed-dye-v1-'+part
  mat.needsUpdate=true
 }
 const set=(c:THREE.Color,v:number|undefined)=>{if(v!==undefined)c.setHex(v);return v===undefined?0:1}
 d.uses.set(set(d.top,official?0xf5efe0:look?.top),set(d.bottom,look?.bottom),
  set(d.skin,look?.skin),set(d.hair,look?.hair))
 d.shoeUse=set(d.shoe,look?.shoes)
 // The mentor's ivory jacket is a top, not white trousers.

}

/** Clone only materials, not geometry or textures. Per-person colors never
 * mutate the shared source asset or another player's appearance. */
export function paintDetailedCast(mesh:THREE.SkinnedMesh,look?:Look) {
 const root=owner(mesh);if(!root)return
 root.traverse(n=>{
  const m=n as THREE.Mesh
  if(!m.isMesh||!m.userData.studioPart)return
  const part=String(m.userData.studioPart)
  if(!m.userData.studioMaterial){
   m.material=(m.material as THREE.MeshStandardMaterial).clone()
   m.userData.studioMaterial=true
  }
  const mat=m.material as THREE.MeshStandardMaterial
  dyeMaterial(mat,part,look,!!root.userData.officialMentor)
 })
}

/** Facial targets are part of the skinned mesh, so blinks and speech survive
 * every camera angle. No portrait or screen-space face is involved. */
export function detailedFaceAnimator(root:THREE.Object3D) {
 const meshes:THREE.Mesh[]=[]
 root.traverse(n=>{if((n as THREE.Mesh).morphTargetDictionary)meshes.push(n as THREE.Mesh)})
 return (clock:number,speech:number)=>{ for(const m of meshes){
  const dict=m.morphTargetDictionary,weights=m.morphTargetInfluences
  if(!dict||!weights)return
  const blinkPhase=(clock+(root.id%19)*.19)%4.7
  const blink=blinkPhase<.18?Math.sin(Math.PI*blinkPhase/.18):0
  for(const key of ['eyeBlinkLeft','eyeBlinkRight'])if(dict[key]!==undefined)weights[dict[key]!]=blink
  if(dict.jawOpen!==undefined)weights[dict.jawOpen]=Math.max(0,Math.min(.65,speech*.65))
 } }
}

const compactNormals=new WeakMap<THREE.Texture,THREE.DataTexture>()
/** Give the original specialty garments a subtle surface normal too. This
 * preserves their exact mesh, masks, ownership and outfit geometry. */
export function compactCastNormal(map:THREE.Texture):THREE.DataTexture|undefined {
 const cached=compactNormals.get(map);if(cached)return cached
 if(typeof document==='undefined'||!map.image)return
 try{
  const c=document.createElement('canvas');c.width=512;c.height=320
  const g=c.getContext('2d',{willReadFrequently:true});if(!g)return
  g.drawImage(map.image as CanvasImageSource,0,0,c.width,c.height)
  const src=g.getImageData(0,0,c.width,c.height).data,n=c.width*c.height
  const lum=new Float32Array(n),out=new Uint8Array(n*4)
  for(let i=0;i<n;i++)lum[i]=(.2126*src[i*4]!+.7152*src[i*4+1]!+.0722*src[i*4+2]!)/255
  const at=(x:number,y:number)=>lum[Math.max(0,Math.min(c.height-1,y))*c.width+Math.max(0,Math.min(c.width-1,x))]!
  for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
   const dx=THREE.MathUtils.clamp((at(x-1,y)-at(x+1,y))*.7,-.3,.3)
   const dy=THREE.MathUtils.clamp((at(x,y-1)-at(x,y+1))*.7,-.3,.3)
   const len=Math.hypot(dx,dy,1),i=(y*c.width+x)*4
   out[i]=Math.round((dx/len*.5+.5)*255);out[i+1]=Math.round((dy/len*.5+.5)*255)
   out[i+2]=Math.round((1/len*.5+.5)*255);out[i+3]=255
  }
  const tex=new THREE.DataTexture(out,c.width,c.height,THREE.RGBAFormat)
  tex.flipY=map.flipY;tex.needsUpdate=true;tex.magFilter=THREE.LinearFilter;tex.minFilter=THREE.LinearMipMapLinearFilter
  tex.generateMipmaps=true;compactNormals.set(map,tex);return tex
 }catch{return}
}
