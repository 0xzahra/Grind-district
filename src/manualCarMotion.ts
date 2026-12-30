// Manual driving only. The route follower, cab, auto-race and boat retain their existing physics.
export const REVERSE_HOLD = 0.24

/** Brake until stationary, then require a short continuous hold before backing up. */
export function manualBrake(speed: number, held: number, pedal: number, dt: number): { speed: number; held: number } {
  const brake = Math.max(0, Math.min(1, -pedal))
  if (brake <= 0.05) return { speed, held: 0 }
  // Account for the portion of the step actually spent braking so the hold is frame-rate independent.
  const brakingTime = speed > 0 ? Math.min(dt, speed / (15 * brake)) : 0
  const remaining = Math.max(0, dt - brakingTime)
  const stopped = speed > 0 ? Math.max(0, speed - 15 * brake * brakingTime) : speed
  const before = speed > 0 ? 0 : held
  const reverseTime = Math.max(0, Math.min(remaining, before + remaining - REVERSE_HOLD))
  return {
    speed: stopped > 0 ? stopped : Math.min(0, Math.max(-5 * brake, stopped - 4 * reverseTime)),
    held: stopped > 0 ? 0 : Math.min(REVERSE_HOLD, before + remaining),
  }
}

/** Keep parking manoeuvres tight, but bound the implied sideways acceleration at speed. */
export function manualSteer(speed: number, previous: number, input: number, wheelbase: number, dt: number, circuit: boolean, grass: boolean): number {
  const grip = (circuit ? 12.5 : 9) * (grass ? 0.8 : 1)
  const lock = Math.min(0.72 / (1 + Math.abs(speed) / 9), Math.atan(grip * wheelbase / Math.max(0.01, speed * speed)))
  const target = Math.max(-1, Math.min(1, input)) * lock
  const eased = previous + (target - previous) * (1 - Math.exp(-(circuit ? 12 : 7) * dt))
  return Math.max(-lock, Math.min(lock, eased))
}
