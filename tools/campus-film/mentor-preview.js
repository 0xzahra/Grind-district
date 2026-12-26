import * as T from 'three';import {createShrimp} from '../../src/shrimp.ts';import {upgradeToHuman} from '../../src/humans.ts';import {ZAHRA_CAST} from '../../src/livePortraits.ts';
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,alpha:true});r.setSize(420,620);r.setPixelRatio(1);document.body.append(r.domElement);r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.1;
const s=new T.Scene();s.background=new T.Color(0xecebe6);s.add(new T.HemisphereLight(0xffffff,0xaca69c,2));const k=new T.DirectionalLight(0xffe3c2,2.7);k.position.set(1,3,4);s.add(k);const f=new T.DirectionalLight(0xe4f4ff,1.1);f.position.set(-2,2,-3);s.add(f);
Math.random=(()=>{let seed=843;return()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)})();const a=createShrimp();s.add(a.object);await new Promise((res,rej)=>{let timer=setTimeout(()=>rej(Error('timeout')),25000);upgradeToHuman(a,ZAHRA_CAST.m,{height:ZAHRA_CAST.h,extras:ZAHRA_CAST.extras,appearanceReady:()=>{clearTimeout(timer);res()}})});
const cam=new T.PerspectiveCamera(32,420/620,.02,20);
window.pose=(angle,mode,close=false)=>{a.object.userData.chat=mode==='talk';a.object.userData.speechExpected=mode==='talk';a.object.userData.speechActive=mode==='talk';a.object.userData.speechMouth=()=>.7;for(let i=0;i<25;i++)a.step(1/24,mode==='walk',mode==='walk'?1.2:0);const d=close?.72:3.35;cam.position.set(d*Math.sin(angle),close?1.55:1.0,d*Math.cos(angle));cam.lookAt(0,close?1.52:.92,0);r.render(s,cam);};
window.pose(Math.PI,'idle');
window.renderPortrait=(type)=>{
  for(let i=0;i<30;i++)a.step(1/24,false,0);
  s.background=type==='avatar'?new T.Color(0xf8f4e8):null;r.setClearColor(type==='avatar'?0xf8f4e8:0x000000,type==='avatar'?1:0);
  const spec={avatar:[228,228,0.65,1.53,-.07],cover:[440,520,1.65,1.32,-.08],full:[220,640,3.3,.9,-.08]}[type];
  r.setSize(spec[0],spec[1]);cam.aspect=spec[0]/spec[1];cam.updateProjectionMatrix();
  const angle=Math.PI+spec[4];cam.position.set(spec[2]*Math.sin(angle),spec[3],spec[2]*Math.cos(angle));cam.lookAt(0,spec[3],0);r.render(s,cam);
  return r.domElement.toDataURL('image/webp',.94).split(',')[1];
};window.ready=true;
