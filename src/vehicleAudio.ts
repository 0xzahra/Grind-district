// One smooth, barely audible note instead of stacked saw/square waves.
// These helpers affect only vehicle sound, not honks, alerts, voices or music.
const unit = (value: number) => Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0

export function motorCue(kind: 'car' | 'boat', cab: boolean, speed: number, load: number, cityVolume: number) {
  const s = unit(speed)
  // No looping motor at idle. Ease it in with movement, not just throttle.
  const roll = unit((s - 0.025) / 0.975)
  const peak = kind === 'boat' ? 0.009 : cab ? 0.002 : 0.005
  return {
    hz: kind === 'boat' ? 42 + 38 * s : 50 + 50 * s,
    gain: load > 0 ? roll * (0.65 + 0.35 * unit(load)) * peak * unit(cityVolume) : 0,
  }
}

// Keep a hint of traffic without drowning conversation or the wider city.
export function vehicleBed(near: number, recorded: boolean) {
  return (0.07 + 0.03 * unit(near)) * (recorded ? 0.18 : 1)
}
export function vehiclePassing(recorded: boolean) {
  return recorded ? 0.06 : 0.12
}
export function recordedVehicleBed(near: number, night: number) {
  return (0.10 + 0.055 * unit(near)) * (1 - 0.45 * unit(night))
}
