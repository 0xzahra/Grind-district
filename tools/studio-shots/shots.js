// Local visual QA only. Uses the actual game constructors, never mocked scenery.
import * as T from 'three'
import { createWorld } from '../../src/world.ts'
import { createPhysicalSky } from '../../src/sky.ts'
import { createBeach } from '../../src/beach.ts'
import { createMetro } from '../../src/metro.ts'
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(720,405);r.setPixelRatio(1);document.body.append(r.domElement)
r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.04;r.outputColorSpace=T.SRGBColorSpace
const s=new T.Scene(),cam=new T.PerspectiveCamera(57,720/405,.06,300)
const world=createWorld({scene:s,anisotropy:2,mark:new T.Texture(),aspect:.86,reduceMotion:true,rankLabel:'Shrimp',getSeries:()=>({unit:[],meme:[]})})
const sky=createPhysicalSky(s,true)
world.setDaylight(.725);sky.setPhase(.725)
s.add(new T.HemisphereLight(0xf8eacb,0x5e6853,.75));createMetro(s,{onArrive:()=>{}});createBeach(s,'high')
function shot(a,t,w=720,h=405,far=300){r.setSize(w,h);cam.aspect=w/h;cam.far=far;cam.updateProjectionMatrix();cam.position.set(...a);cam.lookAt(...t);world.tick(1,new T.Vector3(...a));s.traverse(o=>{if(o.isSprite)o.visible=false});r.render(s,cam);return r.domElement.toDataURL('image/webp',.82).split(',')[1]}
globalThis.cityShots={shot,groundEdge:()=>{const p=s.getObjectByName('ground').geometry.getAttribute('position');return Math.max(...Array.from({length:p.count},(_,i)=>p.getY(i)))}}
globalThis.shotsReady=true
