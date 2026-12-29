// Sculpted rides and habitat details. Bake each rigid assembly into one vertex-coloured mesh;
// animated mounts/cabins share a template, and the existing boarding/seat paths stay authoritative.
import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

type V = [number, number, number]
const ivory = 0xf2e6cc, stone = 0xc8b48e, emerald = 0x195142, brass = 0xc9a96a, bronze = 0x715039, ink = 0x36302b
const mat = () => new T.MeshStandardMaterial({ vertexColors: true, roughness: .65, metalness: .14 })
class Sculpture {
  parts: T.BufferGeometry[] = []
  shape(geo:T.BufferGeometry, color:number, at:V, scale:V=[1,1,1], rot:V=[0,0,0]) {
    const g=geo.index?geo.toNonIndexed():geo
    if(g!==geo)geo.dispose()
    for(const key of Object.keys(g.attributes))if(key!=='position'&&key!=='normal')g.deleteAttribute(key)
    g.clearGroups();const v=new T.Color(color), n=g.getAttribute('position').count, c=new Float32Array(3*n)
    for(let i=0;i<n;i++){c[i*3]=v.r;c[i*3+1]=v.g;c[i*3+2]=v.b}
    g.setAttribute('color',new T.BufferAttribute(c,3))
    g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(...at),new T.Quaternion().setFromEuler(new T.Euler(...rot)),new T.Vector3(...scale)))
    this.parts.push(g)
  }
  egg(col:number,at:V,size:V,rz=0) {this.shape(new T.SphereGeometry(1,10,7),col,at,size,[0,0,rz])}
  box(col:number,at:V,size:V,rot:V=[0,0,0]) {this.shape(new T.BoxGeometry(1,1,1),col,at,size,rot)}
  rod(col:number,a:V,b:V,start:number,end=start) {
    const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A)
    if(d.lengthSq()<1e-8)return
    const geo=new T.CylinderGeometry(end,start,d.length(),7).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0), d.normalize()))
    this.shape(geo,col,A.lerp(B,.5).toArray())
  }
  disk(col:number,at:V,r:number,h:number,r2=r,segments=32) {
    this.shape(new T.CylinderGeometry(r,r2,h,segments),col,at)
  }
  finish(name:string) {
    const geo=mergeGeometries(this.parts)!
    for(const p of this.parts)p.dispose()
    const out=new T.Mesh(geo,mat());out.name=name;out.castShadow=true;out.receiveShadow=true
    return out
  }
}
export function paintedHorse(dapple:boolean) {
  const s=new Sculpture(), coat=dapple?0xc99f6d:0xe9dfcb, mane=dapple?0x4b332d:0x695241
  s.egg(coat,[0,0,0],[.58,.29,.21]);s.egg(coat,[-.34,-.01,0],[.33,.29,.23])
  s.egg(coat,[.4,.22,0],[.22,.44,.17],-.48);s.egg(coat,[.62,.54,0],[.25,.17,.14],-.32)
  s.egg(coat,[.82,.49,0],[.16,.105,.105],-.3);s.egg(mane,[.36,.44,0],[.10,.29,.14],-.48)
  s.egg(mane,[-.62,-.15,0],[.13,.37,.11],-.5);s.egg(mane,[-.73,-.41,0],[.09,.21,.07],-.24)
  for(const z of [-.085,.085]){
    s.rod(coat,[.56,.64,z],[.50,.83,z*1.19],.055,.004);s.egg(ink,[.72,.585,z*1.48],[.027,.031,.012]);s.egg(ink,[.90,.51,z],[.018,.013,.009])
  }
  // A pair of carved, bent forelegs and swept hind legs, with visible fetlocks and hooves.
  for(const z of [-.145,.145]){
    const lead=z>0?.1:-.1
    for(const front of [true,false]){
      const root:V=[front?.34:-.35,-.12,z],knee:V=[(front?.58:-.23)+lead,-.40,z],ankle:V=[(front?.45:-.58)+lead,front?-.59:-.58,z]
      s.rod(coat,root,knee,.105,.073);s.egg(coat,knee,[.082,.086,.077]);s.rod(coat,knee,ankle,.061,.040)
      s.egg(ink,[ankle[0]+.027,ankle[1]-.022,z],[.085,.048,.060],.1)
    }
  }
  s.egg(emerald,[-.045,.19,0],[.31,.16,.23]);s.egg(brass,[-.05,.25,0],[.29,.08,.235]);s.egg(bronze,[-.055,.29,0],[.24,.083,.21])
  s.rod(brass,[0,-.95,0],[0,2.48,0],.035);return s.finish('Carved carousel horse')
}
export function canopyCrown() {
  const s=new Sculpture(), n=24
  for(let k=0;k<n;k++){
    const a=k*Math.PI*2/n,step=Math.PI*2/n
    s.shape(new T.ConeGeometry(7,2.4,2,1,true,a,step),k%2===0?ivory:emerald,[0,5.6,0])
    const ax=Math.sin(a),az=Math.cos(a)
    s.rod(brass,[ax*.22,6.78,az*.22],[ax*6.98,4.42,az*6.98],.022)
    const mid=a+step/2,c=Math.cos(mid),sn=Math.sin(mid)
    // Edge pilasters, raised ballroom panels and opal cabochons.
    s.box(k%2===0?emerald:0x284f45,[sn*6.92,4.22,c*6.92],[1.77,.40,.095],[0,mid,0])
    s.egg(brass,[sn*7.02,4.21,c*7.02],[.095,.12,.095])
    s.egg(ivory,[sn*7.045,4.22,c*7.045],[.072,.081,.072])
  }
  s.disk(brass,[0,4.02,0],7.06,.095,7.02,48);s.disk(ivory,[0,6.72,0],.49,.17,.68)
  s.egg(brass,[0,7.03,0],[.18,.29,.18]);s.disk(brass,[0,.53,0],6.17,.045,6.19,40)
  return s.finish('Emerald and ivory carousel crown')
}
// Capsule body, windows held by brass mullions, cream roof, door moulding and a real bench.
export function wheelCabin(paint:number) {
  const s=new Sculpture()
  s.disk(paint,[0,-1.98,0],1.02,.6,.88,16);s.disk(brass,[0,-1.68,0],1.025,.07,1.025,16)
  s.disk(ivory,[0,-.64,0],1.02,.25,1.12,16);s.disk(paint,[0,-.46,0],.46,.15,1.04,16)
  s.rod(bronze,[0,-.45,0],[0,0,0],.065);s.rod(brass,[-1.3,0,0],[1.3,0,0],.053)
  for(let j=0;j<8;j++){const a=j*Math.PI/4+.20;s.rod(brass,[.96*Math.cos(a),-1.67,.96*Math.sin(a)],[.96*Math.cos(a),-.75,.96*Math.sin(a)],.033)}
  for(const x of [-.5,.5]){s.box(0x456659,[x,-1.59,0],[.42,.15,1.15]);s.box(0x456659,[x*1.4,-1.36,0],[.10,.45,1.14])}
  return s.finish('Observation cabin')
}
export function wheelLattice(r:number,n:number) {
  const s=new Sculpture(),p=(x:number,a:number,rr:number):V=>[x,-Math.cos(a)*rr,Math.sin(a)*rr]
  for(const x of [-1.2,1.2]) {
    const rim=new T.TorusGeometry(r,.14,6,64);rim.rotateY(Math.PI/2);s.shape(rim,ivory,[x,0,0])
    const inner=new T.TorusGeometry(r-.72,.075,6,64);inner.rotateY(Math.PI/2);s.shape(inner,brass,[x,0,0])
    for(let j=0;j<n;j++){const a=j*2*Math.PI/n;s.rod(ivory,p(x,a,.72),p(x,a,r),.055);s.rod(emerald,p(x,a,r-.72),p(x,a+Math.PI/n,r),.063);s.rod(emerald,p(x,a+Math.PI/n,r),p(x,a+2*Math.PI/n,r-.72),.063)}
  }
  for(let j=0;j<n;j++){const a=j*2*Math.PI/n;s.rod(bronze,p(-1.2,a,r-.35),p(1.2,a,r-.35),.055)}
  return s.finish('Twin trussed rims')
}
// Roof centres are measured against the actual species mesh, not generic human height.
export const HABITAT_SHELTERS = [{x:-272,z:124.3,w:4.6,d:2.8,roofY:6.55}, {x:-248,z:106.5,w:4.5,d:3.0,roofY:4.65}] as const
export function habitatFurnishings() {
  const s=new Sculpture()
  const pavilion=(x:number,z:number,w:number,d:number,roofY:number)=>{
    for(const sx of [-1,1])for(const sz of [-1,1]){
      const X=x+sx*(w/2-.24),Z=z+sz*(d/2-.24)
      s.box(stone,[X,.26,Z],[.55,.52,.55]);s.rod(emerald,[X,.44,Z],[X,roofY-.01,Z],.135,.10)
    }
    s.box(emerald,[x,roofY,z],[w+.42,.21,d+.55]);s.box(brass,[x,roofY+.13,z],[w+.49,.08,d+.59])
    for(let j=0;j<9;j++)s.box(ivory,[x+(j/8-.5)*w,roofY+.22,z],[w*.079,.13,d+.54])
  }
  // Shaded overlooks on the enclosure side, clear of the central safari track.
  for(const {x,z,w,d,roofY} of HABITAT_SHELTERS) pavilion(x,z,w,d,roofY)
  // Broken rock outcrops and reed/grass margins; every permanent detail shares this one draw.
  let seed=17;const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  for(const [x,z,sx,sz,count,wet] of ([[-295,109,5,4,32,0],[-269,120,4,3,25,0],[-231,117.6,7.3,5.8,40,1],[-237,141.5,9.9,6.4,45,1],[-287,145,5.8,2.3,27,0],[-202.5,196,3.6,4.2,20,1],[-185,186,2.9,2.9,18,1],[-167.5,200,2.5,2.4,17,0]] as const)){
    for(let j=0;j<count;j++){
      const a=rand()*Math.PI*2,r=.94+rand()*.14,X=x+Math.cos(a)*r*sx,Z=z+Math.sin(a)*r*sz
      if(j%4===0){s.shape(new T.IcosahedronGeometry(1,0),j%8===0?0xad9674:0x8b795f,[X,.09,Z],[.24+rand()*.28,.13+rand()*.22,.21+rand()*.35],[0,rand()*3,.15]);continue}
      for(let leaf=0;leaf<3;leaf++){const l=rand()*6.28,h=(wet?.4:.23)+rand()*.44; s.rod(leaf===1?0x778c4e:0x4d704d,[X,.03,Z],[X+Math.cos(l)*.15,h,Z+Math.sin(l)*.15],.035,.004)}
      if(wet&&j%3===0)s.rod(0x826f49,[X,.48,Z],[X+.01,.73,Z+.04],.028)
    }
  }
  // Carved limestone and bronze thresholds frame the existing GRIND ZOO sign, with a clear span at tram height.
  for(const z of [127.9,134.1]){s.box(stone,[-217,.3,z],[1.22,.6,1.2]);s.box(ivory,[-217,2.44,z],[.84,3.88,.85]);s.box(brass,[-217,4.28,z],[1.12,.14,1.09]);s.box(stone,[-217,4.43,z],[1.28,.21,1.22])}
  s.box(emerald,[-217,4.86,131],[1, .72,7.4]);s.box(brass,[-217,5.27,131],[1.13,.11,7.63])
  return s.finish('Zoo overlooks and planted habitat edges')
}

