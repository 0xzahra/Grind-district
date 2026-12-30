// Offline scene capture. The exact runtime constructors produce these assets.
import * as T from 'three'
import {createPhysicalSky} from '../../src/sky.ts'
import {loadSave} from '../../src/state.ts'
const mode=new URLSearchParams(location.search).get('mode')||'world'
loadSave('high')
const r=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true})
r.setPixelRatio(1);r.setSize(960,540);r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.04;r.outputColorSpace=T.SRGBColorSpace
document.body.append(r.domElement)
const s=new T.Scene(),cam=new T.PerspectiveCamera(53,16/9,.035,360)
let world,sky,metro,rooms,homes,service,crowd,beachFilm
const populated=new URLSearchParams(location.search).get('populated')==='yes'
let choose=()=>{}
if(mode==='fleet'||mode==='fleetFine'){
 const {createFleet}=await import('../../src/cars.ts')
 const {RoomEnvironment}=await import('three/examples/jsm/environments/RoomEnvironment.js')
 const {pbrSet}=await import('../../src/pbrTex.ts')
 const pmrem=new T.PMREMGenerator(r),room=new RoomEnvironment();s.environment=pmrem.fromScene(room,.04,.1,30,{size:256}).texture;room.dispose();pmrem.dispose()
 const fine=mode==='fleetFine'?new Map([[0,'tourer'],[1,'executive'],[2,'evcoupe']]):undefined
 const fleet=createFleet(s,['sports','sedan','suv'],{shadows:false,colours:[0x163b32,0xc9ac78,0x34363b],fine})
 fleet.set(0,0,0,-.28,0);fleet.set(1,-4.1,-1.2,-.28,0);fleet.set(2,4.1,-1.2,-.28,0);fleet.commit()
 const floor=new T.Mesh(new T.PlaneGeometry(64,64),new T.MeshStandardMaterial({color:0xdbc9a8,...pbrSet('concrete_pavers',9,8),roughness:.9}));floor.rotation.x=-Math.PI/2;s.add(floor)
 const backdrop=new T.Mesh(new T.BoxGeometry(33,5,.22),new T.MeshStandardMaterial({color:0xe2d4bd,roughness:.75}));backdrop.position.set(0,2.5,-9);s.add(backdrop)
 for(let x=-12;x<=12;x+=3){const panel=new T.Mesh(new T.BoxGeometry(2.5,3.4,.12),new T.MeshStandardMaterial({color:0x244a3e,metalness:.22,roughness:.3}));panel.position.set(x,2.2,-8.86);s.add(panel)}
 s.background=new T.Color(0xb7d6ee);const sun=new T.DirectionalLight(0xffedd1,2.6);sun.position.set(-3,8,5);s.add(sun,new T.HemisphereLight(0xe5f0fd,0xac956f,1.65))
}else if(mode==='coast'){
 const {createBeach}=await import('../../src/beach.ts');beachFilm=createBeach(s,'high');sky=createPhysicalSky(s,true);const sun=new T.DirectionalLight(0xffefd5,2.1);sun.position.set(-30,60,20);s.add(sun,new T.HemisphereLight(0xcfe8ff,0xa49d77,1.3));s.fog=new T.FogExp2(0xaccde8,.00035)
}else if(mode==='cafe'){
 const {mcgrindWindow,mcgrindDining,mcgrindPatio}=await import('../../src/grindCafe.ts');const win=mcgrindWindow(-28,-50.7,7,true);service=win.people;const dining=mcgrindDining(true),patio=mcgrindPatio(-28,-45.75,true);s.add(win.group,dining.group,patio.group);const ground=new T.Mesh(new T.PlaneGeometry(52,52),new T.MeshStandardMaterial({color:0xdcceb3,roughness:.95}));ground.rotation.x=-Math.PI/2;ground.position.set(-24,0,-48);s.add(ground);sky=createPhysicalSky(s,true);const sun=new T.DirectionalLight(0xffefd5,2.1);sun.position.set(-30,60,20);s.add(sun,new T.HemisphereLight(0xddeeff,0xb9a98e,1.3));await new Promise((resolve,reject)=>{const start=performance.now();const timer=setInterval(()=>{const employee=service.getObjectByName('McGrind serving employee');if(employee?.userData.serveReach){clearInterval(timer);resolve()}else if(performance.now()-start>60000){clearInterval(timer);reject(Error('Employee rig missing'))}},100)});
}else if(mode==='galleries'){
 const {buildCityGallery}=await import('../../src/cityGallery.ts');const {buildMemeGallery}=await import('../../src/memeGalleryWorld.ts')
 const obstacles=[];buildCityGallery(s,{obstacles});buildMemeGallery(s,obstacles,true)
 if(populated){const {createCrowd}=await import('../../src/npcs.ts');crowd=createCrowd(s)}
 sky=createPhysicalSky(s,true);sky.setPhase(.56);s.fog=new T.FogExp2(0xaccde8,.00035)
 const sun=new T.DirectionalLight(0xffefda,1.75);sun.position.set(-25,55,15);s.add(sun,new T.HemisphereLight(0xe6f1ff,0xb7a38b,1.1))
}else if(mode==='metroCabin'){
 const {createMetro}=await import('../../src/metro.ts');const {createBeach}=await import('../../src/beach.ts')
 metro=createMetro(s,{onArrive:()=>{}});createBeach(s,'high');sky=createPhysicalSky(s,true)
 const sun=new T.DirectionalLight(0xffefd5,1.9);sun.position.set(-30,60,20);s.add(sun,new T.HemisphereLight(0xcfe8ff,0xa49d77,1.2));s.fog=new T.FogExp2(0xaccde8,.00035)
 metro.board('beach');if(!metro.inside)document.querySelector('#ride-hud .rh-view').click()
 await new Promise((resolve,reject)=>{const start=performance.now(),t=setInterval(()=>{const riders=[];s.traverse(o=>{if(o.name==='metro-passenger')riders.push(o)});if(riders.length===4&&riders.every(o=>o.getObjectByName('Bip01_L_Hand')&&o.getObjectByName('Bip01_R_Hand'))){clearInterval(t);resolve()}else if(performance.now()-start>90000){clearInterval(t);reject(Error('Metro passenger rigs not ready'))}},125)})
 globalThis.metroLapCheck=()=>{
  s.updateMatrixWorld(true);const out=[];s.traverse(o=>{if(o.name!=='metro-passenger')return;for(const side of ['L','R']){const hand=o.getObjectByName('Bip01_'+side+'_Hand').getWorldPosition(new T.Vector3()),thigh=o.getObjectByName('Bip01_'+side+'_Thigh').getWorldPosition(new T.Vector3()),knee=o.getObjectByName('Bip01_'+side+'_Calf').getWorldPosition(new T.Vector3()),target=thigh.clone().lerp(knee,.67).add(new T.Vector3(0,.067,0));out.push({distance:hand.distanceTo(target),above:hand.y-thigh.y})}})
  return out
 }
}else if(mode==='metro'){
 const {createMetro}=await import('../../src/metro.ts');const {createBeach}=await import('../../src/beach.ts');metro=createMetro(s,{onArrive:()=>{}});createBeach(s,'high');sky=createPhysicalSky(s,true);const sun=new T.DirectionalLight(0xffefd5,2.1);sun.position.set(-30,60,20);s.add(sun,new T.HemisphereLight(0xcfe8ff,0xa49d77,1.3));s.fog=new T.FogExp2(0xaccde8,.00035);metro.board('beach');if(metro.inside)document.querySelector('#ride-hud .rh-view').click();
}else if(mode==='world'){
 const {createWorld}=await import('../../src/world.ts')
 const {createBeach}=await import('../../src/beach.ts')
 const {createMetro}=await import('../../src/metro.ts')
 world=createWorld({scene:s,anisotropy:8,mark:new T.Texture(),aspect:.86,reduceMotion:true,rankLabel:'Shrimp',getSeries:()=>({unit:[],meme:[]}),playable:populated})
 if(populated){const {createCrowd}=await import('../../src/npcs.ts');crowd=createCrowd(s)}
 if(new URLSearchParams(location.search).get('estate')==='yes'){const {createEstate}=await import('../../src/estate.ts');createEstate(s,{graphics:'high',obstacles:world.obstacles,hotspots:world.hotspots,toast:()=>{}});if(!s.getObjectByName('Open-air property stand sign'))throw Error('Property stand missing')}
 sky=createPhysicalSky(s,true);world.setDaylight(.56);sky.setPhase(.56)
 s.add(new T.HemisphereLight(0xdbeeff,0xb1a18b,.37))
 metro=createMetro(s,{onArrive:()=>{}});createBeach(s,'high')
 globalThis.campusSignCheck=()=>{const sign=s.getObjectByName('Campus entrance sign');if(!sign)throw Error('Campus entrance sign missing');return {x:sign.position.x,y:sign.position.y,z:sign.position.z}}
 choose=(key)=>{if(key==='metro-cabin'){metro.board('beach');if(!metro.inside)document.querySelector('#ride-hud .rh-view').click()}else if(metro.riding)metro.alight()}
}else if(mode==='rooms'){
 const {createInteriors}=await import('../../src/interiors.ts')
 const n=()=>{};rooms=createInteriors(s,{player:()=>({x:0,z:0}),toast:n,openPanel:n,onLook:n,busy:n,sit:n})
 s.background=new T.Color(0xf8f4e8);s.add(new T.HemisphereLight(0xf8f8f3,0x91806c,.7))
 choose=(key)=>{const target=key==='campus-interior'?'campus':'mcgrind';if(rooms.inside!==target){if(rooms.inside)rooms.exit(0,0);rooms.enter(target)}}
}else if(mode==='park'){
 const {createHomes}=await import('../../src/homes.ts');const n=()=>{}
 homes=createHomes(s,{toast:n,openPanel:n,leave:n,train:n,fade:n});homes.enter('park',false)
 sky=createPhysicalSky(s,true)
 const sun=new T.DirectionalLight(0xffefd5,1.9);sun.position.set(-80,70,40);s.add(sun,new T.HemisphereLight(0xd4e8ff,0xa49d77,1.05))
}else throw Error('Unknown mode')
function prepare(key,a,b,w,h,phase=.56){
 choose(key);r.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?59:52;cam.updateProjectionMatrix();
 if(key==='metro-cabin'){const eye=metro.eye(),heading=eye.heading;cam.position.set(eye.x,eye.y+.04,eye.z);cam.lookAt(eye.x+Math.sin(heading)*5+Math.cos(heading)*.7,eye.y-.18,eye.z+Math.cos(heading)*5-Math.sin(heading)*.7)}
 else {cam.position.set(...a);cam.lookAt(...b)}
 if(world){world.setDaylight(phase);world.tick(1,cam.position)}
 if(crowd)for(let i=0;i<18;i++)crowd.tick(.12,{x:cam.position.x,z:cam.position.z},true)
 if(sky)sky.setPhase(phase,cam.position)
 if(homes)homes.tick(.1,cam.position.x,cam.position.z)
 if(service)service.userData.serveTick?.(2.40)
 s.traverse(o=>{if(o.isSprite)o.visible=false})
}
function frame(key,a,b,w,h,phase=.56){
 prepare(key,a,b,w,h,phase)
 r.render(s,cam)
 return r.domElement.toDataURL('image/webp',.86).split(',')[1]
}
globalThis.prepareHD=prepare
globalThis.populationCheck=()=>{
 const out={}
 s.traverse(o=>{if(o.name.startsWith('window-occupants-')||o.name.endsWith('-visitors')||o.name==='metro-platform-commuters'){let people=0;for(const child of o.children)if(child.isInstancedMesh)people+=child.count;out[o.name]={people,visible:o.visible}}})
 let poses=0,rigs=0;s.traverse(o=>{if(o.name==='hall-crowd'&&o.isInstancedMesh)poses+=o.count;if(o.isSkinnedMesh&&o.name==='Person')rigs++})
 return {groups:out,poses,rigs}
}
globalThis.captureHD=frame;globalThis.hdReady=true

