// Auto-drive (src/drive.ts): a route around buildings, and an autopilot that follows it to the door.
import { planRoute, followRoute, nearestRoad, onRoad, type P } from '../src/drive.ts'
import { raceDirection, stepCarMotion, tuneCar, type CarMotion } from '../src/carMotion.ts'
import { type Obstacle, steerAround, resolveCollision, PLAYER_R } from '../src/physics.ts'

let pass = 0, fail = 0
const check = (c: boolean, m: string) => { if (c) pass++; else { fail++; console.log('  FAIL', m) } }

// The starting line runs into the round kiosk. A held stick should carry a
// player past it on both a slow and a fast screen without tunnelling.
for (const dt of [1 / 60, 0.15]) {
  const kiosk: Obstacle[] = [{ kind: 'circle', x: 0, z: 0, r: 2.7 }]
  const pos = { x: 0, z: 8 }, vel = { x: 0, z: 0 }
  let nearest = Infinity
  for (let t = 0; t < 3; t += dt) {
    const rate = 1 - Math.exp(-10 * dt)
    vel.x -= vel.x * rate
    vel.z += (-7.2 - vel.z) * rate
    steerAround(pos, vel, kiosk)
    const steps = Math.ceil(Math.hypot(vel.x, vel.z) * dt / 0.2)
    for (let n = 0; n < steps; n++) {
      pos.x += vel.x * dt / steps
      pos.z += vel.z * dt / steps
      resolveCollision(pos, vel, kiosk, PLAYER_R)
      nearest = Math.min(nearest, Math.hypot(pos.x, pos.z))
    }
  }
  check(nearest >= 2.7 + PLAYER_R - 1e-6, 'shoes clear the kiosk')
  check(pos.z < -3, 'forward motion continues around the kiosk')
}

// A wall between start and goal with gaps at both ends, and a round fountain.
const obs: Obstacle[] = [
  { kind: 'box', x: 0, z: 0, hx: 30, hz: 2 },
  { kind: 'circle', x: -20, z: 20, r: 4 },
]
const from: P = { x: 0, z: -20 }, to: P = { x: 0, z: 20 }
const path = planRoute(from, to, obs, 62)
check(!!path && path.length >= 3, `a route exists and bends round the wall (${path?.length} points)`)
const hits = (p: P) => obs.some((o) => o.kind === 'circle' ? Math.hypot(p.x - o.x, p.z - o.z) < o.r + 0.9 : Math.abs(p.x - o.x) < o.hx + 0.9 && Math.abs(p.z - o.z) < o.hz + 0.9)
let clear = true
for (let i = 0; path && i < path.length - 1; i++) for (let k = 0; k <= 20; k++) { const a = path[i]!, b = path[i + 1]!; if (hits({ x: a.x + (b.x - a.x) * k / 20, z: a.z + (b.z - a.z) * k / 20 })) clear = false }
check(clear, 'the route never runs through the wall or the fountain')
check(planRoute(from, to, [{ kind: 'box', x: 0, z: 0, hx: 80, hz: 2 }], 62) === null, 'no route when a wall closes the whole city')

