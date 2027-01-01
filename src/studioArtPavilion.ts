// Furnished waterfront museum. This is a visual shell; the existing gallery
// entrance opens the full playable museum. No accounts or wallets are touched.
import * as THREE from 'three'
import { museumReception } from './studioMuseumSignature.ts'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

type Model = 'woman1'|'woman2'|'woman3'|'woman4'|'man1'|'man2'|'man3'|'man4'
type HumanFactory = (model:Model, options:{pose:'stand'|'sit';seatY?:number;height?:number;detail?:number;restHands?:boolean}) => THREE.Group
type Piece = {id:string;title:string;artist:string;year:number;img:string|null;svg:string|null}
const IDS=['beeple-5000','beeple-human-one','bayc-8817','bayc-3749','bayc-1','mayc-2',
 'mayc-30001','punk-5822','punk-7804','punk-3100','squiggle-0','fidenza-313',
 'ringers-879','azuki-9605','doodles-1','pudgy-6873','wow-1','coolcats-1']
const TILE=256, COLS=6, SIZE=TILE*COLS
const palettes=[
 ['#122c33','#e5b36c','#e6d5ad','#579b91'],['#32254b','#e6a5aa','#f3dfbd','#7665a0'],
 ['#123c39','#76b9a8','#e7c782','#df785b'],['#263753','#e7bb79','#a5b9da','#6270a3'],
]
function study(g:CanvasRenderingContext2D,i:number) {
 const x=(i%COLS)*TILE,y=Math.floor(i/COLS)*TILE,p=palettes[i%palettes.length]!
 g.save();g.translate(x,y)
 g.fillStyle='#f4eee1';g.fillRect(0,0,TILE,TILE)
 g.save();g.beginPath();g.rect(12,10,232,201);g.clip()
 g.fillStyle=p[0]!;g.fillRect(12,10,232,201)
 const seed=(i*17+9)%31, style=i%6
 if(style===0){
  // Layered landscapes with a low sun and hand-cut ridgelines.
  g.fillStyle=p[2]!;g.beginPath();g.arc(65+seed*3,57,24,0,Math.PI*2);g.fill()
  for(let k=0;k<5;k++){
   g.fillStyle=p[1+k%3]!;g.globalAlpha=.92;g.beginPath();g.moveTo(0,210)
   for(let x=0;x<=280;x+=8)g.lineTo(x,100+k*22+Math.sin(x*.031+k*1.9+seed)*(.7+k)*4)
   g.lineTo(280,220);g.closePath();g.fill()
  }
 }else if(style===1){
  // Architectural studies: offset facades and warm window light.
  for(let k=0;k<9;k++){
   const x=12+k*28,top=42+(k*41+seed*3)%102
   g.fillStyle=p[1+k%3]!;g.fillRect(x,top,25,210-top)
   g.fillStyle=p[0]!;for(let yy=top+10;yy<196;yy+=13)for(let xx=x+5;xx<x+22;xx+=8)g.fillRect(xx,yy,3,6)
  }
 }else if(style===2){
  // Concentric orbital forms, with overlapping transparent ink.
  for(let k=0;k<3;k++){
   const x=54+k*73,y=70+(seed+k*37)%79
   for(let r=5;r<70;r+=6){g.strokeStyle=p[1+k]!;g.globalAlpha=.8;g.lineWidth=2.1;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.stroke()}
  }
 }else if(style===3){
  // Tessellated mosaic; alternating slanted tiles create depth.
  for(let y=10;y<215;y+=22)for(let x=6;x<250;x+=24){
   g.fillStyle=p[1+((x/24|0)+(y/22|0)+seed)%3]!;g.globalAlpha=.82
   g.beginPath();g.moveTo(x,y);g.lineTo(x+23,y+3);g.lineTo(x+19,y+21);g.lineTo(x-2,y+18);g.closePath();g.fill()
  }
 }else if(style===4){
  // Organic forms inspired by pressed botanical shapes.
  for(let k=0;k<8;k++){
   const x=30+k*29,y=60+(seed+k*31)%117
   g.strokeStyle=p[1+k%3]!;g.lineWidth=2;g.beginPath();g.moveTo(128,216);g.quadraticCurveTo(x,156,x,y);g.stroke()
   g.fillStyle=p[1+k%3]!;g.globalAlpha=.82;g.beginPath();g.ellipse(x,y,10+k%3*3,25,-.6+k*.15,0,Math.PI*2);g.fill()
  }
 }else{
  for(let k=0;k<14;k++){
   g.beginPath();g.strokeStyle=p[1+k%3]!;g.globalAlpha=.75;g.lineWidth=1.5+(k%4)*1.1
   const yy=17+k*14;g.moveTo(0,yy);g.bezierCurveTo(58+seed,yy-48,146-seed,yy+54,270,yy-20);g.stroke()
  }
  g.globalAlpha=.85;g.fillStyle=p[2]!;g.beginPath();g.arc(55+(i*29)%145,48+(i*13)%112,12+(i%4)*4,0,Math.PI*2);g.fill()
 }
 g.globalAlpha=1
 g.restore();g.fillStyle='#173a30';g.font='700 15px system-ui';g.fillText('District study '+String(i+1).padStart(2,'0'),12,232,232)
 g.font='12px system-ui';g.fillText('Original exhibition study',12,248,232);g.restore()
}
function safeImage(p:Piece):string|null {
 if(p.svg?.startsWith('data:image/svg+xml')&&p.svg.length<2000000){
  const comma=p.svg.indexOf(',');if(comma<0)return null
  const head=p.svg.slice(0,comma),body=p.svg.slice(comma+1)
  return /;base64$/i.test(head)?p.svg:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(/%[0-9a-f]{2}/i.test(body)?decodeURIComponent(body):body)
 }
 if(!p.img)return null
 try {const u=new URL(p.img);return u.protocol==='https:'&&u.hostname==='wsrv.nl'&&!u.port&&!u.username&&!u.password?u.href:null}catch{return null}
}
function loadImage(src:string):Promise<HTMLImageElement>{
 return new Promise((resolve,reject)=>{
  const im=new Image();if(!src.startsWith('data:')){im.crossOrigin='anonymous';im.referrerPolicy='no-referrer'}
  im.onload=()=>resolve(im);im.onerror=()=>reject(Error('Image unavailable'));im.src=src
 })
}

