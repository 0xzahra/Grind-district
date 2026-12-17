import * as voice from './voice.ts'

/** Settings > Voice chat: join or leave, mute, and a mic test with a live level and an optional "Hear myself". */
export function voicePanel(toast: (t: string) => void): HTMLElement {
  const box = document.createElement('div'); box.className = 'vc-box'
  const line = document.createElement('p'); line.className = 'muted vc-line'
  const row = document.createElement('div'); row.className = 'tabs'
  const joinBtn = document.createElement('button'); joinBtn.type = 'button'
  const muteBtn = document.createElement('button'); muteBtn.type = 'button'
  row.append(joinBtn, muteBtn)

  const testHead = document.createElement('p'); testHead.className = 'kicker vc-sub'; testHead.textContent = 'Mic test'
  const meter = document.createElement('div'); meter.className = 'vc-meter'; meter.setAttribute('role', 'meter'); meter.setAttribute('aria-label', 'Microphone level'); meter.setAttribute('aria-valuemin', '0'); meter.setAttribute('aria-valuemax', '100')
  const fill = document.createElement('i'); meter.append(fill)
  const testBtn = document.createElement('button'); testBtn.type = 'button'
  const hearRow = document.createElement('label'); hearRow.className = 'vc-hear'
  const hear = document.createElement('input'); hear.type = 'checkbox'; hear.setAttribute('role', 'switch'); hear.checked = false; hear.disabled = true
  const hearText = document.createElement('span'); hearText.textContent = 'Hear myself'
  hearRow.append(hear, hearText)
  const note = document.createElement('p'); note.className = 'muted vc-note'
  note.textContent = 'Use headphones with Hear myself, or your speakers will feed back into the mic. In a voice chat the browser removes echo for you.'
  const msg = document.createElement('p'); msg.className = 'muted vc-msg'; msg.setAttribute('role', 'status')

  let test: voice.MicTest | null = null
  let raf = 0
  const stopTest = () => {
    cancelAnimationFrame(raf); test?.stop(); test = null
    hear.checked = false; hear.disabled = true; fill.style.width = '0%'; meter.removeAttribute('aria-valuenow')
    testBtn.textContent = 'Test my microphone'
  }
  const paintLevel = () => {
    if (!test) return
    if (!box.isConnected || box.closest('details:not([open])')) { stopTest(); msg.textContent = ''; return } // the panel or its voice controls were closed
    const v = test.level()
    fill.style.width = `${Math.round(v * 100)}%`; meter.setAttribute('aria-valuenow', String(Math.round(v * 100)))
    raf = requestAnimationFrame(paintLevel)
  }
  testBtn.onclick = async () => {
    if (test) { stopTest(); msg.textContent = ''; return }
    msg.textContent = 'Asking for your microphone…'
    const r = await voice.micTest()
    if ('error' in r) { msg.textContent = r.error; return }
    test = r.test; hear.disabled = false; testBtn.textContent = 'Stop test'
    msg.textContent = 'Say something. The bar should move when you talk.'
    paintLevel()
  }
  hear.onchange = () => { test?.hear(hear.checked); msg.textContent = hear.checked ? 'You can hear yourself now. Use headphones.' : 'Hear myself is off.' }

  const paint = () => {
    const s = voice.status()
    line.textContent = s.joined
      ? (s.muted ? 'You are on voice chat and muted.' : s.peers.some((p) => p.heard) ? `You are on voice chat with ${s.peers.filter((p) => p.heard).map((p) => '@' + (p.username || 'player')).join(', ')}.` : 'You are on voice chat. Players near you who join will be heard automatically.')
      : 'Talk with players in the same place. Your mic stays off until you join, and you can leave any time.'
    joinBtn.textContent = s.joined ? 'Leave voice chat' : 'Join voice chat'
    joinBtn.className = s.joined ? 'ghost' : 'primary'
    muteBtn.hidden = !s.joined; muteBtn.textContent = s.muted ? 'Unmute' : 'Mute'; muteBtn.className = 'ghost'
    testBtn.className = 'ghost'
  }
  joinBtn.onclick = async () => {
    if (voice.status().joined) { voice.leave(); toast('You left voice chat.'); return }
    msg.textContent = 'Asking for your microphone…'
    const r = await voice.join()
    msg.textContent = r.ok ? '' : r.error
    if (r.ok) toast('Voice chat on. Players near you can hear you.')
  }
  muteBtn.onclick = () => voice.setMuted(!voice.status().muted)
  const onChange = () => { if (!box.isConnected) { window.removeEventListener('gd:voicechat', onChange); return } paint() }
  window.addEventListener('gd:voicechat', onChange)
  paint(); testBtn.textContent = 'Test my microphone'
  box.append(line, row, testHead, meter, testBtn, hearRow, note, msg)
  return box
}
