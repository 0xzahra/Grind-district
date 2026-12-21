import './studioArrival.css'

export const STUDIO_ARRIVAL_MS = 3350
export const MOBILE_STUDIO_ARRIVAL_MS = 2550

export function arrivalOverlay(onSkip: () => void) {
  const dialog = document.createElement('dialog')
  dialog.className = 'studio-arrival'
  dialog.setAttribute('aria-labelledby', 'studio-arrival-title')
  dialog.innerHTML = `
    <button type="button" class="studio-skip" autofocus>Skip</button>
    <div class="studio-welcome">
      <p id="studio-arrival-title">Welcome to Grind District</p>
      <progress max="100" value="0" aria-label="Arrival progress"></progress>
    </div>`
  dialog.querySelector('button')!.addEventListener('click', onSkip)
  dialog.addEventListener('cancel', (e) => { e.preventDefault(); onSkip() })
  document.body.append(dialog)
  document.body.classList.add('studio-flying')
  dialog.showModal()
  const bar = dialog.querySelector('progress')!
  let previous = 0
  return {
    update(t: number) {
      const percent = Math.round(t * 100)
      if (percent !== previous) { bar.value = percent; previous = percent }
    },
    finish() {
      dialog.close()
      dialog.remove()
      document.body.classList.remove('studio-flying')
    },
  }
}

export function showStudioFirstStep(openLesson: () => void) {
  const card = document.createElement('aside')
  card.className = 'studio-first-step'
  const go = document.createElement('button')
  go.type = 'button'
  go.className = 'studio-start-lesson'
  go.textContent = 'Start your first lesson'
  go.addEventListener('click', () => { card.remove(); openLesson() })
  const close = document.createElement('button')
  close.type = 'button'
  close.className = 'studio-dismiss'
  close.textContent = '×'
  close.setAttribute('aria-label', 'Dismiss first lesson prompt')
  close.addEventListener('click', () => card.remove())
  card.append(go, close)
  document.body.append(card)
}
