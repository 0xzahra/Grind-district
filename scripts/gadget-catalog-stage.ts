// Original studio composition built from the game's existing showroom models.
// The meshes, display graphics and lighting below are only used by the baker;
// the game still uses showcase.ts for the physical pavilion and all mechanics.
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { itemModel } from '../src/showcase.ts'
import { GADGET_CATALOG, type GadgetPicture } from '../src/gadgetCatalogIds.ts'

type Display = 'phone'|'desktop'|'chart'|'notes'|'tablet'|'watch'
const solid=(color:number,roughness=.46,metalness=.26)=>
  new THREE.MeshStandardMaterial({color,roughness,metalness,envMapIntensity:.85})
const black=solid(0x111820,.38,.05), keySilver=solid(0x748b8b,.45,.42), ceramic=solid(0xe4e6dc,.25,.12)
const darkMetal=solid(0x364248,.3,.77), lightMetal=solid(0x9bacad,.27,.78)
const lens=solid(0x061e2b,.05,.68)
const lit=(color:number)=>new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.32,roughness:.22})
const piece=(g:THREE.Object3D,geo:THREE.BufferGeometry,mat:THREE.Material,x=0,y=0,z=0)=>{
  const m=new THREE.Mesh(geo,mat);m.castShadow=true;m.receiveShadow=true;m.position.set(x,y,z);g.add(m);return m
}
const box=(g:THREE.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,m=black,r=0)=>
  piece(g,r ? new RoundedBoxGeometry(w,h,d,3,r) : new THREE.BoxGeometry(w,h,d),m,x,y,z)
const bulb=(g:THREE.Object3D,x:number,y:number,z:number,r:number,m:THREE.Material,sx=1,sy=1,sz=1)=>{
  const a=piece(g,new THREE.SphereGeometry(r,24,18),m,x,y,z);a.scale.set(sx,sy,sz);return a
}

