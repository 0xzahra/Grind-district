import * as THREE from 'three'
import { VR_GATES,VR_LANES,VR_SECONDS,vrCollected,vrGateLane,vrNextLane,type VrTheme } from './parkVrModel.ts'
import './parkVr.css'
const titles:Record<VrTheme,string>={orbit:'Orbit Run',reef:'Reef Drift'}
/** Lazy, self-contained first-person simulation. Only the active pod owns a renderer. */
export function openVrExperience(theme:VrTheme,onClose:()=>void):()=>void {
  const dlg=document.createElement('dialog');dlg.className='gd-lab gd-park-vr'
  dlg.setAttribute('aria-label',titles[theme]+' virtual simulator')
  dlg.innerHTML=`<div class="vr-head"><div><small>GRIND IMMERSION</small><h2>${titles[theme]}</h2></div><button class="vr-exit" type="button" aria-label="Exit simulator">×</button></div><div class="vr-stage"><div class="vr-intro"><div class="vr-emblem">${theme==='orbit'?'✦':'◈'}</div><h3>${theme==='orbit'?'Explore a star-lit orbital passage':'Glide beneath the ocean surface'}</h3><p>Steer left or right to pass through glowing gates. Collect as many as you can.</p><label><input type="checkbox" class="vr-comfort"> Comfort mode (steady camera)</label><button class="vr-start" type="button">Start experience</button><small>Free • 42 seconds • No headset or wallet required</small></div><div class="vr-stats" hidden><span>Gates <b class="vr-score">0/12</b></span><span><b class="vr-time">42</b>s</span></div></div><div class="vr-controls" hidden><button class="vr-left" type="button" aria-label="Steer left">←</button><button class="vr-pause" type="button">Pause</button><button class="vr-right" type="button" aria-label="Steer right">→</button></div><p class="vr-status" aria-live="polite">Use ← → or the on-screen controls.</p>`
  document.body.append(dlg)
  const q=<T extends HTMLElement>(s:string)=>dlg.querySelector<T>(s)!
  const stage=q<HTMLDivElement>('.vr-stage'),intro=q<HTMLDivElement>('.vr-intro'),controls=q<HTMLDivElement>('.vr-controls'),stats=q<HTMLDivElement>('.vr-stats'),status=q<HTMLParagraphElement>('.vr-status')
  const start=q<HTMLButtonElement>('.vr-start'),pause=q<HTMLButtonElement>('.vr-pause'),comfort=q<HTMLInputElement>('.vr-comfort')
  comfort.checked=matchMedia('(prefers-reduced-motion: reduce)').matches
  let renderer:THREE.WebGLRenderer|null=null,scene:THREE.Scene|null=null,raf=0,closed=false,active=false,paused=false,last=0,elapsed=0,score=0,lane=1,x=0
  let resize:ResizeObserver|null=null
  const cleanupScene=()=>{
    cancelAnimationFrame(raf);active=false;resize?.disconnect();resize=null
    if(scene){const geos=new Set<THREE.BufferGeometry>(),mats=new Set<THREE.Material>()
      scene.traverse(o=>{if(o instanceof THREE.Mesh||o instanceof THREE.Points){geos.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material])mats.add(m)}})
      geos.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());scene=null
    }
    if(renderer){renderer.domElement.remove();renderer.dispose();renderer.forceContextLoss();renderer=null}
  }
  const close=()=>{if(closed)return;closed=true;cleanupScene();if(dlg.open)dlg.close();dlg.remove();onClose()}
  dlg.addEventListener('cancel',e=>{e.preventDefault();close()})
  dlg.addEventListener('close',close)
  q<HTMLButtonElement>('.vr-exit').onclick=close
  function steer(dir:-1|1){if(active&&!paused)lane=vrNextLane(lane,dir)}
  q<HTMLButtonElement>('.vr-left').onclick=()=>steer(-1)
  q<HTMLButtonElement>('.vr-right').onclick=()=>steer(1)
  pause.onclick=()=>{if(!active)return;paused=!paused;pause.textContent=paused?'Resume':'Pause';status.textContent=paused?'Paused. Resume when ready.':'Steer through the illuminated gates.'}
  dlg.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'||e.key==='a'||e.key==='d'){e.preventDefault();e.stopPropagation();steer(e.key==='ArrowLeft'||e.key==='a'?-1:1)}})
  let touchX=0
  stage.addEventListener('pointerdown',e=>{touchX=e.clientX})
  stage.addEventListener('pointerup',e=>{if(Math.abs(e.clientX-touchX)>28)steer(e.clientX>touchX?1:-1)})
  const build=()=>{
    cleanupScene();elapsed=0;score=0;lane=1;x=0;paused=false;pause.textContent='Pause';q('.vr-score').textContent='0/12';q('.vr-time').textContent='42'
    const isOrbit=theme==='orbit',color=isOrbit?0x08152f:0x063145
    try {renderer=new THREE.WebGLRenderer({antialias:!matchMedia('(pointer: coarse)').matches,alpha:false,powerPreference:'high-performance'})}
    catch{status.textContent='This device cannot open the simulator. The park is still available.';return}
    renderer.setPixelRatio(Math.min(devicePixelRatio,matchMedia('(pointer: coarse)').matches?1:1.4))
    renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.2
    renderer.domElement.className='vr-canvas';stage.prepend(renderer.domElement)
    const s=new THREE.Scene();scene=s;s.background=new THREE.Color(color);s.fog=new THREE.FogExp2(color,isOrbit?.014:.027)
    const cam=new THREE.PerspectiveCamera(70,1,.1,200);cam.position.set(0,1.8,5)
    const fit=()=>{if(!renderer)return;const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
    resize=new ResizeObserver(fit);resize.observe(stage);fit()
    const light=new THREE.HemisphereLight(isOrbit?0xbed8ff:0x9dffe6,0x283851,2.0);s.add(light)
    const sun=new THREE.DirectionalLight(isOrbit?0xb4caff:0x97e8dc,2.1);sun.position.set(4,9,4);s.add(sun)
    const basic=(c:number)=>new THREE.MeshBasicMaterial({color:c,toneMapped:false})
    const standard=(c:number,r=.55,m=.04)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m})
    const neon=basic(isOrbit?0x75b8ff:0x65f0d1),gold=basic(0xffd991),shell=standard(isOrbit?0x294c76:0x496f72,.38,.32)
    const mesh=(g:THREE.BufferGeometry,m:THREE.Material,p:THREE.Vector3)=>{const o=new THREE.Mesh(g,m);o.position.copy(p);s.add(o);return o}
    let seed=215;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
    const stars:number[]=[]
    for(let i=0;i<(isOrbit?620:320);i++)stars.push((rand()-.5)*150,(rand()-.3)*85,-rand()*170)
    const pts=new THREE.BufferGeometry();pts.setAttribute('position',new THREE.Float32BufferAttribute(stars,3))
    const dust=new THREE.Points(pts,new THREE.PointsMaterial({color:isOrbit?0xbbd5ff:0xa0ede2,size:isOrbit?.31:.12,transparent:true,opacity:.72}));s.add(dust)
    // Fixed first-person console, visible edges of the simulator vehicle.
    const consoleM=standard(isOrbit?0x17243d:0x194c50,.48,.38)
    const dashboard=mesh(new THREE.BoxGeometry(5.0,.35,.54),consoleM,new THREE.Vector3(0,.02,3.3))
    const rails=[-1,1].map(sign=>{const r=mesh(new THREE.BoxGeometry(.08,.06,3.5),neon,new THREE.Vector3(sign*2.12,.12,3.1));r.rotation.y=sign*.14;return r})
    const gates=Array.from({length:VR_GATES},(_,i)=>{
      const group=new THREE.Group(),lane=vrGateLane(theme,i)
      const portal=new THREE.Mesh(new THREE.TorusGeometry(1.05,.065,7,34),gold);group.add(portal)
      const inner=new THREE.Mesh(new THREE.TorusGeometry(.87,.018,5,28),neon);group.add(inner)
      const beacon=new THREE.Mesh(new THREE.OctahedronGeometry(.25,0),neon);group.add(beacon);beacon.position.y=1.02
      group.position.set(VR_LANES[lane]!,1.8,-18-i*16);s.add(group)
      return {group,lane,done:false,z:-18-i*16}
    })
    const props:THREE.Group[]=[]
    if(isOrbit){
      const planet=mesh(new THREE.SphereGeometry(24,32,22),standard(0x345c92,.9),new THREE.Vector3(42,-17,-110))
      const ring=mesh(new THREE.RingGeometry(31,35,48),new THREE.MeshBasicMaterial({color:0xa1b7d8,side:THREE.DoubleSide,transparent:true,opacity:.45}),planet.position.clone());ring.rotation.set(.65,.2,.35)
      for(let i=0;i<18;i++){const g=new THREE.Group();g.position.z=-12-i*12
        const outer=new THREE.Mesh(new THREE.TorusGeometry(6.6,.19,8,44),shell);g.add(outer)
        const edge=new THREE.Mesh(new THREE.TorusGeometry(6.45,.035,5,44),neon);g.add(edge)
        for(const side of [-1,1]){const p=new THREE.Mesh(new THREE.BoxGeometry(.48,.5,2),shell);p.position.set(side*5.1,-.56,0);g.add(p)}
        g.position.y=1.45;props.push(g);s.add(g)}
    }else{
      mesh(new THREE.PlaneGeometry(70,240),standard(0xadb590,.93),new THREE.Vector3(0,-1.4,-100)).rotation.x=-Math.PI/2
      const coral=standard(0xe19c78,.8),stone=standard(0x547f77,.9),leaf=standard(0x369a7d,.8),fish=standard(0xf4d98c,.43)
      for(let i=0;i<24;i++){
        const g=new THREE.Group();g.position.set((i%2?1:-1)*(4.7+rand()*4),-1.4,-8-i*9)
        const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(.7+rand()*.8,0),stone);rock.scale.y=.68;rock.position.y=.4;g.add(rock)
        for(let k=0;k<4;k++){const stem=new THREE.Mesh(new THREE.CylinderGeometry(.08,.13,.7+rand()*1.5,6),k%2?coral:leaf);stem.position.set((k-1.5)*.3,.9,0);stem.rotation.z=(k-1.5)*.22;g.add(stem)}
        const f=new THREE.Mesh(new THREE.SphereGeometry(.22,10,6),fish);f.scale.set(1.7,.72,.55);f.position.set(0,2+rand()*1.2,0);g.add(f)
        const tail=new THREE.Mesh(new THREE.ConeGeometry(.19,.28,4),fish);tail.rotation.z=-Math.PI/2;tail.position.set(-.35,f.position.y,0);g.add(tail)
        props.push(g);s.add(g)
      }
      const shafts=new THREE.MeshBasicMaterial({color:0x99ffe5,transparent:true,opacity:.07,depthWrite:false,side:THREE.DoubleSide})
      for(let k=0;k<8;k++){const ray=mesh(new THREE.ConeGeometry(3,12,12,1,true),shafts,new THREE.Vector3((k%2?1:-1)*5,6,-k*20));ray.rotation.z=Math.PI}
    }
    intro.hidden=true;controls.hidden=false;stats.hidden=false;status.textContent='Steer through the illuminated gates.';active=true;last=performance.now()
    const frame=(now:number)=>{
      if(!active||!renderer||closed)return
      raf=requestAnimationFrame(frame)
      const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now
      if(paused||document.hidden)return
      elapsed+=dt
      x+=(VR_LANES[lane]!-x)*(1-Math.exp(-5.5*dt))
      const speed=(18+(VR_GATES-1)*16+9)/VR_SECONDS,distance=elapsed*speed
      for(const gate of gates){gate.group.position.z=gate.z+distance
        if(!gate.done&&gate.group.position.z>3.3){gate.done=true;gate.group.visible=false;if(vrCollected(x,gate.lane)){score++;q('.vr-score').textContent=score+'/12';status.textContent='Gate captured! '+score+' of 12.'}else status.textContent='Gate missed. Line up with the next one.'}
      }
      for(let i=0;i<props.length;i++){const g=props[i]!;const base=(isOrbit?-12-i*12:-8-i*9);g.position.z=base+distance;while(g.position.z>12)g.position.z-=props.length*(isOrbit?12:9)}
      cam.position.x=x;cam.position.y=1.8+(comfort.checked?0:Math.sin(elapsed*1.3)*.045);cam.rotation.z=comfort.checked?0:-(VR_LANES[lane]!-x)*.025
      dashboard.position.x=x;rails.forEach((r,i)=>r.position.x=x+(i===0?-1:1)*2.12)
      dust.position.z=distance%70
      q('.vr-time').textContent=String(Math.max(0,Math.ceil(VR_SECONDS-elapsed)))
      renderer.render(s,cam)
      if(elapsed>=VR_SECONDS){cleanupScene();controls.hidden=true;stats.hidden=true;intro.hidden=false;intro.querySelector('h3')!.textContent='Experience complete';intro.querySelector('p')!.textContent='You passed '+score+' of 12 gates. Try again to beat your result.';start.textContent='Play again';status.textContent='Session complete. No currency or real funds used.';start.focus()}
    }
    raf=requestAnimationFrame(frame)
  }
  start.onclick=build
  dlg.showModal();start.focus()
  return close
}
