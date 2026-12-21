// Offline film set, not part of the runtime bundle. Record the real Campus NPC, its licensed
// motion-capture clip and rig-mounted logo cap. No second model, photo or generated voice.
import * as T from 'three'
import {createShrimp} from '../../src/shrimp.ts'
import {upgradeToHuman} from '../../src/humans.ts'
import {ZAHRA_CAST} from '../../src/livePortraits.ts'
if(ZAHRA_CAST.m!=='zahra-mentor-official')throw Error('Render in studio-redesign Preview mode.')
const width=768,height=344
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
r.setSize(width,height);r.setPixelRatio(1);document.body.append(r.domElement)
r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.13
const s=new T.Scene();s.background=new T.Color(0xecd9b9);s.fog=new T.Fog(0xe4d3af,4.6,17)
const cam=new T.PerspectiveCamera(28,width/height,.02,40),v=new T.Vector3()
const mat=(color,opts={})=>new T.MeshStandardMaterial({color,roughness:.74,...opts})
const limestone=mat(0xe8d7b7),light=mat(0xf7eed6),brass=mat(0xb28b45,{metalness:.38}),emerald=mat(0x104a3d),glass=mat(0x235c51,{metalness:.32,roughness:.26}),soil=mat(0x53483a),leaf=mat(0x497348),deep=mat(0x194e3b),wood=mat(0x966b42)
function geo(g,m,x,y,z){let o=new T.Mesh(g,m);o.position.set(x,y,z);s.add(o);return o}
function block(x,y,z,w,h,d,m){return geo(new T.BoxGeometry(w,h,d),m,x,y,z)}
function planter(x,z,scale=1){let pot=geo(new T.CylinderGeometry(.32,.25,.52,28),limestone,x,.26,z);pot.scale.setScalar(scale);geo(new T.CylinderGeometry(.32,.32,.025,28),brass,x,.5,z);geo(new T.CylinderGeometry(.30,.28,.04,24),soil,x,.51,z);for(let k=0;k<19;k++){const a=k*2.4,b=.32+((k*13)%7)*.055,h=.7+((k*13)%5)*.12;const f=geo(new T.SphereGeometry(1,10,7),k%2?deep:leaf,x+Math.cos(a)*b*.48,.5+h*.38,z+Math.sin(a)*b*.48);f.scale.set(.085,h*.55,.025);f.quaternion.setFromUnitVectors(v.set(0,1,0),new T.Vector3(Math.cos(a)*b,h,Math.sin(a)*b).normalize())}}
block(0,-.06,-2,21,.11,12,limestone)
for(let k=-7;k<8;k++)block(k*.78,-.002,-2,.008,.006,12,brass)
for(let k=-9;k<6;k++)block(0,-.001,k*.86,21,.005,.006,brass)
// A stepped limestone arcade and framed emerald upper glazing: the same Campus materials as the city.
for(let x=-6;x<7;x+=1.85){block(x,1.38,-4.8,1.82,2.76,.13,glass);block(x-.92,1.4,-4.69,.16,2.8,.29,light);block(x,.72,-4.69,1.82,.032,.11,brass);block(x,2.26,-4.69,1.82,.032,.11,brass)}
block(0,2.82,-4.7,18,.15,.5,limestone);block(0,2.73,-4.39,18,.032,.075,brass)
for(let k=0;k<5;k++){const x=-4+k*2.05;block(x-1,1.02,-3.20,.14,2.05,.23,light);const a=geo(new T.TorusGeometry(.94,.115,7,36,Math.PI),limestone,x,1.96,-3.2);a.scale.y=.80;geo(new T.TorusGeometry(.94,.019,6,32,Math.PI),brass,x,1.97,-3.06).scale.y=.8}
block(1.42,.32,-2.30,1.35,.12,.48,wood);block(.97,.17,-2.30,.08,.30,.29,brass);block(1.87,.17,-2.30,.08,.30,.29,brass)
planter(1.75,-1.20);planter(-1.83,-1.8)
// Raised green teaching plinth, stone surround and brass plaque.
block(.06,.03,-.06,1.67,.06,1.15,light);block(.06,.054,-.06,1.59,.016,1.07,brass);block(.06,.065,-.06,1.55,.013,1.03,emerald)
const hemi=new T.HemisphereLight(0xfff4df,0xc2b89e,2.2);s.add(hemi)
const key=new T.DirectionalLight(0xffdeb2,3.1);key.position.set(-3,4,4);s.add(key)
const rim=new T.DirectionalLight(0xffdd92,2.1);rim.position.set(2,2,-3);s.add(rim)
const fill=new T.DirectionalLight(0xcfece3,.72);fill.position.set(2,1.5,2);s.add(fill)
const avatar=createShrimp();avatar.object.position.set(-.28,.075,0);avatar.object.rotation.y=Math.PI+.14;s.add(avatar.object)
Math.random=(()=>{let seed=843;return()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)})()
await new Promise((resolve,reject)=>{let timer=setTimeout(()=>reject(Error('Official NPC did not load')),25000);upgradeToHuman(avatar,ZAHRA_CAST.m,{height:ZAHRA_CAST.h,extras:ZAHRA_CAST.extras,appearanceReady:()=>{clearTimeout(timer);resolve()}})})
avatar.object.userData.chat=true
for(let k=0;k<8;k++)avatar.step(1/24,false,0)
globalThis.filmFrame=(t)=>{avatar.step(1/24,false,0);cam.position.set(.48+.14*Math.sin(t*.28),1.41+.025*Math.sin(t*.32),2.04+.07*Math.cos(t*.27));cam.lookAt(-.12,1.28,-.04);r.render(s,cam);return r.domElement.toDataURL('image/jpeg',.91).split(',')[1]}
globalThis.filmReady=true
