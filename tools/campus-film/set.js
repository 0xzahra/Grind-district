// Offline film set, not part of the runtime bundle. Record the real Campus NPC, its licensed
// motion-capture clip and rig-mounted logo cap. No second model, photo or generated voice.
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {createShrimp} from '../../src/shrimp.ts'
import {upgradeToHuman} from '../../src/humans.ts'
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'
import {pbrSet} from '../../src/pbrTex.ts'
import {ZAHRA_CAST} from '../../src/livePortraits.ts'
import {createSeating} from '../../src/seating.ts'
if(ZAHRA_CAST.m!=='zahra-mentor-official')throw Error('Render in studio-redesign Preview mode.')
const hd=new URLSearchParams(location.search).get('hd')==='1'
const shot=new URLSearchParams(location.search).get('shot')??'host'
const editorial=shot==='seated'||shot==='walking'
const portrait=new URLSearchParams(location.search).get('portrait')==='1'
const width=hd?1080:768,height=hd?(portrait?1920:1080):editorial?576:344
// Native 1080 square plate; avoid costly 4x default-buffer sampling in software rendering.
const r=new T.WebGLRenderer({antialias:!hd || portrait,preserveDrawingBuffer:true})
r.setSize(width,height);r.setPixelRatio(1);document.body.append(r.domElement)
r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=hd?1.0:1.13
const s=new T.Scene();if(hd){const pmrem=new T.PMREMGenerator(r),room=new RoomEnvironment();s.environment=pmrem.fromScene(room,.04,.1,30,{size:128}).texture;s.environmentIntensity=.45;room.dispose();pmrem.dispose()}s.background=new T.Color(0xecd9b9);s.fog=new T.Fog(0xe4d3af,4.6,17)
const cam=new T.PerspectiveCamera(28,width/height,.02,40),v=new T.Vector3()
const mat=(color,opts={})=>new T.MeshStandardMaterial({color,roughness:.74,...opts})
const limestone=mat(0xe8d7b7),light=mat(0xf7eed6),brass=mat(0xb28b45,{metalness:.38}),emerald=mat(0x104a3d),glass=mat(0x235c51,{metalness:hd?.09:.32,roughness:hd?.16:.26,...(hd?{transparent:true,opacity:.39,depthWrite:false}:{})}),soil=mat(0x53483a),leaf=mat(0x497348),deep=mat(0x194e3b),wood=mat(0x966b42)
function geo(g,m,x,y,z){let o=new T.Mesh(g,m);o.position.set(x,y,z);s.add(o);return o}
function block(x,y,z,w,h,d,m){return geo(new T.BoxGeometry(w,h,d),m,x,y,z)}
function planter(x,z,scale=1){let pot=geo(new T.CylinderGeometry(.32,.25,.52,28),limestone,x,.26,z);pot.scale.setScalar(scale);geo(new T.CylinderGeometry(.32,.32,.025,28),brass,x,.5,z);geo(new T.CylinderGeometry(.30,.28,.04,24),soil,x,.51,z);for(let k=0;k<19;k++){const a=k*2.4,b=.32+((k*13)%7)*.055,h=.7+((k*13)%5)*.12;const f=geo(new T.SphereGeometry(1,10,7),k%2?deep:leaf,x+Math.cos(a)*b*.48,.5+h*.38,z+Math.sin(a)*b*.48);f.scale.set(.085,h*.55,.025);f.quaternion.setFromUnitVectors(v.set(0,1,0),new T.Vector3(Math.cos(a)*b,h,Math.sin(a)*b).normalize())}}
block(0,-.06,-2,21,.11,12,hd?mat(0xe5d8bd,{...pbrSet('concrete_pavers',7,8),roughness:.7}):limestone)
for(let k=-7;k<8;k++)block(k*.78,-.002,-2,.008,.006,12,brass)
for(let k=-9;k<6;k++)block(0,-.001,k*.86,21,.005,.006,brass)
// A stepped limestone arcade and framed emerald upper glazing: the same Campus materials as the city.
for(let x=-6;x<7;x+=1.85){block(x,1.38,-4.8,1.82,2.76,.13,glass);block(x-.92,1.4,-4.69,.16,2.8,.29,light);block(x,.72,-4.69,1.82,.032,.11,brass);block(x,2.26,-4.69,1.82,.032,.11,brass)}
if(hd){
 // True exterior geometry visible through the green-tinted Campus arcade glazing.
 const outsideStone=mat(0xe4d1b3,{roughness:.76}),outsideTrim=mat(0xb1a185),outsidePane=mat(0x36585b,{metalness:.30,roughness:.22})
 for(let building=-2;building<=2;building++){
  const x=building*4.2,h=4.7+(building%2===0?1.4:0)
  block(x,h/2,-10.5,3.98,h,2,outsideStone)
  for(let floor=0;floor<Math.floor(h/1.23);floor++){
   const y=.70+floor*1.23
   for(const dx of [-1.2,0,1.2]){block(x+dx,y,-9.47,.86,.87,.035,outsidePane);block(x+dx,y-.46,-9.40,.97,.08,.14,outsideTrim)}
  }
  block(x,h-.09,-9.3,4.12,.17,.48,outsideTrim)
 }
 const ground=mat(0xe2d2b4,{...pbrSet('concrete_pavers',4,4),roughness:.87})
 block(0,-.07,-7.0,22,.11,6,ground)
 for(const x of [-2.6,2.1,5.4])planter(x,-6.7,.82)
 // Fine raised limestone borders and a warm edge light give the architecture a tactile finish.
 for(const x of [-3.0,-.95,1.10,3.15])block(x,2.45,-3.18,.07,.43,.075,brass)
}
block(0,2.82,-4.7,18,.15,.5,limestone);block(0,2.73,-4.39,18,.032,.075,brass)
for(let k=0;k<5;k++){const x=-4+k*2.05;block(x-1,1.02,-3.20,.14,2.05,.23,light);const a=geo(new T.TorusGeometry(.94,.115,7,36,Math.PI),limestone,x,1.96,-3.2);a.scale.y=.80;geo(new T.TorusGeometry(.94,.019,6,32,Math.PI),brass,x,1.97,-3.06).scale.y=.8}
block(1.42,.32,-2.30,1.35,.12,.48,wood);block(.97,.17,-2.30,.08,.30,.29,brass);block(1.87,.17,-2.30,.08,.30,.29,brass)
planter(1.75,-1.20);planter(-1.83,-1.8)
// Raised green teaching plinth, stone surround and brass plaque.
block(.06,.03,-.06,1.67,.06,1.15,light);block(.06,.054,-.06,1.59,.016,1.07,brass);block(.06,.065,-.06,1.55,.013,1.03,emerald)
// The four body shots are actual 3D sets. Preserve the original arcade for the released films.
const locationSet=new URLSearchParams(location.search).get('set')??'released'
if(locationSet!=='released'){
 const palette=locationSet==='trading'?[0x112d2f,0x253e43,0xc58f51]
  :locationSet==='safety'?[0x43544d,0xe7ddc5,0x937544]
  :locationSet==='workshop'?[0x8c6247,0xe8d8ba,0x2f6653]:[0x76846b,0xe8d8ba,0x376052]
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap
 const wall=mat(palette[1]),accent=mat(palette[0]),detail=mat(palette[2])
 const timber=document.createElement('canvas');timber.width=512;timber.height=256
 const tg=timber.getContext('2d');tg.fillStyle='#b48c66';tg.fillRect(0,0,512,256)
 for(let row=0;row<256;row++){
  const shade=24+Math.round(16*Math.sin(row*.261)+7*Math.cos(row*.918))
  tg.fillStyle='rgba(54,28,13,'+(shade/1350)+')';tg.fillRect(0,row,512,1)
 }
 const woodGrain=new T.CanvasTexture(timber);woodGrain.colorSpace=T.SRGBColorSpace
 const tableWood=mat(0xdfb18e,{map:woodGrain,roughness:.63})
 if(locationSet!=='arcade'){
  const floor=woodGrain.clone();floor.needsUpdate=true;floor.wrapS=floor.wrapT=T.RepeatWrapping;floor.repeat.set(4,8)
  block(0,.005,-1.75,11,.012,8,mat(0x87634b,{map:floor}))
 }

 if(locationSet!=='arcade'){
  block(0,1.7,-2.98,9,3.45,.10,wall)
  for(const x of [-2.24,-1.26,-.28,.70,1.68,2.66]){
   block(x,1.58,-2.89,.038,3.02,.075,detail)
   block(x,.75,-2.9,.91,1.44,.07,accent)
  }
  block(0,3.04,-2.85,9,.14,.42,accent)
 }
 const black=mat(0x132324,{roughness:.35})
 const linen=mat(0xc7aa77)
 // Foot shadows and reflected light keep the actor from reading like a cutout.
 const c=document.createElement('canvas');c.width=c.height=64
 const ctx=c.getContext('2d'),gradient=ctx.createRadialGradient(32,32,0,32,32,31)
 gradient.addColorStop(0,'rgba(26,28,21,.52)');gradient.addColorStop(1,'rgba(26,28,21,0)')
 ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64)
 const shadow=geo(new T.PlaneGeometry(1.6,.9),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}),-.28,.082,.03);shadow.rotation.x=-Math.PI/2
 function shelf(x,y,z,w){block(x,y,z,w,.075,.36,tableWood);block(x,y-.085,z-.055,w,.04,.24,detail)}
 function books(x,y,z){for(let n=0;n<8;n++)block(x+n*.043,y+.10+(n%3)*.01,z,.031,.20+(n%3)*.02,.16,n%3===0?linen:n%3===1?accent:emerald)}
 if(locationSet==='trading'){
  for(const x of [.75,2.26]){
   block(x,.83,-1.95,1.39,.095,.64,tableWood);block(x-.56,.42,-2.03,.09,.82,.06,black);block(x+.56,.42,-2.03,.09,.82,.06,black)
   block(x,1.39,-2.03,1.27,.71,.06,black);block(x,1.39,-1.994,1.20,.64,.016,accent)
   block(x,1.05,-1.98,.07,.35,.07,black)
   for(let k=0;k<13;k++){
    const dy=[0,.13,.09,.19,.06,.18,.27,.38,.29,.36,.43,.33,.37][k]
    const h=.035+(k%4)*.026;const tint=mat(k%3===0?0xe1a07e:0x89bd9b,{emissive:k%3===0?0x64462f:0x28583b,emissiveIntensity:.55})
    block(x-.49+k*.083,1.15+dy,-1.981,.012,h+.065,.01,tint)
    block(x-.49+k*.083,1.15+dy,-1.975,.041,h,.01,tint)
   }
  }
 }else if(locationSet==='safety'){
  shelf(1.13,.86,-1.9,1.35);shelf(1.13,1.52,-1.9,1.35)
  books(.51,1.55,-1.87)
  for(const x of [.84,1.30]){
   block(x,1.08,-1.85,.38,.37,.30,accent)
   block(x,1.08,-1.687,.33,.31,.030,black)
   const dial=geo(new T.CylinderGeometry(.055,.055,.018,18),detail,x,1.11,-1.66);dial.rotation.x=Math.PI/2
  }
 }else if(locationSet==='workshop'){
  shelf(1.18,1.24,-1.93,1.74);books(.43,1.30,-1.90)
  block(1.18,.78,-1.8,1.65,.09,.77,tableWood)
  block(.45,.4,-1.8,.075,.76,.075,accent);block(1.9,.4,-1.8,.075,.76,.075,accent)
  const shade=geo(new T.CylinderGeometry(.09,.19,.16,24),detail,1.80,1.26,-1.65)
  block(1.80,1.03,-1.65,.035,.39,.035,black)
  const lamp=new T.PointLight(0xffd29c,8,3,2);lamp.position.set(1.8,1.19,-1.64);s.add(lamp)
  block(1.43,.852,-1.64,.32,.04,.25,linen);block(1.42,.88,-1.64,.26,.02,.18,light)
 }else {
  shelf(1.32,.80,-1.8,1.75); books(.72,.82,-1.8)
  planter(1.72,-2.15,1.23)
 }
}
const hemi=new T.HemisphereLight(0xfff4df,0xc2b89e,hd?1.75:2.2);s.add(hemi)
const key=new T.DirectionalLight(0xffdeb2,hd?2.1:3.1);key.position.set(-3,4,4);s.add(key)
if(locationSet!=='released'){
 key.castShadow=true
 key.shadow.mapSize.set(hd?2048:1024,hd?2048:1024);Object.assign(key.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:.3,far:14})
 key.shadow.normalBias=.028;if(hd){key.shadow.radius=3.5;r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=true}
 s.traverse(o=>{if(o.isMesh&&o.material.isMeshStandardMaterial){o.castShadow=true;o.receiveShadow=true}})
}
const rim=new T.DirectionalLight(0xffdd92,hd?1.35:2.1);rim.position.set(2,2,-3);s.add(rim)
const fill=new T.DirectionalLight(0xcfece3,.72);fill.position.set(2,1.5,2);s.add(fill)
// Static studio architecture is welded by existing material, not flattened into an image.
// The live avatar remains rigged and every moving shadow is still evaluated at native resolution.
if(hd){
 s.updateMatrixWorld(true)
 const batches=new Map()
 for(const o of [...s.children]){
   if(!o.isMesh||Array.isArray(o.material)||o.material.transparent)continue
   let a=batches.get(o.material)
   if(!a){a=[];batches.set(o.material,a)}
   const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
   g.applyMatrix4(o.matrixWorld);a.push([o,g])
 }
 for(const [material,a] of batches){
   if(a.length<2){a[0]?.[1].dispose();continue}
   const merged=mergeGeometries(a.map(x=>x[1]))
   if(!merged){a.forEach(x=>x[1].dispose());continue}
   const m=new T.Mesh(merged,material)
   m.castShadow=a[0][0].castShadow;m.receiveShadow=a[0][0].receiveShadow;s.add(m)
   for(const [o,g] of a){o.removeFromParent();o.geometry.dispose();g.dispose()}
 }
}
if(shot==='seated'){
 // An actual chair beneath the posed mentor, facing the camera.
 block(-.42,.46,-.12,.64,.10,.60,emerald)
 block(-.42,.79,-.43,.63,.62,.095,emerald)
 for(const x of [-.66,-.18])for(const z of [-.34,.1])block(x,.23,z,.055,.46,.055,brass)
}
const avatar=createShrimp();avatar.object.position.set(shot==='seated'?-.42:-.28,.075,0);avatar.object.rotation.y=Math.PI+.14;s.add(avatar.object)
Math.random=(()=>{let seed=843;return()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)})()
await new Promise((resolve,reject)=>{let timer=setTimeout(()=>reject(Error('Official NPC did not load')),25000);upgradeToHuman(avatar,ZAHRA_CAST.m,{height:ZAHRA_CAST.h,extras:ZAHRA_CAST.extras,appearanceReady:()=>{clearTimeout(timer);resolve()}})})
if(locationSet!=='released')avatar.object.traverse(o=>{if(o.isMesh)o.castShadow=true})
avatar.object.userData.chat=!editorial
const seating=shot==='seated'?createSeating():null
if(seating)seating.sit({x:-.42,z:0,yaw:0,y:.45},avatar.object)
for(let k=0;k<(editorial?30:8);k++){avatar.step(1/24,false,0);seating?.apply(avatar.object,1/24)}
globalThis.filmAdvance=(t,mouth)=>{if(hd||editorial){avatar.object.userData.speechExpected=true;avatar.object.userData.speechActive=!editorial&&mouth>.045;avatar.object.userData.speechMouth=()=>mouth||0;}
 if(shot==='walking'){const phase=Math.min(1,t/4.5),dx=.62,dz=.18;avatar.object.position.set(-1.43+phase*4.5*dx,.075,.02+phase*4.5*dz);avatar.object.rotation.y=Math.atan2(dx,dz)+Math.PI;avatar.step(1/24,true,Math.hypot(dx,dz))}else {avatar.step(1/24,false,0);seating?.apply(avatar.object,1/24)}
}
globalThis.filmFrame=(t,mouth)=>{filmAdvance(t,mouth);cam.position.set(.48+.14*Math.sin(t*.28),1.41+.025*Math.sin(t*.32),(hd?1.98:2.04)+.10*Math.cos(t*.27));cam.lookAt(hd?-.23:(locationSet==='released'?-.12:.0),hd?1.24:1.28,-.04);
 if(shot==='seated'){cam.position.set(.90+.12*Math.sin(t*.5),1.20,3.06+.06*Math.cos(t*.42));cam.lookAt(-.38,1.01,-.03)}
 if(shot==='walking'){const x=avatar.object.position.x,z=avatar.object.position.z;cam.position.set(x+.88,1.43,z+3.90);cam.lookAt(x,.91,z)}
 if(hd&&Math.round(t*24)%3===0)r.shadowMap.needsUpdate=true;r.render(s,cam);return r.domElement.toDataURL('image/jpeg',hd?.96:.91).split(',')[1]}
globalThis.filmReady=true