const textureCache=new Map<Display,THREE.CanvasTexture>()
function display(kind:Display):THREE.CanvasTexture {
  const previous=textureCache.get(kind)
  if(previous)return previous
  const c=document.createElement('canvas')
  const slim=['phone','chart','notes'].includes(kind)
  c.width=slim?256: kind==='watch'?256:512;c.height=slim?512:kind==='watch'?256:328
  const ctx=c.getContext('2d')!, w=c.width,h=c.height
  const fill=(color:string)=>{ctx.fillStyle=color;ctx.fillRect(0,0,w,h)}
  const rect=(x:number,y:number,a:number,b:number,r:number,color:string)=>{
    ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,a,b,r);ctx.fill()
  }
  const text=(s:string,x:number,y:number,size:number,color:string,weight=500)=>{
    ctx.fillStyle=color;ctx.font=weight+' '+size+'px system-ui,sans-serif';ctx.fillText(s,x,y)
  }
  const palette=['#a9e4c9','#c9a670','#ed9f87','#91bcc9','#aab0e5','#ebd8a2']
  const backdrop=ctx.createLinearGradient(0,0,w,h)
  backdrop.addColorStop(0,'#0e2535');backdrop.addColorStop(.55,'#16413e');backdrop.addColorStop(1,'#182931')
  ctx.fillStyle=backdrop;ctx.fillRect(0,0,w,h)
  if(kind==='phone'){
    ctx.save();ctx.translate(w*.78,h*.59)
    for(let i=0;i<9;i++){
      ctx.beginPath();ctx.lineWidth=12+i*.6;ctx.strokeStyle=i%2?'#98dfb222':'#bbfbd027';ctx.ellipse(0,0,70+i*21,152+i*10,-.67,0,2*Math.PI);ctx.stroke()
    }
    ctx.restore()
    text('9:41',18,32,18,'#eaf3ec',680)
    rect(105,10,45,16,8,'#0b1316')
    rect(20,115,w-40,78,13,'#3f6d65')
    text('DISTRICT',33,145,18,'#e0f4e4',720);text('Today’s city brief',33,171,15,'#cfecda')
    for(let i=0;i<12;i++){
      const x=26+i%3*76,y=220+Math.floor(i/3)*51
      rect(x,y,37,35,9,palette[i%palette.length])
      ctx.lineWidth=2.5;ctx.strokeStyle='#213639';ctx.beginPath();ctx.arc(x+18,y+17,7,0,Math.PI*2);ctx.stroke()
    }
    rect(18,h-64,w-36,44,14,'#142837')
    for(let i=0;i<4;i++)rect(30+i*55,h-55,25,25,7,palette[(i+2)%palette.length])
    rect(85,h-12,86,4,2,'#e2f4e7')
  }else if(kind==='watch'){
    fill('#101a20')
    for(const [i,col] of ['#9fe4bb','#edab77','#91bbd7'].entries()){
      ctx.beginPath();ctx.lineWidth=10;ctx.strokeStyle=col;ctx.arc(127,127,92-i*15,-Math.PI/2,Math.PI*(i%2?1.16:1.23));ctx.stroke()
    }
    text('10:09',65,142,48,'#eef3e8',675);text('MOVE',97,169,18,'#b0ddc8',620)
  }else if(kind==='notes'||kind==='tablet'){
    fill(kind==='tablet'?'#366950':'#244b48')
    rect(13,15,w-26,h-30,12,'#e7e3d0')
    text(kind==='tablet'?'Field notes':'Notes',30,51,kind==='tablet'?26:24,'#29493e',670)
    for(let i=0;i<8;i++)rect(29,72+i*(kind==='tablet'?26:42),(w-61)*[.86,.72,.94,.79][i%4]!,2,1,'#a5b2a5')
    if(kind==='tablet'){
      ctx.beginPath();ctx.strokeStyle='#608b72';ctx.lineWidth=4
      ctx.moveTo(233,211);ctx.bezierCurveTo(260,181,298,224,332,147);ctx.bezierCurveTo(352,109,401,157,431,113);ctx.stroke()
    }
  }else{
    fill('#122733')
    if(kind==='desktop'){
      rect(6,7,w-12,24,6,'#31515b')
      for(let i=0;i<5;i++)rect(18+i*31,13,17,8,3,palette[i%palette.length])
      rect(17,43,104,h-64,6,'#36545c')
      text('DISTRICT',28,69,13,'#deefe4',650)
      for(let i=0;i<9;i++)rect(26,91+i*20,77-(i%4)*7,4,2,'#8ab2ad')
    }
    const x=kind==='desktop'?136:12, y=kind==='desktop'?43:18
    rect(x,y,w-x-12,h-y-17,7,'#1c3841')
    text(kind==='chart'?'Chart':'Market desk',x+12,y+24,kind==='chart'?18:17,'#bedcd5',650)
    for(let i=1;i<7;i++)rect(x+10,y+34+i*(h-y-56)/7,w-x-29,1,0,'#38535c')
    const series=[.32,.42,.37,.45,.51,.46,.57,.64,.59,.68,.71,.66,.77,.72,.84]
    for(let i=0;i<series.length;i++){
      const step=(w-x-36)/series.length,cx=x+21+step*i
      const cy=h-31-series[i]!*(h-y-57), col=i%4===2?'#e39c80':'#92ceac'
      rect(cx,cy-10,2,26,0,col);rect(cx-3,cy,8,9,2,col)
    }
  }
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8
  textureCache.set(kind,t);return t
}
function addDisplays(g:THREE.Object3D,kind:Display|Display[],lift=0){
  let index=0
  g.traverse(o=>{
    if(!(o instanceof THREE.Mesh)||Array.isArray(o.material)||!o.material.map?.isCanvasTexture)return
    const t=display(Array.isArray(kind)?kind[Math.min(index++,kind.length-1)]!:kind)
    // Some original display planes are just inside their bevel. Move them
    // to the front on the studio copy, and light the actual pixels evenly.
    o.position.z+=lift
    o.material=new THREE.MeshBasicMaterial({map:t,toneMapped:false})
  })
}
function keys(g:THREE.Group, width:number,depth:number,y:number,x:number,z:number,mat:THREE.Material=black){
  const nx=13,nz=5, w=width/nx,d=depth/nz
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
    if(j===4&&i>=3&&i<=9)continue
    box(g,x+(i-(nx-1)/2)*w,y,z+(j-(nz-1)/2)*d,w*.85,.0018,d*.8,mat,.00065)
  }
  box(g,x,y,z+2*d,7*w*.97,.0018,d*.8,mat,.00065)
}
function catalogueModel(id:GadgetPicture) {
  const model=new THREE.Group()
  if(id==='phone'||id==='phonepro'){
    const g=itemModel(id), rear=itemModel(id)
    addDisplays(g,'phone')
    const sensors=id==='phonepro'?[[.025,.137],[.011,.137],[.025,.123]]:[[.025,.137],[.025,.123]]
    for(const [x,y] of sensors) {
      piece(rear,new THREE.TorusGeometry(.00515,.00060,8,28),id==='phonepro'?lightMetal:darkMetal,x,y,-.0136)
      bulb(rear,x!,y!,-.0138,.0044,lens,1,1,.29)
      bulb(rear,x!+.0011,y!+.0013,-.0152,.0012,lit(0x4c6d84),1,1,.25)
    }
    g.position.set(-.030,.002,.023);g.rotation.y=-.20;g.rotation.z=.10
    rear.position.set(.047,.020,-.013);rear.rotation.y=Math.PI+.28;rear.rotation.z=-.07
    model.add(rear,g)
  }else if(id==='watch'){
    const base=solid(0x4a7468,.74,.03), graphite=solid(0x253539,.29,.6)
    const strap=piece(model,new THREE.TorusGeometry(.035,.0049,14,56).scale(.98,1.06,1),base,0,.047,-.028)
    strap.rotation.y=Math.PI/2;strap.scale.y=1.2;strap.scale.z=2.35
    const head=new THREE.Group();head.position.set(0,.054,.006);head.rotation.x=-.22;model.add(head)
    box(head,0,0,0,.052,.064,.015,lightMetal,.009)
    box(head,0,0,.008,.048,.060,.004,graphite,.0085)
    piece(head,new THREE.PlaneGeometry(.043,.054),new THREE.MeshBasicMaterial({map:display('watch'),toneMapped:false}),0,0,.0105)
    const crown=piece(head,new THREE.CylinderGeometry(.008,.008,.004,20).rotateZ(Math.PI/2),graphite,.027,.012,0)
    crown.rotation.x=.05
    box(head,.026,-.014,0,.002,.014,.004,graphite,.001)
    box(head,0,.037,-.004,.034,.02,.007,base,.003)
    box(head,0,-.039,-.006,.034,.024,.007,base,.003)
    model.rotation.y=.35;model.rotation.z=-.1
  }else if(id==='earbuds'){
    const pearlescent=solid(0xe7e9e1,.19,.08), inset=solid(0x96a19b,.38,.12)
    box(model,0,.019,.005,.085,.039,.054,pearlescent,.019)
    box(model,0,.034,.007,.080,.007,.049,inset,.003)
    box(model,0,.011,.032,.076,.002,.002,ceramic,.0008)
    bulb(model,0,.021,.033,.0018,lit(0x9aedba))
    const lid=new THREE.Group();lid.position.set(0,.033,-.018);lid.rotation.x=-1.08;model.add(lid)
    box(lid,0,.021,0,.084,.052,.014,pearlescent,.0065)
    box(lid,0,.019,.007,.067,.035,.003,inset,.0014)
    for(const side of [-1,1]){
      const bud=new THREE.Group();bud.position.set(.020*side,.043,.016);bud.rotation.set(.17*side,side*.68,-side*.19);model.add(bud)
      bulb(bud,0,.013,0,.0114,pearlescent,1.15,.91,.94)
      box(bud,-.004,-.002,0,.009,.028,.007,pearlescent,.0034)
      bulb(bud,.009,.012,.005,.0047,black,.8,1,.43)
      box(bud,-.004,-.013,.004,.004,.005,.0007,darkMetal,.00035)
    }
    model.rotation.y=-.32
  }else{
    const g=itemModel(id)
    model.add(g)
    if(id==='foldphone'){
      addDisplays(g,['chart','notes']);model.rotation.y=-.23
    }else if(id==='laptop'||id==='ultrabook'){
      addDisplays(g,'desktop',id==='laptop'?.005:0)
      keys(g,.252,.085,id==='laptop'?.0156:.0128,0,-.033,id==='laptop'?darkMetal:black)
      const z=id==='laptop'?.062:.067
      box(g,0,id==='laptop'?.0145:.012,z,.10,.0008,.054,id==='laptop'?lightMetal:darkMetal,.00038)
      if(id==='ultrabook') {
        for(let i=0;i<8;i++)for(const s of [-1,1])box(g,s*.142,.011,-.069+i*.008,.008,.0009,.0018,black)
      }
      model.rotation.y=id==='laptop'?-.33:.29
    }else if(id==='desktop'||id==='minipc'){
      addDisplays(g,'desktop',id==='desktop'?.004:0)
      if(id==='desktop'){
        box(g,.42,.211,.161,.167,.366,.004,black,.0015)
        for(let j=0;j<12;j++)for(let i=0;i<6;i++)box(g,.365+i*.019,.086+j*.012,.164,.006,.0018,.0014,darkMetal)
        bulb(g,.42,.365,.164,.009,lit(0x7ec7b0),1,1,.2)
        for(const x of [.388,.431,.469])box(g,x,.327,.165,.024,.010,.002,keySilver,.0008)
        box(g,-.04,.007,.155,.357,.011,.105,darkMetal,.005)
        keys(g,.329,.083,.013,-.04,.156,keySilver)
        bulb(g,.23,.011,.175,.033,darkMetal,.81,.35,1.3)
      }else{
        keys(g,.283,.083,.008,0-.08,.14,keySilver)
        for(const x of [.258,.292,.337])box(g,x,.026,.124,.020,.009,.002,black,.0008)
        bulb(g,.16,.01,.149,.029,ceramic,.8,.35,1.24)
      }
      model.rotation.y=id==='desktop'?-.18:.26
    }else if(id==='tablet'){
      addDisplays(g,'tablet');model.rotation.y=-.27
    }else if(id==='camglasses'){
      // Tiny optical and recording details remain product-only.
      const highlights=piece(g,new THREE.TorusGeometry(.0038,.00055,8,24),lightMetal,-.058,.118,.037)
      highlights.rotation.y=.04
      bulb(g,-.058,.118,.038,.0028,lens,1,1,.32)
      model.rotation.y=-.25
    }else if(id==='vrset'){
      for(const x of [-.047,.047])bulb(g,x,.081,.056,.0042,lens,1,1,.39)
      model.rotation.y=-.55
    }else{
      const drone=g.children[0]
      for(const [i,rotor] of (drone?.userData.rotors??[]).entries()){
        rotor.rotation.y=(i%2?1:-1)*.70
        for(const c of rotor.children)if(c.material?.transparent)c.visible=false
      }
      model.rotation.y=id==='courier'?-.37:id==='halo'?.26:-.22
    }
  }
  return model
}

