import * as T from 'three'
import {createAvatar} from '../../src/avatars.ts'
import {posedHuman,setMixerViewer} from '../../src/humans.ts'
import {ZAHRA_CAST} from '../../src/livePortraits.ts'
import {loadSave} from '../../src/state.ts'
import {initStudioGuestWardrobe,piece,wear,worn} from '../../src/wardrobe.ts'
import {applyResidentVoice} from '../../src/residentVoice.ts'
import {speakNpc,stopNpcSpeech} from '../../src/speech.ts'
import {mountStudioPhoneMenu} from '../../src/studioPhoneMenu.ts'
import actualMarkup from '../../index.html?raw'
import '../../src/style.css'
import '../../src/glass.css'
import '../../src/cityUI.css'
loadSave('low')
const assert=(ok,msg)=>{if(!ok)throw Error(msg)}
const nav=new DOMParser().parseFromString(actualMarkup,'text/html').querySelector('#nav')
const host=document.querySelector('#fixture');host.append(nav)
document.body.classList.add('studio-hud-mounted')
let last=''
const route=name=>()=>{last=name}
const open=mountStudioPhoneMenu(nav,{play:route('play'),lesson:()=> 'What the internet is',playground:route('playground'),map:route('map'),profile:route('profile'),wallet:route('wallet'),settings:route('settings'),close:route('close'),soundBlocked:route('soundBlocked')})
open(true)
const key=n=>nav.querySelector('[data-spm="'+n+'"]')
const menuTest=()=>{
 const mobile=innerWidth<800
 if(mobile){
  assert(getComputedStyle(nav.querySelector('.studio-phone-menu')).display!=='none','menu hidden')
  key('light').click();assert(key('light').title==='Switch to dark mode'&&key('light').textContent==='Dark','moon action wrong')
  key('light').click();assert(key('light').title==='Switch to light mode'&&key('light').textContent==='Light','sun action wrong')
  key('tools').click();assert(key('tools').getAttribute('aria-expanded')==='true'&&nav.querySelector('.cc-grid').parentNode.classList.contains('studio-phone-menu'),'tools inaccessible')
  open(false);open(true);assert(key('tools').getAttribute('aria-expanded')==='false','disclosure not reset')
  for(const n of ['play','playground','map','profile','wallet','settings','close']){key(n).click();assert(last===n,'route lost: '+n)}
  assert(document.documentElement.scrollWidth===innerWidth,'menu overflow')
 }else assert(nav.querySelector('.cc-grid').parentNode===nav&&getComputedStyle(nav.querySelector('.studio-phone-menu')).display==='none','desktop menu changed')
 return {width:innerWidth,mobile}
}
const checkWardrobe=()=>{
 assert(initStudioGuestWardrobe('player')&&worn().look==='studio-boulevard-gent','new guest brand look missing')
 assert(!initStudioGuestWardrobe('zuri')&&worn().look==='studio-boulevard-gent','existing wardrobe overwritten')
 const male=createAvatar('player',0x174838,false)
 wear(piece('studio-campus-hijab'))
 assert(worn().look==='studio-campus-hijab','modest look not selectable')
 const female=createAvatar('zuri',0x12503c,false)
 return {male,female}
}
let scene,r,cam,figures
async function setup(){
 nav.hidden=true
 const {male,female}=checkWardrobe()
 const mentor=posedHuman(ZAHRA_CAST.m,{pose:'stand',height:ZAHRA_CAST.h,extras:ZAHRA_CAST.extras})
 scene=new T.Scene();scene.background=new T.Color(0xf8f4e8)
 const ground=new T.Mesh(new T.PlaneGeometry(50,50),new T.MeshStandardMaterial({color:0xd9c9ae,roughness:.8}));ground.rotation.x=-Math.PI/2;scene.add(ground)
 scene.add(new T.HemisphereLight(0xfff6df,0x655e4f,2.2))
 const key=new T.DirectionalLight(0xffe3bd,2.8);key.position.set(2,4,5);scene.add(key)
 r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(560,720)
 r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.NeutralToneMapping;host.append(r.domElement)
 cam=new T.PerspectiveCamera(40,560/720,.05,25);cam.position.set(0,1.05,3.6);cam.lookAt(0,1.02,0);cam.updateMatrixWorld(true)
 setMixerViewer(cam)
 figures={male,female,mentor};scene.add(male.object,female.object,mentor)
 female.object.visible=false;mentor.visible=false
 window.addEventListener('gd:voice',e=>{if(e.detail.who==='resident-0')applyResidentVoice(male.object,e.detail)})
 return new Promise((resolve,reject)=>{
  const start=performance.now()
  const loop=()=>{
   if(male.object.userData.person?.visible&&female.object.userData.person?.visible&&mentor.getObjectByName('Person'))resolve(true)
   else if(performance.now()-start>60000)reject(Error('Real character models did not arrive'))
   else setTimeout(loop,100)
  };loop()
 })
}
async function voiceTest(){
 const a=figures.male,root=a.object,mouth=root.userData.mouth
 assert(mouth,'animated rig has no mouth')
 root.userData.talkUntil=performance.now()+5000;root.userData.speechExpected=true
 a.step(.016,false,0);assert(!mouth.visible,'mouth moved before real voice')
 const speaking=speakNpc('Oh yes, welcome.',{npc:'resident-0',gender:'m',seed:0})
 assert(speaking,'device voice not accepted')
 const u=window.currentUtterance
 u.onstart();u.onboundary({charIndex:0})
 await new Promise(r=>setTimeout(r,60))
 a.step(.016,false,0)
 assert(root.userData.speechActive&&mouth.visible&&mouth.scale.y>.12,'real speaking cue not applied to actual avatar')
 u.onpause();a.step(.016,false,0);assert(!mouth.visible,'mouth did not close during pause')
 u.onresume();u.onboundary({charIndex:3})
 await new Promise(r=>setTimeout(r,100));a.step(.016,false,0)
 assert(mouth.visible,'mouth did not resume')
 const old=root.userData.speechMouth
 stopNpcSpeech('resident-0');u.onend();a.step(.016,false,0)
 assert(!root.userData.speechActive&&!mouth.visible&&old()===0,'late/cancelled voice kept mouth open')
 const person=root.userData.person,foot=person.getObjectByName('Bip01_L_Foot')
 assert(foot,'actual mocap foot missing')
 const before=foot.quaternion.clone()
 for(let i=0;i<80;i++){a.face(0,1,1/60,true);a.step(1/60,true,1.1)}
 assert(!foot.quaternion.equals(before)&&Number.isFinite(foot.quaternion.w),'actual walking bones did not move')
 return 'real avatar speaking, pause, cancel and mocap step'
}
function shot(which,back=false){
 for(const [id,x] of Object.entries(figures)){const o=x.object??x;o.visible=id===which}
 const target=figures[which];if(target.face)target.face(0,1,1,true)
 const o=target.object??target
 o.rotation.y=back?Math.PI:0
 r.render(scene,cam)
 return r.domElement.toDataURL('image/webp',.86).split(',')[1]
}
globalThis.characterQA={menuTest,setup,voiceTest,shot}
globalThis.ready=true
