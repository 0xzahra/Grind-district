import * as THREE from 'three'

type Desk = readonly [number, number, number?]
type Part = { x:number; y:number; z:number; w:number; h:number; d:number; finish:'body'|'key'|'metal'|'light' }

/** Desktop equipment stays inside each existing 2 × .9 m desk, clear of chairs and aisles. */
export function workstationParts(desks: readonly Desk[]): Part[] {
  const parts: Part[] = []
  for (const [x,z] of desks) {
    const put = (finish:Part['finish'], dx:number, y:number, dz:number, w:number, h:number, d:number) =>
      parts.push({finish,x:x+dx,y,z:z+dz,w,h,d})
    // The keyboard is a real layered object, not a flat label on the desk.
    put('body',-.12,.764,.20,.46,.028,.166)
    for (let row=0; row<4; row++) for (let col=0; col<14; col++)
      put('key',-.12+(col-6.5)*.030, .785, .20+(row-1.5)*.035, .026,.014,.028)
    put('metal',.34,.780,.20,.012,.012,.036) // mouse wheel
    // Compact dock and connected leads behind the monitors, never on the floor.
    put('body',.78,.777,-.25,.25,.05,.14)
    for (const dx of [.71,.76,.81]) put('metal',dx,.781,-.176,.031,.018,.012)
    put('light',.88,.781,-.176,.016,.012,.012)
    put('body',.78,.756,-.355,.018,.012,.08)
    put('body',.40,.756,-.39,.76,.012,.016)
    put('body',.04,.756,-.32,.016,.012,.14)
  }
  return parts
}

/** One instanced draw per finish for the entire floor. Existing screen and interaction logic is unchanged. */
export function fitWorkstationTech(room: THREE.Group, desks: readonly Desk[]): void {
  const parts = workstationParts(desks)
  const materials = {
    body: new THREE.MeshStandardMaterial({color:0x24332e,roughness:.73}),
    key: new THREE.MeshStandardMaterial({color:0x65766d,roughness:.84}),
    metal: new THREE.MeshStandardMaterial({color:0xb2bcb4,roughness:.4,metalness:.55}),
    light: new THREE.MeshBasicMaterial({color:0x79e5a4}),
  }
  const geo = new THREE.BoxGeometry(1,1,1), matrix = new THREE.Matrix4()
  for (const finish of Object.keys(materials) as Array<keyof typeof materials>) {
    const batch = parts.filter(p=>p.finish===finish)
    if (!batch.length) continue
    const mesh = new THREE.InstancedMesh(geo, materials[finish], batch.length)
    mesh.name = 'Trading workstation ' + finish
    batch.forEach((p,i)=>{matrix.makeScale(p.w,p.h,p.d).setPosition(p.x,p.y,p.z);mesh.setMatrixAt(i,matrix)})
    mesh.receiveShadow = finish !== 'light'
    mesh.computeBoundingSphere()
    room.add(mesh)
  }
}
