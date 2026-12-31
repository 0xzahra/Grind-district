import { mentorCameraFrame } from './campusPortrait.ts'
import * as THREE from 'three'
import { createZuri } from './zuri.ts'
import { releaseHuman, upgradeToHuman } from './humans.ts'

/** A game-rigged presenter. The same official figure used in the city faces the
 * camera here. Its mouth follows the recorded lesson audio envelope; gestures
 * use the figure's native talk animation. The existing film remains the fallback. */
export function campusLiveMentor(voiceUrl:string,shot:"standing"|"seated"|"walking"="standing",offline=false) {
 if(typeof WebGL2RenderingContext==='undefined')return null
 const canvas=document.createElement('canvas')
 canvas.className='st-campus-live-mentor'
 canvas.setAttribute('aria-hidden','true')
 let renderer:THREE.WebGLRenderer
 try {renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'})}
 catch{return null}
 renderer.debug.checkShaderErrors=import.meta.env.DEV
 renderer.setPixelRatio(1)
 const device=typeof navigator==='undefined'?null:navigator as Navigator & {deviceMemory?:number}
 const lowPower=!offline&&!!device&&((device.deviceMemory!==undefined&&device.deviceMemory<=4)||
  (device.hardwareConcurrency>0&&device.hardwareConcurrency<=4))
 renderer.setSize(offline?720:lowPower?480:720,offline?1280:lowPower?360:540,false)
 renderer.setClearColor(0x000000,0)
 renderer.outputColorSpace=THREE.SRGBColorSpace
 const scene=new THREE.Scene()
 const camera=new THREE.PerspectiveCamera(36,offline?9/16:4/3,.1,30)
 camera.position.set(0,1.22,3.65)
 camera.lookAt(0,1.13,0)
 scene.add(new THREE.HemisphereLight(0xfff5df,0x92b4a2,2.1))
 const key=new THREE.DirectionalLight(0xfff0d5,2.5)
 key.position.set(2,4,4);scene.add(key)
 const rim=new THREE.DirectionalLight(0xc3e5ff,1.2)
 rim.position.set(-3,2,-2);scene.add(rim)
 const avatar=createZuri(),root=avatar.object
 root.userData.cinematic=true
 root.userData.speechExpected=true
 root.position.x=offline?-.25:0
 scene.add(root)
 let ready=false,disposed=false,running=false,clock=0,frame=0,last=0,energy:Float32Array|undefined
 const abort=new AbortController()
 // Android can reclaim a WebGL context while the page remains visible.
 // Report it to the lesson rather than leaving a frozen frame on screen.
 canvas.addEventListener('webglcontextlost',event=>{
  if(disposed)return
  event.preventDefault()
  canvas.dispatchEvent(new Event('mentorlost'))
 })
 let visible=true
 const visibility=offline||typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(entries=>{
  visible=entries[0]?.isIntersecting??true
  if(!visible){cancelAnimationFrame(frame);frame=0;last=0}
  else if(running&&ready&&!frame)frame=requestAnimationFrame(draw)
 })
 visibility?.observe(canvas)
 upgradeToHuman(avatar,'zahra-mentor-official',{
  look:{figure:'zahra-mentor-official'},height:1.74,detail:.7,
  appearanceReady:()=>{
   if(disposed||!root.userData.person)return
   avatar.face(0,1,1,true)
   ready=true
   canvas.dispatchEvent(new Event('mentorready'))
  }
 })
 root.userData.speechMouth=()=>{
  if(!running)return 0
  if(energy?.length){
   const p=Math.max(0,Math.min(energy.length-1,clock*50))
   const i=Math.floor(p),a=energy[i]??0,b=energy[i+1]??a
   return a+(b-a)*(p-i)
  }
  return Math.max(0,Math.sin(clock*13.5))*.45
 }
 function setAudio(data:Float32Array,rate:number){
  const block=Math.max(1,Math.round(rate/50)),n=Math.ceil(data.length/block),levels=new Float32Array(n)
  for(let j=0;j<n;j++){
   let sum=0
   for(let k=j*block;k<Math.min(data.length,(j+1)*block);k++)sum+=data[k]!**2
   levels[j]=Math.sqrt(sum/block)
  }
  const sorted=Array.from(levels).sort((a,b)=>a-b)
  const peak=Math.max(.025,sorted[Math.floor(sorted.length*.95)]??.05)
  energy=levels.map(v=>Math.min(1,Math.max(0,(v/peak-.055)*1.15)))
 }
 if(!offline&&voiceUrl)void (async()=>{
  try{
   const r=await fetch(voiceUrl,{signal:abort.signal})
   if(!r.ok)return
   const decoder=new OfflineAudioContext(1,1,24000)
   setAudio((await decoder.decodeAudioData(await r.arrayBuffer())).getChannelData(0),24000)
  }catch{/* The native speech animation remains available without a waveform. */}
 })()
 function paint(dt:number,sceneTime:number,pose:typeof shot){
  root.userData.speechActive=running
  // Walk into the shot, then stop and address the learner. The camera
  // tracks this bounded move; gestures continue after the walk.
  const walking=pose==='walking'&&sceneTime<1.8&&running
  root.position.z=pose==='walking'?Math.min(0,-.72+Math.max(0,sceneTime)*.4):0
  avatar.step(dt,walking,walking?.8:0)
  // Keep the performer oriented toward the lens while the narration-led
  // camera moves from an establishing frame to a closer explanation.
  avatar.face(-root.position.x,Math.max(1,mentorCameraFrame(running?sceneTime:0,pose==='walking').distance-root.position.z),dt,true)
  const frame=mentorCameraFrame(running?sceneTime:0,pose==='walking')
  if(offline){
   camera.fov=frame.fov
   camera.position.set(0,frame.cameraY,frame.distance)
   camera.lookAt(frame.targetX,frame.targetY,0)
  }else{
   // Establish the full figure, then move toward the face as the mentor speaks.
   const t=running?sceneTime:0
   const ease=(v:number)=>{const q=THREE.MathUtils.clamp(v,0,1);return q*q*(3-2*q)}
   const close=ease((t-.55)/1.65)*(1-.40*ease((t-5)/2))
   camera.fov=36-3*close
   camera.position.set(0,1.08+.39*close,3.05-1.45*close)
   camera.lookAt(0,.97+.50*close,0)
  }
  camera.updateProjectionMatrix()
  renderer.render(scene,camera)
 }
 /** Recording uses the same figure and the complete soundtrack clock. */
 function renderAt(audioTime:number,sceneTime:number,dt:number,pose:typeof shot){
  if(disposed||!ready||renderer.getContext().isContextLost())return false
  clock=audioTime;running=true;paint(Math.min(.06,Math.max(.001,dt)),sceneTime,pose)
  return true
 }
 function draw(now:number){
  frame=0
  if(disposed||!ready||!visible||document.hidden)return
  const dt=last?Math.min(.06,(now-last)/1000):1/30
  if(running&&last&&dt<(lowPower?.041:.029)){frame=requestAnimationFrame(draw);return}
  last=now
  paint(dt,clock,shot)
  if(running)frame=requestAnimationFrame(draw)
 }
 function sync(time:number,on:boolean){
  if(disposed)return
  clock=time;running=on
  if(!ready||!visible||document.hidden)return
  if(!frame)frame=requestAnimationFrame(draw)
 }
 function dispose(){
  if(disposed)return
  disposed=true;abort.abort();visibility?.disconnect();cancelAnimationFrame(frame)
  releaseHuman(root);renderer.dispose();renderer.forceContextLoss()
 }
 return {canvas,get ready(){return ready},sync,dispose,setAudio,renderAt}
}