// Drive it with the same car model as ride.ts (bicycle steering, throttle and brakes from the stick).
let x = from.x, z = from.z, heading = 0, vf = 0, steer = 0
const top = 14, acc = 4, wb = 2.6
let done = false, t = 0
for (; t < 90 && !done && path; t += 1 / 60) {
  const r = followRoute(path, { x, z, heading, speed: vf }, top)
  done = r.done
  const dt = 1 / 60
  if (r.y > 0.05) vf = Math.min(top * r.y, vf + acc * dt)
  else if (r.y < -0.05) vf = vf > 0.4 ? Math.max(0, vf - 15 * -r.y * dt) : Math.max(-5 * -r.y, vf - 4 * dt)
  else vf = Math.abs(vf) < 2.2 * dt ? 0 : vf - Math.sign(vf) * 2.2 * dt
  const lock = 0.72 / (1 + Math.abs(vf) / 9)
  steer += (r.x * lock - steer) * (1 - Math.exp(-7 * dt))
  heading -= (vf / wb) * Math.tan(steer) * dt
  x += Math.sin(heading) * vf * dt; z += Math.cos(heading) * vf * dt
  if (hits({ x, z })) { check(false, `drove into an obstacle at ${x.toFixed(1)}, ${z.toFixed(1)}`); break }
}
check(done, `the autopilot stops at the destination (t=${t.toFixed(1)} s)`)
check(Math.hypot(x - to.x, z - to.z) < 3.5, `it stops at the door (${Math.hypot(x - to.x, z - to.z).toFixed(1)} m away)`)
// In the real city: from the plaza to Campus the route keeps to the streets (the ring, then the north arm).
const kerb = nearestRoad({ x: 2, z: 5 })
check(onRoad(kerb.x, kerb.z), `a cab pulls up on a road (${kerb.x.toFixed(1)}, ${kerb.z.toFixed(1)})`)
const campus = planRoute(kerb, { x: 0, z: -40 }, [{ kind: 'box', x: 0, z: -48, hx: 8, hz: 5.5 }], 61)
let onLen = 0, allLen = 0
for (let i = 0; campus && i < campus.length - 1; i++) for (let k = 0; k < 20; k++) {
  const a = campus[i]!, b = campus[i + 1]!, l = Math.hypot(b.x - a.x, b.z - a.z) / 20
  const x = a.x + (b.x - a.x) * (k + 0.5) / 20, z = a.z + (b.z - a.z) * (k + 0.5) / 20
  allLen += l; if (onRoad(x, z, 1)) onLen += l
}
check(!!campus && onLen / allLen > 0.8, `the Campus route keeps to roads (${Math.round((onLen / Math.max(1, allLen)) * 100)}% on road)`)
// Driver response at varying frame intervals, including the mobile 20–30 fps range.
const car = { top: 150, acc: 95 }
const street = tuneCar(car,false,false), circuit = tuneCar(car,true,false)
check(Math.abs(street.top * 3.6 - 45)<1e-6 && Math.abs(circuit.top * 3.6 - 63)<1e-6, 'club car uses city pace; circuit pace unchanged')
check(tuneCar({top:205,acc:140},false,false).top > street.top, 'owned supercar still has higher street speed')
check(raceDirection(Math.PI,0,1)==='Wrong way' && raceDirection(0,0,1)==='', 'direction cue follows track tangent')
const pace: number[] = []
for(const dt of [1/120,1/60,1/30,1/20]) {
  const fresh = (v=0): CarMotion => ({ speed:v, steer:0, reverseFor:0, load:0 })
  const run = (m:CarMotion,x:number,y:number,seconds:number,grass=false) => {
    for(let t=0;t<seconds-1e-10;t+=dt) stepCarMotion(m,street,x,y,wb,Math.min(dt,seconds-t),grass)
  }
  const braking=fresh()
  run(braking,0,-1,.15)
  check(braking.speed===0, `a quick brake tap does not back up at ${dt}`)
  run(braking,0,-1,.50)
  check(braking.speed<-.5 && braking.speed>=-5, `an intentional hold reverses at ${dt}`)
  const roll=fresh()
  run(roll,0,1,2)
  pace.push(roll.speed)
  check(roll.speed * 3.6 > 28 && roll.speed * 3.6 < 33, `smooth initial acceleration at ${dt}`)
  run(roll,0,0,2)
  check(roll.speed < 1.1 && roll.speed >= 0, `releasing the pedal slows without reversing at ${dt}`)
  run(roll,0,0,1)
  check(roll.speed===0, `coasting comes to rest at ${dt}`)
  const left=fresh(12), right=fresh(12)
  run(left,-1,1,.25); run(right,1,1,.25)
  check(left.steer < -0.1 && right.steer > 0.1 && Math.abs(left.steer+right.steer)<1e-8, `mirrored turning at ${dt}`)
  check(right.speed**2 * Math.tan(right.steer)/wb <= street.grip + 1e-8,`street steering is speed-limited at ${dt}`)
}
check(Math.max(...pace)-Math.min(...pace)<.1,'nearly identical acceleration across frame rates')
// The new manual curve is not used by a cab or established map route.
const assisted=tuneCar(car,false,true)
const actual:CarMotion={speed:0,steer:0,reverseFor:0,load:0}
let oldSpeed=0, oldSteer=0
for(let i=0;i<480;i++) {
  const d=i%2 ? 1/60 : 1/30, x=Math.sin(i*0.05), y=i<90 ? 1 : i<150 ? 0.3 : i<230 ? -1 : i<270 ? 0 : 0.55
  if(y>0.05) {
    const want=assisted.top*Math.min(1,y*1.1)
    if(oldSpeed < -0.3) oldSpeed=Math.min(0,oldSpeed+16*d)
    else if(oldSpeed<want) oldSpeed=Math.min(want,oldSpeed+assisted.acc*(1-(oldSpeed/assisted.top)*0.55)*d)
    else oldSpeed=Math.max(want,oldSpeed-3*d)
  } else if(y < -0.05) oldSpeed=oldSpeed>0.4 ? Math.max(0,oldSpeed+15*y*d) : Math.max(5*y,oldSpeed-4*d)
  else oldSpeed=Math.abs(oldSpeed)<2.2*d ? 0 : oldSpeed-Math.sign(oldSpeed)*2.2*d
  oldSteer+=(x*(0.72/(1+Math.abs(oldSpeed)/9))-oldSteer)*(1-Math.exp(-7*d))
  stepCarMotion(actual,assisted,x,y,wb,d,false)
  if(Math.abs(actual.speed-oldSpeed)>1e-9 || Math.abs(actual.steer-oldSteer)>1e-9) break
  if(i===479) check(true,'map auto-drive and cab throttle, brake and steering control law is unchanged')
}
check(Math.abs(actual.speed-oldSpeed)<1e-9&&Math.abs(actual.steer-oldSteer)<1e-9,'assisted controls match the prior response at every tested step')
console.log(fail ? `drive: ${pass} passed, ${fail} failed` : `drive: ${pass} passed, 0 failed`)
if (fail) process.exit(1)
