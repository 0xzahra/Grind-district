import * as T from 'three'
import {createWorld} from '../../src/world.ts'
import {createSkyline} from '../../src/skyline.ts'
import {createPhysicalSky} from '../../src/sky.ts'
import {loadSave} from '../../src/state.ts'
loadSave('high')
const r=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(390,750);r.toneMapping=T.ACESFilmicToneMapping;r.outputColorSpace=T.SRGBColorSpace;document.body.append(r.domElement)
const s=new T.Scene(),cam=new T.PerspectiveCamera(60,390/750,.035,400)
const world=createWorld({scene:s,anisotropy:4,mark:new T.Texture(),aspect:390/750,reduceMotion:true,rankLabel:'Shrimp',getSeries:()=>({unit:[],meme:[]}),playable:true})
const skyline=createSkyline(s,'high'),sky=createPhysicalSky(s,true)
globalThis.captureCity=(night,view)=>{
 const phase=night?0:.5
 const views=[[[42,2.4,55],[65,13,84]],[[41,2.6,58],[78,17,64]]]
 const [a,b]=views[view];cam.position.set(...a);cam.lookAt(...b);world.setDaylight(phase);world.tick(1,cam.position);sky.setPhase(phase,cam.position);skyline.tick(0,night?1:0);sky.sky.visible=!night
 r.toneMappingExposure=night?.8:.98;r.render(s,cam);return r.domElement.toDataURL('image/webp',.9).split(',')[1]
}
globalThis.skylineReady=true
