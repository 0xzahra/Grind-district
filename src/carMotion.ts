// Shared by the real 3D driver's seat and its regression tests. Metres,
// seconds and radians throughout; the HUD converts speed only for display.
export type CarMotion = { speed: number; steer: number; reverseFor: number; load: number }
export type CarTune = { top: number; acc: number; coast: number; grip: number; assisted?: boolean }

export function tuneCar(car: { top: number; acc: number }, circuit: boolean, assisted = false): CarTune {
  return {
    // In the compact city, use a street pace. The club circuit and cabs keep
    // their existing range; quicker owned cars remain quicker in either mode.
    top: (car.top / 3.6) * (circuit || assisted ? 0.42 : 0.30),
    acc: (car.acc / 100) * (circuit || assisted ? 6.8 : 5.5),
    coast: assisted ? 2.2 : circuit ? 2.8 : 3.7,
    // The circuit's safe-speed profile is based on 11 m/s². Small headroom
    // lets a player correct the racing line without wildly rapid turns.
    grip: assisted ? Infinity : circuit ? 12.5 : 9, assisted,
  }
}

const REVERSE_DELAY = 0.24

export function stepCarMotion(car: CarMotion, tune: CarTune, steer: number, pedal: number, wheelbase: number, dt: number, grass: boolean): void {
  let v = car.speed
  car.load = 0
  if (pedal >= -0.05) car.reverseFor = 0
  if (pedal > 0.05) {
    const want = tune.top * (grass ? 0.55 : 1) * Math.min(1, pedal * 1.1)
    if (v < (tune.assisted ? -0.3 : 0)) v = Math.min(0, v + 16 * dt)
    else if (v < want) {
      v = Math.min(want, v + tune.acc * (1 - (v / tune.top) * 0.55) * dt)
      car.load = pedal
    } else v = Math.max(want, v - (grass ? 9 : 3) * dt)
  } else if (pedal < -0.05) {
    if (tune.assisted) {
      // Existing city route follower's timed backing manoeuvre deliberately
      // reverses without a manual pedal hold. Keep that behaviour unchanged.
      v = v > 0.4 ? Math.max(0, v - 15 * -pedal * dt) : Math.max(5 * pedal, v - 4 * dt)
      car.reverseFor = 0
      if (v < 0) car.load = 0.4
    } else if (v > 0) {
      v = Math.max(0, v - 15 * -pedal * dt)
      car.reverseFor = 0
    } else {
      const previous = car.reverseFor
      car.reverseFor = Math.min(REVERSE_DELAY + dt, previous + dt)
      const reversing = Math.max(0, Math.min(dt, previous + dt - REVERSE_DELAY))
      v = Math.max(5 * pedal, v - 4 * reversing)
      if (v < 0) car.load = 0.4
    }
  } else {
    const drag = grass ? 6 : tune.coast
    v = Math.sign(v) * Math.max(0, Math.abs(v) - drag * dt)
  }
  car.speed = v

  // The old wheel lock got smaller with speed, but turn force still grew
  // approximately linearly. Keep the tight parking radius and limit side
  // force at normal speed: a_y = v² * tan(wheel angle) / wheelbase.
  const lock = Math.min(0.72 / (1 + Math.abs(v) / 9), Math.atan((grass ? tune.grip * 0.8 : tune.grip) * wheelbase / Math.max(0.01, v * v)))
  const eased = car.steer + (steer * lock - car.steer) * (1 - Math.exp(-7 * dt))
  car.steer = tune.assisted ? eased : Math.max(-lock, Math.min(lock, eased))
}

/** Indicate alignment with the racing line, including when stationary. */
export function raceDirection(heading: number, forwardX: number, forwardZ: number): string {
  const cos = Math.sin(heading) * forwardX + Math.cos(heading) * forwardZ
  return cos < -0.32 ? 'Wrong way' : ''
}
