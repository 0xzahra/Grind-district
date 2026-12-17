// A guide inside the running city. No second canvas, imitation map, reward or timer.
// Movement is read after collisions; turning is based on actual user input, not camera easing.
export type TourHooks = {
  touch: boolean
  x: number; z: number
  openMap: () => void
  openLesson: () => void
  finish: () => void
}

export function startCityTour({ touch, x, z, openMap, openLesson, finish }: TourHooks) {
  const panel = document.createElement('section')
  panel.id = 'city-guide'
  panel.setAttribute('aria-label', 'City tour with Zahra')
  panel.innerHTML = '<div aria-live="polite" aria-atomic="true"><small></small><strong></strong><p></p></div>' +
    '<button type="button" aria-label="End tour and keep exploring" title="End tour">×</button>' +
    '<footer><button type="button">Back</button><button type="button">First lesson</button><button type="button">Next</button></footer>'
  const [close, back, lesson, next] = Array.from(panel.querySelectorAll('button'))
  const steps = [
    ['Take a few steps', touch ? 'Drag the stick to walk. Let go to stop.' : 'Walk with W A S D. Hold Shift to run.', 'Next'],
    ['Turn towards Campus', touch ? 'Swipe across the street to look around. Find the gold beacon.' : 'Drag across the street to turn the camera. Find the gold beacon.', 'Next'],
    ['Find a place', 'Open the city map and choose Campus. You can also walk north along the main road.', 'Open map'],
    ['Explore Campus', touch ? 'At a door, tap the green action button to enter. Try a lesson or keep exploring.' : 'At a door, press E to enter. Try a lesson or keep exploring.', 'Explore'],
  ]
  let i = 0, drag = 0, ox = x, oz = z, live = true
  const paint = () => {
    const [title, hint, action] = steps[i]!
    panel.querySelector('small')!.textContent = 'ZAHRA  ·  CITY TOUR   ' + (i + 1) + ' / ' + steps.length
    panel.querySelector('strong')!.textContent = title
    panel.querySelector('p')!.textContent = hint
    back.disabled = i === 0
    next.textContent = action
    panel.dataset.step = String(i + 1)
  }
  const remove = () => {
    if (!live) return
    live = false
    document.body.classList.remove('city-guided')
    panel.remove()
    finish()
  }
  back.onclick = () => { if (i > 0) { i--; drag = 0; paint() } }
  close.onclick = remove
  lesson.onclick = () => { remove(); openLesson() }
  next.onclick = () => {
    if (i === 2) return openMap()
    if (i === 3) return remove()
    i++; paint()
  }
  document.body.classList.add('city-guided')
  document.body.append(panel)
  paint()
  return {
    stop: remove,
    observe(px: number, pz: number, lookX: number, lookY: number, atCampus: boolean) {
      if (!live) return
      if (i === 0 && Math.hypot(px - ox, pz - oz) > 0.55) { i = 1; paint() }
      else if (i === 1 && (drag += Math.abs(lookX) + Math.abs(lookY)) >= 20) { i = 2; paint() }
      else if (i === 2 && atCampus) { i = 3; paint() }
      if (i !== 0) { ox = px; oz = pz }
    },
  }
}
