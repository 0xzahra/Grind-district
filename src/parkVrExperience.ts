import * as THREE from 'three'
import { VR_GATES,VR_LANES,VR_SECONDS,vrCollected,vrGateLane,vrNextLane,vrRunResult,type VrTheme } from './parkVrModel.ts'
import './parkVr.css'
const titles:Record<VrTheme,string>={orbit:'Orbit Run',reef:'Reef Drift'}
/** Lazy, self-contained first-person simulation. Only the active pod owns a renderer. */
export function openVrExperience(theme:VrTheme,onClose:()=>void):()=>void {
  const dlg=document.createElement('dialog');dlg.className='gd-lab gd-park-vr'
  dlg.setAttribute('aria-label',titles[theme]+' virtual simulator')
  dlg.innerHTML=`<div class="vr-head"><div><small>GRIND IMMERSION</small><h2>${titles[theme]}</h2></div><button class="vr-exit" type="button" aria-label="Exit simulator">×</button></div><div class="vr-stage"><div class="vr-intro"><div class="vr-emblem">${theme==='orbit'?'✦':'◈'}</div><h3>${theme==='orbit'?'Explore a star-lit orbital passage':'Glide beneath the ocean surface'}</h3><p>Steer left or right to pass through glowing gates. Follow the next gate marker, build a streak and beat your personal best.</p><label><input type="checkbox" class="vr-comfort"> Comfort mode (steady camera)</label><button class="vr-start" type="button">Start experience</button><small class="vr-record">Personal best: 0 / 12</small><small>Free • 42 seconds • No headset or wallet required</small></div><div class="vr-stats" hidden><span>Gates <b class="vr-score">0/12</b></span><span><b class="vr-time">42</b>s</span><span>Streak <b class="vr-streak">0</b></span><div class="vr-next" aria-label="Next gate"></div><div class="vr-progress"><i></i></div></div></div><div class="vr-controls" hidden><button class="vr-left" type="button" aria-label="Steer left">←</button><button class="vr-pause" type="button">Pause</button><button class="vr-right" type="button" aria-label="Steer right">→</button></div><p class="vr-status" aria-live="polite">Use ← → or the on-screen controls.</p>`
  document.body.append(dlg)
  const q=<T extends HTMLElement>(s:string)=>dlg.querySelector<T>(s)!
  const stage=q<HTMLDivElement>('.vr-stage'),intro=q<HTMLDivElement>('.vr-intro'),controls=q<HTMLDivElement>('.vr-controls'),stats=q<HTMLDivElement>('.vr-stats'),status=q<HTMLParagraphElement>('.vr-status')
  const start=q<HTMLButtonElement>('.vr-start'),pause=q<HTMLButtonElement>('.vr-pause'),comfort=q<HTMLInputElement>('.vr-comfort')
  comfort.checked=matchMedia('(prefers-reduced-motion: reduce)').matches
  let renderer:THREE.WebGLRenderer|null=null,scene:THREE.Scene|null=null,raf=0,closed=false,active=false,paused=false,last=0,elapsed=0,score=0,lane=1,x=0
  let resize:ResizeObserver|null=null;const sceneTextures=new Set<THREE.Texture>()
  let course=0,streak=0,longest=0,best=0
  const key='gd-arcade-best-'+theme
  try { best=Math.max(0,Math.min(VR_GATES,Number(localStorage.getItem(key))||0)) } catch {}
  q('.vr-record').textContent='Personal best: '+best+' / 12'
  const indicator=q('.vr-next')
  const updateNext=(next:number|undefined)=>{indicator.textContent=next===undefined?'FINISH':(['← LEFT','↑ CENTRE','RIGHT →'][next]??'');indicator.dataset.lane=String(next??-1)}
  const progress=q('.vr-progress i')
  let lastSecond=-1,perfSamples=0,perfSpent=0,perfSlow=0

  const cleanupScene=()=>{
    cancelAnimationFrame(raf);active=false;resize?.disconnect();resize=null
    if(scene){const geos=new Set<THREE.BufferGeometry>(),mats=new Set<THREE.Material>()
      scene.traverse(o=>{if(o instanceof THREE.Mesh||o instanceof THREE.Points){geos.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material])mats.add(m)}})
      geos.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());sceneTextures.forEach(t=>t.dispose());sceneTextures.clear();scene=null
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
    cleanupScene();elapsed=0;score=0;streak=0;longest=0;lastSecond=-1;perfSamples=0;perfSpent=0;perfSlow=0;lane=1;x=0;paused=false;progress.style.width='0%';q('.vr-streak').textContent='0';pause.textContent='Pause';q('.vr-score').textContent='0/12';q('.vr-time').textContent='42'
    const isOrbit=theme==='orbit',color=isOrbit?0x152a4a:0x0c485d
    try {renderer=new THREE.WebGLRenderer({antialias:!matchMedia('(pointer: coarse)').matches,alpha:false,powerPreference:'high-performance'})}
    catch{status.textContent='This device cannot open the simulator. The park is still available.';return}
    renderer.setPixelRatio(Math.min(devicePixelRatio,matchMedia('(pointer: coarse)').matches?1:1.4))
    renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.4
    renderer.domElement.className='vr-canvas';stage.prepend(renderer.domElement)
    const s=new THREE.Scene();scene=s;s.background=new THREE.Color(color);s.fog=new THREE.FogExp2(color,isOrbit?.009:.018)
    const cam=new THREE.PerspectiveCamera(70,1,.1,200);cam.position.set(0,1.8,5)
    const fit=()=>{if(!renderer)return;const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
    resize=new ResizeObserver(fit);resize.observe(stage);fit()
    const light=new THREE.HemisphereLight(isOrbit?0xbed8ff:0x9dffe6,0x283851,2.0);s.add(light)
    const sun=new THREE.DirectionalLight(isOrbit?0xb4caff:0x97e8dc,2.1);sun.position.set(4,9,4);s.add(sun)
    const basic=(c:number)=>new THREE.MeshBasicMaterial({color:c,toneMapped:false})
    const standard=(c:number,r=.55,m=.04)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m})
    const neon=basic(isOrbit?0x75b8ff:0x65f0d1),gold=basic(0xffd991),shell=standard(isOrbit?0x829ab3:0x5d9993,.38,.32)
    const mesh=(g:THREE.BufferGeometry,m:THREE.Material,p:THREE.Vector3)=>{const o=new THREE.Mesh(g,m);o.position.copy(p);s.add(o);return o}
    let seed=215;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
    const createTexture=(size:number,paint:(ctx:CanvasRenderingContext2D)=>void)=>{
      const c=document.createElement('canvas');c.width=c.height=size;const ctx=c.getContext('2d')!;paint(ctx);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;sceneTextures.add(t);return t
    }
    const stars:number[]=[]
    for(let i=0;i<(isOrbit?620:320);i++)stars.push((rand()-.5)*150,(rand()-.3)*85,-rand()*170)
    const pts=new THREE.BufferGeometry();pts.setAttribute('position',new THREE.Float32BufferAttribute(stars,3))
    const dust=new THREE.Points(pts,new THREE.PointsMaterial({color:isOrbit?0xbbd5ff:0xa0ede2,size:isOrbit?.31:.12,transparent:true,opacity:.72}));s.add(dust)
    // Fixed first-person console, visible edges of the simulator vehicle.
    const consoleM=standard(isOrbit?0x17243d:0x194c50,.48,.38)
    const dashboard=mesh(new THREE.BoxGeometry(5.0,.35,.54),consoleM,new THREE.Vector3(0,.50,2.5))
    const rails=[-1,1].map(sign=>{const r=mesh(new THREE.BoxGeometry(.08,.06,3.5),neon,new THREE.Vector3(sign*2.12,.66,2.8));r.rotation.y=sign*.14;return r})
    const gates=Array.from({length:VR_GATES},(_,i)=>{
      const group=new THREE.Group(),lane=vrGateLane(theme,i,course)
      const portal=new THREE.Mesh(new THREE.TorusGeometry(1.05,.065,7,34),gold);group.add(portal)
      const inner=new THREE.Mesh(new THREE.TorusGeometry(.87,.018,5,28),neon);group.add(inner)
      const beacon=new THREE.Mesh(new THREE.OctahedronGeometry(.25,0),neon);group.add(beacon);beacon.position.y=1.02
      group.position.set(VR_LANES[lane]!,1.8,-18-i*16);s.add(group)
      return {group,lane,done:false,z:-18-i*16}
    })
    const props:THREE.Group[]=[];const fishSchools:THREE.InstancedMesh[]=[]
    // Sightline framing: rail accents and floor markers use shared geometry, not extra textures.
    const brass=standard(0xc5a673,.35,.7), windowM=standard(0x56718f,.3,.38)
    const pathM=isOrbit?standard(0x364760,.62,.22):new THREE.MeshStandardMaterial({color:0x236b76,roughness:.34,metalness:.14,transparent:true,opacity:.34,depthWrite:false})
    const track=mesh(new THREE.PlaneGeometry(12,240), pathM,new THREE.Vector3(0,-.83,-100));track.rotation.x=-Math.PI/2
    const stripeG=new THREE.BoxGeometry(.045,.025,240)
    for(const xx of [-3.72,-1.22,1.22,3.72])mesh(stripeG,Math.abs(xx)>3?brass:neon,new THREE.Vector3(xx,-.81,-100))
    const dashGeo=new THREE.BoxGeometry(.15,.03,1.25)
    const dashes=new THREE.InstancedMesh(dashGeo,neon,64)
    const dummy=new THREE.Object3D()
    for(let i=0;i<64;i++){dummy.position.set((i%2?1:-1)*3.5,-.78,-Math.floor(i/2)*7);dummy.updateMatrix();dashes.setMatrixAt(i,dummy.matrix)}
    dashes.frustumCulled=false;s.add(dashes)
    const instruments=new THREE.Group()
    const panel=new THREE.Mesh(new THREE.BoxGeometry(2.5,.08,.35),brass);panel.position.set(0,.72,2.5);instruments.add(panel)
    const gauge=new THREE.Mesh(new THREE.TorusGeometry(.22,.025,6,24),neon);gauge.rotation.x=-Math.PI/3;gauge.position.set(0,.80,2.50);instruments.add(gauge)
    for(const side of [-1,1]){const accent=new THREE.Mesh(new THREE.BoxGeometry(.62,.035,.045),neon);accent.position.set(side*.78,.785,2.49);instruments.add(accent)}
    s.add(instruments)

    if(isOrbit){
      const moon=mesh(new THREE.SphereGeometry(5,20,12),standard(0xc7b9a5,.95),new THREE.Vector3(-13,10,-60));moon.rotation.y=.8
      const planetM=standard(0xffffff,.9)
      planetM.map=createTexture(256,c=>{const gradient=c.createLinearGradient(0,0,0,256);for(const [p,col] of [[0,'#406a98'],[.12,'#b4b8ad'],[.3,'#678ca7'],[.45,'#cad2ca'],[.65,'#426995'],[.8,'#94b2b7'],[1,'#456585']] as const)gradient.addColorStop(p,col);c.fillStyle=gradient;c.fillRect(0,0,256,256);for(let i=0;i<150;i++){c.fillStyle='rgba(255,255,255,'+(rand()*.12)+')';c.fillRect(rand()*256,rand()*256,30+rand()*120,1+rand()*4)}})
      const planet=mesh(new THREE.SphereGeometry(21,32,22),planetM,new THREE.Vector3(12,19,-95))
      const ring=mesh(new THREE.RingGeometry(27,32,48),new THREE.MeshBasicMaterial({color:0xa1b7d8,side:THREE.DoubleSide,transparent:true,opacity:.45}),planet.position.clone());ring.rotation.set(.65,.2,.35)
      for(let i=0;i<18;i++){const g=new THREE.Group();g.position.z=-12-i*12
        const outer=new THREE.Mesh(new THREE.TorusGeometry(6.6,.19,8,44),shell);g.add(outer)
        const edge=new THREE.Mesh(new THREE.TorusGeometry(6.45,.035,5,44),neon);g.add(edge)
        for(const side of [-1,1]){const p=new THREE.Mesh(new THREE.BoxGeometry(.48,.5,2),shell);p.position.set(side*5.1,-.56,0);g.add(p)}
        for(const side of [-1,1]){
          const beam=new THREE.Mesh(new THREE.BoxGeometry(.28,.28,12),shell);beam.position.set(side*4.8,2.8,-6);g.add(beam)
          const trim=new THREE.Mesh(new THREE.BoxGeometry(.035,.035,11.6),neon);trim.position.set(side*4.63,2.73,-6);g.add(trim)
          const window=new THREE.Mesh(new THREE.BoxGeometry(.12,1.3,3.2),windowM);window.position.set(side*5.1,1.5,-4);g.add(window)
          const overhead=new THREE.Mesh(new THREE.BoxGeometry(.07,.035,3.8),gold);overhead.position.set(side*2,5.8,-3);g.add(overhead)
        }
        g.position.y=1.45;props.push(g);s.add(g)}
    }else{
      const sand=standard(0xaac9af,.96)
      const caustic=createTexture(256,c=>{
        c.fillStyle='#648e81';c.fillRect(0,0,256,256)
        for(let i=0;i<2600;i++){let x=rand()*256,y=rand()*256;c.fillStyle=rand()>.55?'rgba(214,235,191,.16)':'rgba(22,69,77,.17)';c.fillRect(x,y,1+rand()*3,1+rand()*3)}
        c.lineWidth=1.5;c.strokeStyle='rgba(183,235,209,.36)'
        for(let i=0;i<13;i++){c.beginPath();for(let x=0;x<=256;x+=4){let y=i*22+Math.sin(x*.032+i*1.7)*9+Math.sin(x*.08+i*.37)*4;if(x===0)c.moveTo(x,y);else c.lineTo(x,y)}c.stroke()}
      });caustic.wrapS=caustic.wrapT=THREE.RepeatWrapping;caustic.repeat.set(8,30);sand.map=caustic
      mesh(new THREE.PlaneGeometry(70,240),sand,new THREE.Vector3(0,-1.4,-100)).rotation.x=-Math.PI/2
      const coral=standard(0xe19c78,.8),stone=standard(0x547f77,.9),leaf=standard(0x369a7d,.8),fish=standard(0xf4d98c,.43)
      // Layered reef silhouettes, a living coral garden and swimming shoals, in four instanced draw calls.
      const boulder=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),stone,96)
      const kelp=new THREE.InstancedMesh(new THREE.ConeGeometry(.28,1.9,6),leaf,120)
      const fans=new THREE.InstancedMesh(new THREE.SphereGeometry(.5,9,6),coral,100)
      const swimmer=new THREE.InstancedMesh(new THREE.SphereGeometry(.19,12,8),fish,72)
      const tails=new THREE.InstancedMesh(new THREE.ConeGeometry(.14,.22,5),fish,72)
      const dummy=new THREE.Object3D()
      for(let i=0;i<96;i++){let side=i%2?1:-1;dummy.position.set(side*(5.8+rand()*14),-1.5+rand()*.4,-rand()*220);dummy.rotation.set(rand(),rand()*6,rand());dummy.scale.set(1+rand()*3,.6+rand()*3,1+rand()*4);dummy.updateMatrix();boulder.setMatrixAt(i,dummy.matrix)}
      for(let i=0;i<120;i++){dummy.position.set((i%2?1:-1)*(4.7+rand()*8),-0.5+rand()*.6,-rand()*220);dummy.rotation.set(rand()*.22,rand()*6,(rand()-.5)*.6);dummy.scale.set(.7,1+rand()*2.2,.7);dummy.updateMatrix();kelp.setMatrixAt(i,dummy.matrix)}
      for(let i=0;i<100;i++){dummy.position.set((i%2?1:-1)*(4.8+rand()*7),-.9+rand()*1.3,-rand()*220);dummy.rotation.set(rand()*.3,rand()*6,(rand()-.5)*.35);dummy.scale.set(.55+rand(),1+rand()*.9,.45);dummy.updateMatrix();fans.setMatrixAt(i,dummy.matrix)}
      for(let i=0;i<72;i++){const shoal=Math.floor(i/9),j=i%9;dummy.position.set((shoal%2?1:-1)*(3.8+shoal*.45)+j*.48,.9+Math.sin(j)*.45+shoal*.30,-10-shoal*25-j*.45);dummy.rotation.set(0,.3,0);dummy.scale.set(2,.78,.65);dummy.updateMatrix();swimmer.setMatrixAt(i,dummy.matrix);dummy.position.x-=.30;dummy.rotation.set(0,0,-Math.PI/2);dummy.scale.set(.85,1,1);dummy.updateMatrix();tails.setMatrixAt(i,dummy.matrix)}
      for(const o of [boulder,kelp,fans,swimmer,tails]){o.frustumCulled=false;s.add(o)}
      fishSchools.push(swimmer,tails)

      for(let i=0;i<24;i++){
        const g=new THREE.Group();g.position.set((i%2?1:-1)*(4.7+rand()*4),-1.4,-8-i*9)
        const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(.7+rand()*.8,0),stone);rock.scale.y=.68;rock.position.y=.4;g.add(rock)
        for(let k=0;k<4;k++){const stem=new THREE.Mesh(new THREE.CylinderGeometry(.08,.13,.7+rand()*1.5,6),k%2?coral:leaf);stem.position.set((k-1.5)*.3,.9,0);stem.rotation.z=(k-1.5)*.22;g.add(stem)}
        for(let j=0;j<3;j++){const fan=new THREE.Mesh(new THREE.SphereGeometry(.35,8,5),coral);fan.scale.set(.82,1.4,.34);fan.position.set((j-1)*.4,.85+j*.17,.2);g.add(fan)}
        const f=new THREE.Mesh(new THREE.SphereGeometry(.28,10,6),fish);f.scale.set(1.7,.72,.55);f.position.set(0,2+rand()*1.2,0);g.add(f)
        const tail=new THREE.Mesh(new THREE.ConeGeometry(.19,.28,4),fish);tail.rotation.z=-Math.PI/2;tail.position.set(-.35,f.position.y,0);g.add(tail)
        props.push(g);s.add(g)
      }
      const rayTexture=createTexture(128,c=>{const g=c.createRadialGradient(64,64,1,64,64,64);g.addColorStop(0,'rgba(189,255,237,.34)');g.addColorStop(.38,'rgba(166,247,231,.12)');g.addColorStop(1,'rgba(153,255,229,0)');c.fillStyle=g;c.fillRect(0,0,128,128)})
      const shafts=new THREE.MeshBasicMaterial({color:0x99ffe5,map:rayTexture,transparent:true,opacity:.32,depthWrite:false,side:THREE.DoubleSide})
      for(let k=0;k<8;k++){const ray=mesh(new THREE.PlaneGeometry(7,16),shafts,new THREE.Vector3((k%2?1:-1)*5,6,-k*20));ray.rotation.z=(k%2?1:-1)*.27}
    }
    updateNext(gates[0]?.lane);intro.hidden=true;controls.hidden=false;stats.hidden=false;status.textContent='Steer through the illuminated gates.';active=true;last=performance.now()
    const frame=(now:number)=>{
      if(!active||!renderer||closed)return
      raf=requestAnimationFrame(frame)
      const frameSeconds=Math.max(0,(now-last)/1000);const dt=Math.min(.10,frameSeconds);last=now
      if(paused||document.hidden){perfSamples=0;perfSpent=0;perfSlow=0;return}
      // Reduce only pixel density when sustained GPU pressure is observed; retain models and scoring.
      if(frameSeconds<.4){perfSamples++;perfSpent+=frameSeconds;if(frameSeconds>.04)perfSlow++}
      if(perfSpent>=3){if(perfSlow/Math.max(1,perfSamples)>.7 && renderer.getPixelRatio()>.7){renderer.setPixelRatio(Math.max(.65,renderer.getPixelRatio()*.82));fit()}perfSamples=0;perfSpent=0;perfSlow=0}
      elapsed+=dt
      x+=(VR_LANES[lane]!-x)*(1-Math.exp(-5.5*dt))
      const speed=(18+(VR_GATES-1)*16+9)/VR_SECONDS,distance=elapsed*speed
      for(const gate of gates){gate.group.position.z=gate.z+distance
        if(!gate.done&&gate.group.position.z>3.3){gate.done=true;gate.group.visible=false;if(vrCollected(x,gate.lane)){score++;streak++;longest=Math.max(longest,streak);q('.vr-score').textContent=score+'/12';status.textContent=streak>=3?'Excellent! '+streak+' gate streak.':'Gate captured! '+score+' of 12.'}else {streak=0;status.textContent='Gate missed. Line up with the next one.'}q('.vr-streak').textContent=String(streak);updateNext(gates.find(g=>!g.done)?.lane)}
      }
      for(let i=0;i<props.length;i++){const g=props[i]!;const base=(isOrbit?-12-i*12:-8-i*9);g.position.z=base+distance;while(g.position.z>12)g.position.z-=props.length*(isOrbit?12:9)}
      cam.position.x=x;cam.position.y=1.8+(comfort.checked?0:Math.sin(elapsed*1.3)*.045);cam.rotation.z=comfort.checked?0:-(VR_LANES[lane]!-x)*.025
      dashboard.position.x=x;instruments.position.x=x;dashes.position.z=distance%7;rails.forEach((r,i)=>r.position.x=x+(i===0?-1:1)*2.12)
      dust.position.z=distance%70;fishSchools.forEach(o=>{o.position.x=Math.sin(elapsed*.44)*.85;o.position.y=Math.sin(elapsed*.72)*.16;o.position.z=distance%25})
      const seconds=Math.max(0,Math.ceil(VR_SECONDS-elapsed));if(seconds!==lastSecond){q('.vr-time').textContent=String(seconds);lastSecond=seconds}progress.style.width=Math.min(100,100*elapsed/VR_SECONDS)+'%'
      renderer.render(s,cam)
      if(elapsed>=VR_SECONDS){cleanupScene();controls.hidden=true;stats.hidden=true;intro.hidden=false;const result=vrRunResult(score,longest);best=Math.max(best,score);try{localStorage.setItem(key,String(best))}catch{}course++;intro.querySelector('h3')!.textContent=result.medal+' • Experience complete';intro.querySelector('p')!.textContent='You passed '+score+' of 12 gates. Longest streak: '+longest+'. The next route changes.';q('.vr-record').textContent='Personal best: '+best+' / 12';start.textContent='Play a new route';status.textContent='Session complete. No currency or real funds used.';start.focus()}
    }
    raf=requestAnimationFrame(frame)
  }
  start.onclick=build
  dlg.showModal();start.focus()
  return close
}