export type SafariHabit = 'browse' | 'graze' | 'wade' | 'stalk' | 'watch'
/** The front/hind pairs do not trot in unison. Four-beat walks and a separate bird stride
 *  keep a planted stance longer than the swing. When stopped the knees ease back to rest. */
export function poseSafariGait(legs:T.Object3D[],phase:number,effort:number,habit:SafariHabit,dt:number) {
  const pace=habit==='browse'?.14:habit==='wade'?.19:.26
  const amp=habit==='wade'?.21:habit==='stalk'?.31:.36
  const smooth=1-Math.exp(-Math.max(0,dt)*13)
  for(let j=0;j<legs.length;j++){
    const limb=legs[j]!, offset=legs.length===2?j*.5:[0,.5,pace,.5+pace][j%4]!
    const u=((phase/(2*Math.PI)+offset)%1+1)%1
    const swing=u<.62?0:Math.sin(Math.PI*(u-.62)/.38)
    const drive=u<.62?Math.cos(Math.PI*u/.62):-Math.cos(Math.PI*(u-.62)/.38)
    limb.rotation.x+=(drive*amp*effort-limb.rotation.x)*smooth
    const knee=limb.userData.knee as T.Object3D|undefined
    if(knee)knee.rotation.x+=((limb.userData.front?.46:.36)*swing*effort-knee.rotation.x)*smooth
  }
}