// Offline mentor b-roll, using the actual game locations and official rig. No new
// gameplay or account state. The camera follows the real animation, without labels.
if(new URLSearchParams(location.search).get('mentor')==='yes'){
 const {createShrimp}=await import('../../src/shrimp.ts'),{upgradeToHuman}=await import('../../src/humans.ts'),{ZAHRA_CAST}=await import('../../src/livePortraits.ts')
 const a=createShrimp();s.add(a.object)
 await new Promise((resolve,reject)=>{const t=setTimeout(()=>reject(Error('mentor rig unavailable')),60000);upgradeToHuman(a,ZAHRA_CAST.m,{height:ZAHRA_CAST.h,extras:ZAHRA_CAST.extras,appearanceReady:()=>{clearTimeout(t);resolve()}})})
 a.object.userData.chat=false;for(let i=0;i<30;i++)a.step(1/24,false,0)
 globalThis.captureMentorHD=(key,x,z,dx,dz,eyeX,eyeZ,t,w,h)=>{
  const distanceTime=Math.min(5,t);let ax=x+dx*distanceTime,az=z+dz*distanceTime, walking=t<5&&Math.hypot(dx,dz)>.02
  a.object.position.set(ax,.035,az);const walkAngle=Math.atan2(dx,dz),restAngle=Math.atan2(eyeX,eyeZ),turn=Math.min(1,Math.max(0,(t-5)/.7));const delta=Math.atan2(Math.sin(restAngle-walkAngle),Math.cos(restAngle-walkAngle));a.object.rotation.y=walkAngle+delta*turn+Math.PI
  a.step(1/24,walking,walking?Math.hypot(dx,dz):0);beachFilm?.tick(1/24)
  // A medium-full composition with the mentor in the upper half of the cutout stage.
  const eye=[ax+eyeX+.07*Math.sin(t*.35),1.48,az+eyeZ],target=[ax,.98,az]
  prepare(key,eye,target,w,h,.56);cam.fov=47;cam.updateProjectionMatrix()
  // prepare() hides sprites, not the real skinned actor.
  r.render(s,cam);return r.domElement.toDataURL('image/webp',.92).split(',')[1]
 }
 globalThis.mentorHDReady=true
}
// On-location seated contemplative shot, the existing park bench and mentor
// rig, slow real camera move with a small natural look-around.
if(new URLSearchParams(location.search).get('seatedMentor')==='yes'){
 const {posedHuman}=await import('../../src/humans.ts'),{ZAHRA_CAST}=await import('../../src/livePortraits.ts')
 let actor
 await new Promise((resolve,reject)=>{const t=setTimeout(()=>reject(Error('seated mentor unavailable')),60000);actor=posedHuman(ZAHRA_CAST.m,{pose:'sit',height:ZAHRA_CAST.h,extras:ZAHRA_CAST.extras,seatY:.46,restHands:true,onReady:()=>{clearTimeout(t);resolve()}});s.add(actor)})
 const head=actor.getObjectByName('Bip01_Head'),rest=head?.quaternion.clone()
 const fill=new T.DirectionalLight(0xffecd5,1.05);fill.position.set(-134,135,148);s.add(fill)
 globalThis.captureSeatedMentor=(x,z,yaw,t,w,h)=>{
  // Park benches use the same seat convention as the in-game interaction.
  const forwardX=Math.sin(yaw),forwardZ=Math.cos(yaw),sideX=Math.cos(yaw),sideZ=-Math.sin(yaw)
  const ax=x+forwardX*.05,az=z+forwardZ*.05
  actor.position.set(ax,0,az);actor.rotation.y=yaw;actor.updateMatrixWorld(true)
  if(head&&rest){head.quaternion.copy(rest);head.rotateY(.06*Math.sin(t*.65));head.rotateX(.02*Math.sin(t*.8))}
  fill.position.set(ax+forwardX*3+sideX*1.5,2.6,az+forwardZ*3+sideZ*1.5)
  const orbit=.33+.055*t,dx=forwardX*2.85+sideX*orbit,dz=forwardZ*2.85+sideZ*orbit
  prepare('park-rides',[ax+dx,1.47,az+dz],[ax,.93,az],w,h,.56);cam.fov=49;cam.updateProjectionMatrix()
  r.render(s,cam);return r.domElement.toDataURL('image/webp',.92).split(',')[1]
 }
 globalThis.seatedMentorReady=true
}