export function buildStudioArtPavilion(scene:THREE.Scene,at:{x:number;z:number},human:HumanFactory,high:boolean) {
 const root=new THREE.Group();root.name='Furnished waterfront art museum';root.position.set(at.x,0,at.z);scene.add(root)
 const mats={
  stone:new THREE.MeshStandardMaterial({color:0xf2e9d7,roughness:.74}),
  brass:new THREE.MeshStandardMaterial({color:0xb89352,roughness:.42,metalness:.42}),
  green:new THREE.MeshStandardMaterial({color:0x215646,roughness:.84}),
  wood:new THREE.MeshStandardMaterial({color:0x825738,roughness:.72}),
  ink:new THREE.MeshStandardMaterial({color:0x23302b,roughness:.6}),
  light:new THREE.MeshBasicMaterial({color:0xffedca,toneMapped:false}),
 }
 const bins=new Map<THREE.Material,THREE.BufferGeometry[]>()
 function shape(m:THREE.Material,g:THREE.BufferGeometry,x:number,y:number,z:number,ry=0) {
  const a=g.index?g.toNonIndexed():g
  a.rotateY(ry);a.translate(x,y,z)
  const bin=bins.get(m);if(bin)bin.push(a);else bins.set(m,[a])
 }
 const box=(m:THREE.Material,w:number,h:number,d:number,x:number,y:number,z:number)=>shape(m,new THREE.BoxGeometry(w,h,d),x,y+h/2,z)
 function chair(x:number,y:number,z:number) {
  box(mats.green,.62,.12,.64,x,y+.43,z);box(mats.green,.62,.47,.12,x,y+.50,z-.28)
  for(const dx of [-.23,.23])for(const dz of [-.23,.23])box(mats.brass,.045,.43,.045,x+dx,y,z+dz)
 }
 function bench(x:number,y:number,z:number){
  box(mats.green,2.6,.16,.75,x,y+.43,z);box(mats.green,2.6,.42,.13,x,y+.55,z-.32)
  for(const dx of [-1.03,1.03])box(mats.brass,.10,.43,.55,x+dx,y,z)
  box(mats.stone,1.3,.10,.55,x,y+.31,z+1)
  for(const dx of [-.45,.45])box(mats.brass,.07,.31,.07,x+dx,y,z+1)
 }
 // Start with a small atlas. The full artwork and token requests are only
 // allocated when the player approaches the waterfront.
 function atlas(scale:number){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=Math.round(SIZE*scale)
  const ctx=canvas.getContext('2d')!;ctx.scale(scale,scale)
  for(let i=0;i<36;i++)study(ctx,i)
  ctx.setTransform(1,0,0,1,0,0)
  const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=high?4:1
  return {ctx,map}
 }
 let {ctx,map}=atlas(.25)
 const artGeos:THREE.BufferGeometry[]=[]
 // Display works on continuous interior walls, not freestanding billboards.
 // Each wall sits just inside the pavilion glazing. Frames are human-scale
 // and face the viewing aisle; a thin glass cover protects each work.
 const glazing=new THREE.MeshPhysicalMaterial({color:0xe1f3ef,transparent:true,
  opacity:.09,roughness:.12,metalness:.04,depthWrite:false,side:THREE.DoubleSide})
 const panes:THREE.BufferGeometry[]=[]
 for(let level=0;level<3;level++){
  const y=.71+level*5.2
  box(mats.stone,24.35,3.35,.18,0,y,-5.89)
  box(mats.stone,.18,3.35,11.55,-12.32,y,0)
  box(mats.stone,.18,3.35,11.55,12.32,y,0)
  const slots:Array<[number,number,number]>=[
   ...[-8.75,-5.25,-1.75,1.75,5.25,8.75].map(x=>[x,-5.77,0] as [number,number,number]),
   ...[-3.65,0,3.65].map(z=>[-12.20,z,Math.PI/2] as [number,number,number]),
   ...[-3.65,0,3.65].map(z=>[12.20,z,-Math.PI/2] as [number,number,number]),
  ]
  for(const [j,[x,z,yaw]] of slots.entries()){
   const tile=level*12+j,dx=Math.sin(yaw),dz=Math.cos(yaw),cy=y+1.76
   shape(mats.brass,new THREE.BoxGeometry(1.39,1.58,.075),x+dx*.04,cy,z+dz*.04,yaw)
   const plane=new THREE.PlaneGeometry(1.28,1.47),uv=plane.getAttribute('uv')
   const col=tile%COLS,row=Math.floor(tile/COLS)
   for(let k=0;k<uv.count;k++)uv.setXY(k,(col+uv.getX(k))/COLS,1-(row+1-uv.getY(k))/COLS)
   plane.rotateY(yaw);plane.translate(x+dx*.083,cy,z+dz*.083)
   artGeos.push(plane.toNonIndexed())
   const glass=new THREE.PlaneGeometry(1.31,1.50)
   glass.rotateY(yaw);glass.translate(x+dx*.089,cy,z+dz*.089);panes.push(glass.toNonIndexed())
   // Slim wall-mounted light and a brass rail above each viewing bay.
   shape(mats.brass,new THREE.BoxGeometry(.86,.055,.10),x+dx*.10,y+2.65,z+dz*.10,yaw)
   shape(mats.light,new THREE.BoxGeometry(.72,.018,.065),x+dx*.11,y+2.62,z+dz*.11,yaw)
  }
  // Flush brass inlays define the viewing bays without blocking circulation.
  for(const z of [-5.45,4.75]){
   box(mats.brass,23.5,.009,.028,0,y-.014,z)
   for(const x of [-10.8,-5.4,0,5.4,10.8])
    box(mats.stone,.18,.012,.18,x,y-.012,z)
  }
  bench(8.6,y,3.35);chair(5.9,y,3.3)
  if(level>0){bench(-8.2,y,3.35);chair(-5.8,y,3.3)}
  for(const x of [-9,0,9]){
   box(mats.brass,3.1,.08,.55,x,y+4.42,3.3)
   box(mats.light,2.85,.025,.38,x,y+4.39,3.3)
  }
  if(level===0){
   // A curved, fluted welcome counter faces the revolving entrance.
   museumReception(root,-8.3,y,3.45,3.25)
  }
 }
 for(const [m,geos] of bins){
  const merged=mergeGeometries(geos)
  if(merged){const mesh=new THREE.Mesh(merged,m);mesh.receiveShadow=true;root.add(mesh)}
  geos.forEach(g=>g.dispose())
 }
 const pictureGeo=mergeGeometries(artGeos)!
 artGeos.forEach(g=>g.dispose())
 const artMaterial=new THREE.MeshBasicMaterial({map,toneMapped:false,side:THREE.DoubleSide})
 const pictures=new THREE.Mesh(pictureGeo,artMaterial)
 pictures.name='Thirty-six wall-mounted museum works';root.add(pictures)
 const glassGeo=mergeGeometries(panes)!
 panes.forEach(g=>g.dispose())
 const covers=new THREE.Mesh(glassGeo,glazing);covers.name='Protective display glass';root.add(covers)
 // A readable desk sign is separate from the artwork, not a window billboard.
 const signCanvas=document.createElement('canvas');signCanvas.width=512;signCanvas.height=96
 const s=signCanvas.getContext('2d')!;s.fillStyle='#174638';s.fillRect(0,0,512,96)
 s.strokeStyle='#c9a96a';s.lineWidth=4;s.strokeRect(4,4,504,88)
 s.fillStyle='#fff1d5';s.font='700 44px system-ui';s.textAlign='center';s.textBaseline='middle';s.fillText('RECEPTION',256,48)
 const sign=new THREE.CanvasTexture(signCanvas);sign.colorSpace=THREE.SRGBColorSpace
 const deskSign=new THREE.Mesh(new THREE.PlaneGeometry(1.55,.29),new THREE.MeshBasicMaterial({map:sign,toneMapped:false}))
 deskSign.position.set(-8.3,1.19,3.89);root.add(deskSign)
 let started=false
 async function fill() {
  const response=await fetch('/api/track?op=gallery',{signal:AbortSignal.timeout(60000)})
  if(!response.ok)return
  const data=await response.json() as {items?:Piece[]}
  if(!Array.isArray(data.items))return
  const pieces=new Map(data.items.map(p=>[p.id,p]))
  let next=0
  async function worker(){
   for(;;){
    const i=next++;if(i>=IDS.length)return
    const p=pieces.get(IDS[i]!);if(!p)continue
    let src:string|null=null;try{src=safeImage(p)}catch{continue}
    if(!src)continue
    try{
     const im=await loadImage(src),x=(i%COLS)*TILE,y=Math.floor(i/COLS)*TILE
     ctx.save();ctx.translate(x,y);ctx.fillStyle='#f4eee1';ctx.fillRect(0,0,TILE,TILE)
     ctx.fillStyle='#e2dfd6';ctx.fillRect(12,10,232,201)
     const k=Math.min(232/im.naturalWidth,201/im.naturalHeight),w=im.naturalWidth*k,h=im.naturalHeight*k
     ctx.drawImage(im,(256-w)/2,10+(201-h)/2,w,h)
     ctx.fillStyle='#173a30';ctx.font='700 15px system-ui';ctx.fillText(p.title,12,232,232)
     ctx.font='12px system-ui';ctx.fillText(p.artist+' · '+p.year,12,248,232);ctx.restore();map.needsUpdate=true
    }catch{/* Keep the explicitly labelled original study if a token image is unavailable. */}
   }
  }
  await Promise.all([worker(),worker(),worker()])
 }
 pictures.onBeforeRender=(_r,_s,camera)=>{
  if(started||Math.hypot(camera.position.x-at.x,camera.position.z-at.z)>55)return
  started=true
  const small=map,full=atlas(1);ctx=full.ctx;map=full.map
  artMaterial.map=map;artMaterial.needsUpdate=true;small.dispose()
  // Native human rigs are loaded only when visitors approach the waterfront.
  const people=new THREE.Group();people.name='Museum staff and visitors';root.add(people)
  const add=(model:Model,pose:'stand'|'sit',x:number,y:number,z:number,ry:number)=>{
   const h=human(model,{pose,seatY:.55,height:1.72,detail:high ? .45 : .2,restHands:pose==='sit'})
   h.position.set(x,y,z);h.rotation.y=ry;people.add(h)
  }
  add('woman2','stand',-8.3,.55,2.68,0)
  for(let level=0;level<3;level++){
   const y=.71+level*5.2
   add((['man2','woman1','man3'] as Model[])[level]!,'sit',8.6,y,3.35,0)
   // Visitors stand in the aisle, facing the wall-mounted works.
   add((['woman4','man1','woman3'] as Model[])[level]!,'stand',-5.25,y,-3.8,Math.PI)
   if(high&&!matchMedia('(pointer: coarse)').matches){
    add((['man1','woman2','man4'] as Model[])[level]!,'stand',9.8,y,0,Math.PI/2)
    add((['woman1','man3','woman4'] as Model[])[level]!,'sit',5.9,y,3.3,0)
   }
  }
  void fill().catch(()=>{})
 }
 return root
}

