import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { createZuri } from './zuri.ts'
import { releaseHuman, upgradeToHuman } from './humans.ts'
import { smoothLessonMentor } from './campusMentorFit.ts'
import { lessonRoutePose } from './lessonRoute.ts'

/** Transparent, game-rigged mentor. The camera and light match the recorded
 * metre-scale city plate. The figure is never stretched to fit its container. */
export function campusLiveMentor(voiceUrl:string,_shot:'standing'|'seated'|'walking'='walking',offline=false) {
 if(typeof WebGL2RenderingContext==='undefined')return null
 const canvas=document.createElement('canvas')
 canvas.className='st-campus-live-mentor';canvas.setAttribute('aria-hidden','true')
 let renderer:THREE.WebGLRenderer
 try{renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power',preserveDrawingBuffer:offline})}
 catch{return null}
 const small=!offline&&((navigator.hardwareConcurrency||8)<=4||((navigator as Navigator & {deviceMemory?:number}).deviceMemory??8)<=4)
 renderer.setSize(offline?720:small?540:720,offline?1280:small?960:1280,false)
 renderer.setClearColor(0,0);renderer.outputColorSpace=THREE.SRGBColorSpace
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.92
 const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(40,9/16,.15,350)
 const pmrem=new THREE.PMREMGenerator(renderer), room=new RoomEnvironment()
 const environment=pmrem.fromScene(room,.04,.1,100,{size:128}).texture
 scene.environment=environment;scene.environmentIntensity=.38
 room.traverse(o=>{if(o instanceof THREE.Mesh)o.geometry.dispose()});pmrem.dispose()
 scene.add(new THREE.HemisphereLight(0xfff3dc,0x6b8ba4,.72))
 const sun=new THREE.DirectionalLight(0xffe3b8,1.75);sun.position.set(6.6,16.4,10);scene.add(sun)
 const fill=new THREE.DirectionalLight(0xe8e2d6,.27);fill.position.set(-5,8,4);scene.add(fill)
 const ambient=new THREE.AmbientLight(0xfff5e5,.42);scene.add(ambient,new THREE.HemisphereLight(0xe8f3ff,0x6b5a48,.45))
 // A small soft contact shadow grounds the live figure on the plate.
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=128
 const ctx=shadowCanvas.getContext('2d')!
 const grad=ctx.createRadialGradient(64,64,5,64,64,62)
 grad.addColorStop(0,'rgba(25,22,15,.32)');grad.addColorStop(.55,'rgba(25,22,15,.13)');grad.addColorStop(1,'rgba(25,22,15,0)')
 ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)
 const shadowTex=new THREE.CanvasTexture(shadowCanvas)
 const shadowMat=new THREE.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1})
 const shadowGeo=new THREE.PlaneGeometry(1.05,.82),shadow=new THREE.Mesh(shadowGeo,shadowMat)
 shadow.rotation.x=-Math.PI/2;shadow.position.y=.029;scene.add(shadow)
 const avatar=createZuri(),root=avatar.object
 root.userData.steadyPresenter=true;root.userData.speechExpected=true;root.userData.walkOnly=true
 root.position.y=.03;scene.add(root)
 let ready=false,disposed=false,running=false,clock=0,routeTime=0,rate=1,frame=0,last=0,shot=-1,energy:Float32Array|undefined
 let abort=new AbortController()
 canvas.addEventListener('webglcontextlost',e=>{if(!disposed){e.preventDefault();canvas.dispatchEvent(new Event('mentorlost'))}})
 upgradeToHuman(avatar,'zahra-mentor-official',{look:{figure:'zahra-mentor-official'},height:1.74,detail:1,
  appearanceReady:()=>{
   if(disposed||!root.userData.person)return
   smoothLessonMentor(root);ready=true
   paint(1/30);canvas.dispatchEvent(new Event('mentorready'))
  }})
 root.userData.speechMouth=()=>{
  if(!running)return 0
  if(energy?.length){const p=Math.max(0,Math.min(energy.length-1,clock*50)),i=Math.floor(p),a=energy[i]??0,b=energy[i+1]??a;return a+(b-a)*(p-i)}
  return Math.max(0,Math.sin(clock*13.5))*.45
 }
 function setAudio(data:Float32Array,sampleRate:number){
  const block=Math.max(1,Math.round(sampleRate/50)),levels=new Float32Array(Math.ceil(data.length/block))
  for(let j=0;j<levels.length;j++){let sum=0;for(let k=j*block;k<Math.min(data.length,(j+1)*block);k++)sum+=data[k]!**2;levels[j]=Math.sqrt(sum/block)}
  const sorted=Array.from(levels).sort((a,b)=>a-b),peak=Math.max(.025,sorted[Math.floor(sorted.length*.95)]??.05)
  energy=levels.map(v=>Math.min(1,Math.max(0,(v/peak-.055)*1.15)))
 }
 function setVoice(url:string){
  abort.abort();abort=new AbortController();energy=undefined
  const signal=abort.signal
  if(!offline&&url)void(async()=>{try{
   const r=await fetch(url,{signal});if(!r.ok)return
   const decoder=new OfflineAudioContext(1,1,24000)
   const data=(await decoder.decodeAudioData(await r.arrayBuffer())).getChannelData(0)
   if(!signal.aborted)setAudio(data,24000)
  }catch{/* caption-only fallback remains available */}})()
 }
 setVoice(voiceUrl)
 function paint(dt:number){
  if(!ready||disposed)return
  const p=lessonRoutePose(routeTime)
  if(p.shot!==shot){shot=p.shot;avatar.face(Math.sign(p.dx),Math.sign(p.dz),1,true)}
  root.userData.speechActive=running
  // The tour can be stretched to the lesson duration. Slow the stride with
  // the tracking plate, but keep speech timing on the audio clock.
  avatar.step(Math.max(.001,Math.min(.06,dt))*Math.max(.25,Math.min(1.5,rate)),running,p.speed*rate)
  camera.position.set(p.camX,1.45,p.camZ);camera.lookAt(0,1,0)
  renderer.render(scene,camera)
 }
 function draw(now:number){
  frame=0;if(disposed||!ready||document.hidden)return
  const dt=last?Math.min(.06,(now-last)/1000):1/30
  last=now;paint(dt)
  if(running)frame=requestAnimationFrame(draw)
 }
 function sync(time:number,on:boolean,_speed=1,tour=0,tourRate=1){
  if(disposed)return
  clock=time;running=on;routeTime=tour;rate=tourRate
  if(ready&&!frame)frame=requestAnimationFrame(draw)
 }
 function renderAt(audioTime:number,tour:number,dt:number,tourRate=1){
  if(disposed||!ready||renderer.getContext().isContextLost())return false
  clock=audioTime;routeTime=tour;rate=tourRate;running=true;paint(dt);return true
 }
 function dispose(){
  if(disposed)return
  disposed=true;abort.abort();cancelAnimationFrame(frame);releaseHuman(root)
  const mesh=root.getObjectByName('Person') as THREE.SkinnedMesh|undefined
  mesh?.geometry.dispose();shadowGeo.dispose();shadowMat.dispose();shadowTex.dispose()
  environment.dispose();renderer.dispose();renderer.forceContextLoss()
 }
 return {canvas,get ready(){return ready},sync,renderAt,setAudio,setVoice,dispose}
}