const width=960,height=480
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true,powerPreference:'low-power'})
renderer.setSize(width,height,false)
renderer.outputColorSpace=THREE.SRGBColorSpace
renderer.toneMapping=THREE.ACESFilmicToneMapping
renderer.toneMappingExposure=1.02
renderer.shadowMap.enabled=true
renderer.shadowMap.type=THREE.PCFShadowMap
document.body.append(renderer.domElement)
const pmrem=new THREE.PMREMGenerator(renderer)
const reflection=new RoomEnvironment()
const env=pmrem.fromScene(reflection,.047).texture
reflection.dispose();pmrem.dispose()
const scene=new THREE.Scene()
scene.environment=env
scene.environmentIntensity=.87
scene.background=new THREE.Color(0x102824)
const hemi=new THREE.HemisphereLight(0xe9f2e8,0x61635b,1.6)
const main=new THREE.DirectionalLight(0xfff1d9,2.25)
main.position.set(-3.2,4.9,4);main.castShadow=true
Object.assign(main.shadow.camera,{left:-2.4,right:2.4,top:2.2,bottom:-2.2,near:.1,far:14})
main.shadow.mapSize.set(1024,1024);main.shadow.bias=-.0005;main.shadow.normalBias=.015;main.shadow.radius=3
const fill=new THREE.DirectionalLight(0xbbd3eb,1.30);fill.position.set(2.5,2.8,-3)
const sheen=new THREE.DirectionalLight(0xc6f9e2,.35);sheen.position.set(-3,1,-3)
scene.add(hemi,main,fill,sheen)
const mat=solid(0xffffff,.95,.05)
const seamless=document.createElement('canvas');seamless.width=seamless.height=256
const paper=seamless.getContext('2d')!
const grade=paper.createRadialGradient(133,103,13,133,103,127)
grade.addColorStop(0,'#314840');grade.addColorStop(.48,'#1e3931');grade.addColorStop(1,'#102824')
paper.fillStyle=grade;paper.fillRect(0,0,256,256)
mat.map=new THREE.CanvasTexture(seamless);mat.map.colorSpace=THREE.SRGBColorSpace
const floor=piece(scene,new THREE.PlaneGeometry(11,17),mat,0,-.10,0)
floor.rotation.x=-Math.PI/2;floor.castShadow=false
const contact=(()=>{
  const c=document.createElement('canvas');c.width=c.height=64
  const ctx=c.getContext('2d')!, grad=ctx.createRadialGradient(32,32,1,32,32,32)
  grad.addColorStop(0,'#081413c4');grad.addColorStop(.42,'#08141396');grad.addColorStop(1,'#08141300')
  ctx.fillStyle=grad;ctx.fillRect(0,0,64,64)
  return new THREE.CanvasTexture(c)
})()
const shadow=piece(scene,new THREE.PlaneGeometry(2.4,1.32),new THREE.MeshBasicMaterial({map:contact,transparent:true,depthWrite:false}),0,-.095,0)
shadow.rotation.x=-Math.PI/2;shadow.castShadow=false;shadow.receiveShadow=false
const camera=new THREE.OrthographicCamera(-1.95,1.95,.975,-.975,.1,28)
const bounds=new THREE.Box3(),dims=new THREE.Vector3(),centre=new THREE.Vector3()
let mounted:THREE.Group|undefined
function render(id:GadgetPicture) {
  if(!GADGET_CATALOG.includes(id))return false
  if(mounted){scene.remove(mounted);mounted.traverse(o=>{if(o instanceof THREE.Mesh)o.geometry.dispose()})}
  const art=catalogueModel(id)
  bounds.setFromObject(art);bounds.getSize(dims);bounds.getCenter(centre)
  const k=Math.min(2.65/Math.max(dims.x,.001),1.38/Math.max(dims.y,.001),1.65/Math.max(dims.z,.001))
  const wrapper=new THREE.Group()
  art.scale.setScalar(k)
  art.position.set(-centre.x*k,-bounds.min.y*k,-centre.z*k)
  wrapper.add(art);scene.add(wrapper);mounted=wrapper
  const y=dims.y*k
  const z=dims.z*k
  shadow.scale.set(Math.max(.40,dims.x*k*.58),Math.max(.54,z*.63),1)
  const tilt=['scout','courier','halo','laptop','ultrabook','desktop','minipc','earbuds'].includes(id)?.47:.29
  camera.position.set(0,y*.48+4.5*tilt,4.5);camera.lookAt(0,y*.48,0)
  renderer.render(scene,camera)
  return true
}
Object.assign(window,{gadgetStudio:{ids:GADGET_CATALOG,render}})