let sharedStudies:THREE.CanvasTexture|undefined
function sharedStudyAtlas(){
 if(sharedStudies)return sharedStudies
 const canvas=document.createElement('canvas');canvas.width=canvas.height=SIZE
 const ctx=canvas.getContext('2d')!
 for(let i=0;i<36;i++)study(ctx,i)
 sharedStudies=new THREE.CanvasTexture(canvas)
 sharedStudies.colorSpace=THREE.SRGBColorSpace;sharedStudies.anisotropy=4
 return sharedStudies
}

/** Original study walls complement the separately identified on-chain exhibits.
 * These works are original decorative studies, not token or collection images. */
export function addMuseumStudyWall(parent:THREE.Group, centre:{x:number;z:number}, y:number, level:number) {
 const texture=sharedStudyAtlas()
 const frames:THREE.BufferGeometry[]=[],faces:THREE.BufferGeometry[]=[]
 for(const [j,dx] of [-13,-9,-5,5,9,13].entries()){
  const tile=(level*6+j+18)%36, x=centre.x+dx, z=centre.z+15.45
  // Suspended from the ceiling, leaving the glass perimeter and entrance clear.
  frames.push(new THREE.BoxGeometry(2.12,2.43,.12).translate(x,y+2.75,z).toNonIndexed())
  for(const sx of [-.72,.72])frames.push(new THREE.BoxGeometry(.035,2.6,.035).translate(x+sx,y+5.22,z).toNonIndexed())
  const face=new THREE.PlaneGeometry(1.98,2.29),uv=face.getAttribute('uv'),col=tile%COLS,row=Math.floor(tile/COLS)
  for(let k=0;k<uv.count;k++)uv.setXY(k,(col+uv.getX(k))/COLS,1-(row+1-uv.getY(k))/COLS)
  face.rotateY(Math.PI);face.translate(x,y+2.75,z-.067);faces.push(face.toNonIndexed())
 }
 const frame=new THREE.Mesh(mergeGeometries(frames)!,new THREE.MeshStandardMaterial({color:0xb89352,roughness:.48,metalness:.4}))
 const works=new THREE.Mesh(mergeGeometries(faces)!,new THREE.MeshBasicMaterial({map:texture,toneMapped:false,side:THREE.DoubleSide}))
 works.name='Original museum study wall';parent.add(frame,works)
 frames.forEach(g=>g.dispose());faces.forEach(g=>g.dispose())
}
