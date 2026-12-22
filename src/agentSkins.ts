// Original, distinctly robotic humanoid forms for registered agents only.
// Inspired by soft-covered home robots and articulated industrial humanoids;
// no real manufacturer branding or model files. All geometry is shared.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export const AGENT_SKINS = [
  {id:'haven',name:'Haven',detail:'Ivory soft-shell · emerald joints',shell:0xd6d9cb,accent:0x15513e,joint:0x253930,visor:0x112019,light:0x94eac8,rough:.88,metal:.08},
  {id:'forge',name:'Forge',detail:'Titanium plates · champagne accents',shell:0x929da1,accent:0xc4a36e,joint:0x292d32,visor:0x10161d,light:0xf0c987,rough:.38,metal:.65},
  {id:'stride',name:'Stride',detail:'Emerald armour · graphite frame',shell:0x1d6758,accent:0xced4c9,joint:0x202b30,visor:0x071b20,light:0x5de3d6,rough:.52,metal:.45},
] as const
export type AgentSkinId = typeof AGENT_SKINS[number]['id']
const preference='gd.agentSkin.v1'
export function validAgentSkin(id:unknown): id is AgentSkinId { return AGENT_SKINS.some(s=>s.id===id) }
export function agentSkinFor(key:string):AgentSkinId {
  let h=2166136261;for(const c of key)h=Math.imul(h^c.charCodeAt(0),16777619)
  return AGENT_SKINS[(h>>>0)%AGENT_SKINS.length]!.id
}
export function chosenAgentSkin():AgentSkinId {try{const v=localStorage.getItem(preference);if(validAgentSkin(v))return v}catch{/* private mode */}return 'haven'}
export function chooseAgentSkin(id:AgentSkinId){if(!validAgentSkin(id))return;try{localStorage.setItem(preference,id)}catch{/* private mode */}window.dispatchEvent(new Event('gd-agent'))}
const sphere = new THREE.SphereGeometry(1,12,8)
const capsule = new THREE.CapsuleGeometry(.5,.5,3,10)
const rounded = new RoundedBoxGeometry(1,1,1,2,.16)
const materialSets=new Map<AgentSkinId,THREE.MeshStandardMaterial[]>()
function materials(id:AgentSkinId){
 let m=materialSets.get(id);if(m)return m
 const t=AGENT_SKINS.find(s=>s.id===id)!
 m=[new THREE.MeshStandardMaterial({color:t.shell,roughness:t.rough,metalness:t.metal}),new THREE.MeshStandardMaterial({color:t.accent,roughness:.5,metalness:.25}),new THREE.MeshStandardMaterial({color:t.joint,roughness:.72,metalness:.3}),new THREE.MeshStandardMaterial({color:t.visor,roughness:.22,metalness:.25}),new THREE.MeshStandardMaterial({color:t.light,emissive:t.light,emissiveIntensity:.6,roughness:.45})]
 materialSets.set(id,m);return m
}
export function humanoidAgent(id:AgentSkinId){
 const skin=validAgentSkin(id)?id:'haven',m=materials(skin),root=new THREE.Group()
 root.name='Humanoid agent · '+skin;root.userData.agentSkin=skin
 const joint=(parent:THREE.Group,x:number,y:number,z:number)=>{const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g}
 const shape=(parent:THREE.Group,geo:THREE.BufferGeometry,mat:number,x:number,y:number,z:number,sx:number,sy:number,sz:number)=>{
   const mesh=new THREE.Mesh(geo,m[mat]!);mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);mesh.userData.camPass=true;parent.add(mesh);return mesh
 }
 const torso=joint(root,0,1.23,0),haven=skin==='haven',forge=skin==='forge'
 // Human proportions, soft shoulder shell, slim waist, compact backpack plate.
 shape(torso,haven?sphere:rounded,0,0,.14,0,haven?.205:forge?.40:.345,haven?.245:.45,haven?.132:.25)
 shape(torso,sphere,1,0,-.12,0,.154,.13,.115)
 shape(torso,haven?sphere:rounded,0,0,-.23,0,haven?.15:.28,haven?.10:.2,haven?.12:.23)
 shape(torso,haven?sphere:rounded,1,0,.10,haven?.120:.129,haven?.10:.22,haven?.075:.17,.038)
 shape(torso,rounded,4,0,.152,.151,.044,.014,.012)
 if(forge)shape(torso,rounded,1,0,.08,-.13,.29,.29,.08)
 // Smooth, faceless helmet with a smoked visor rather than a human face.
 shape(torso,capsule,2,0,.39,0,.08,.1,.08)
 const head=joint(torso,0,.51,0)
 shape(head,sphere,0,0,0,0,haven?.137:.142,haven?.18:.165,.13)
 shape(head,sphere,3,0,.020,.108,.126,.069,.049)
 shape(head,rounded,4,-.045,.027,.151,.035,.012,.009)
 shape(head,rounded,4,.045,.027,.151,.035,.012,.009)
 if(!haven) {shape(head,sphere,1,-.137,0,0,.022,.068,.065);shape(head,sphere,1,.137,0,0,.022,.068,.065)}
 const arms:THREE.Group[]=[],elbows:THREE.Group[]=[],legs:THREE.Group[]=[],knees:THREE.Group[]=[]
 for(const side of [-1,1]){
  const shoulder=joint(torso,side*.235,.25,0);arms.push(shoulder);shoulder.rotation.z=side*.12
  shape(shoulder,sphere,2,0,0,0,.071,.072,.071)
  shape(shoulder,capsule,0,0,-.125,0,.13,.185,.125)
  const elbow=joint(shoulder,0,-.25,0);elbows.push(elbow)
  shape(elbow,sphere,2,0,0,0,.049,.049,.05)
  shape(elbow,capsule,0,0,-.116,0,.11,.17,.107)
  shape(elbow,rounded,1,0,-.236,0,.086,.075,.068)
  for(let f=0;f<3;f++)shape(elbow,capsule,2,(f-1)*.027,-.292,.012,.019,.046,.022)
  shape(elbow,sphere,2,-side*.045,-.246,.015,.019,.041,.024)
  const hip=joint(root,side*.09,1.015,0);legs.push(hip)
  shape(hip,sphere,2,0,0,0,.073,.07,.075)
  shape(hip,capsule,0,0,-.19,0,.15,.29,.158)
  const knee=joint(hip,0,-.43,0);knees.push(knee)
  shape(knee,sphere,2,0,0,0,.069,.069,.069)
  shape(knee,capsule,0,0,-.18,0,.135,.265,.140)
  shape(knee,rounded,1,0,-.414,.047,.145,.13,.23)
 }
 let time=0
 function animate(dt:number,speed:number){
  time+=Math.min(.05,dt)*(speed>.06?Math.min(11,3+speed*3):1.6)
  const stride=Math.min(.50,speed*.33)
  for(let j=0;j<2;j++){const phase=time+j*Math.PI,s=Math.sin(phase);legs[j]!.rotation.x=s*stride;knees[j]!.rotation.x=Math.max(0,-s)*stride*.86;arms[j]!.rotation.x=-s*stride*.65+Math.sin(time*.42)*.025;elbows[j]!.rotation.x=-.16-Math.max(0,s)*stride*.25}
  torso.position.y=1.23+Math.abs(Math.sin(time))*stride*.035;head.rotation.y=Math.sin(time*.29)*.06
 }
 return {root,animate,skin}
}
