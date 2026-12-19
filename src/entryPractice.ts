// An optional, local-only taste of the kind of decisions students make in the city.
import './entryPractice.css'

export function mountEntryPractice(trigger: HTMLButtonElement, enter: HTMLButtonElement) {
  const panel = document.createElement('dialog')
  panel.className = 'en-first-win'
  panel.id = 'en-first-win'
  panel.lang = 'en'
  panel.setAttribute('aria-labelledby', 'en-first-win-title')
  panel.innerHTML = `
    <div class="en-first-win-head">
      <p class="en-first-win-kicker">Practice only · Play money</p>
      <button type="button" data-close aria-label="Close wallet check">×</button>
    </div>
    <h2 id="en-first-win-title" tabindex="-1">Would you send it?</h2>
    <div data-question>
      <p>You’re about to send USDC. The receiving app says to use Base, but your sending app says Ethereum.</p>
      <p><strong>What would you do first?</strong></p>
      <div class="en-first-win-actions">
        <button type="button" data-option="send">Send anyway</button>
        <button type="button" data-option="check">Stop and check the network</button>
      </div>
    </div>
    <p class="en-first-win-feedback" role="status" aria-atomic="true"></p>
    <p data-fineprint>Nothing is sent. No account or wallet needed.</p>
    <button type="button" data-city hidden>Enter the City</button>`
  trigger.closest('.en-more')!.append(panel)

  const heading = panel.querySelector<HTMLElement>('h2')!
  const question = panel.querySelector<HTMLElement>('[data-question]')!
  const feedback = panel.querySelector<HTMLParagraphElement>('[role="status"]')!
  const city = panel.querySelector<HTMLButtonElement>('[data-city]')!
  const fineprint = panel.querySelector<HTMLParagraphElement>('[data-fineprint]')!
  trigger.onclick = () => {
    if (panel.open) return
    question.hidden = false
    city.hidden = true
    fineprint.hidden = false
    heading.textContent = 'Would you send it?'
    feedback.textContent = ''
    panel.showModal()
    heading.focus()
  }
  panel.querySelector<HTMLButtonElement>('[data-close]')!.onclick = () => panel.close()
  panel.querySelector<HTMLButtonElement>('[data-option="send"]')!.onclick = () => {
    feedback.textContent = 'Base and Ethereum are different networks. The same token name doesn’t mean the transfer will reach the right place.'
  }
  panel.querySelector<HTMLButtonElement>('[data-option="check"]')!.onclick = () => {
    heading.textContent = 'You made the safer choice.'
    feedback.textContent = 'Here, “network” means the blockchain that carries the transfer, not your mobile provider. Check that both apps support the same token and network before sending.'
    question.hidden = true
    fineprint.hidden = true
    city.hidden = false
    heading.focus()
  }
  city.onclick = () => {
    panel.close()
    enter.focus()
    enter.click()
  }
  return () => { if (panel.open) panel.close() }
}
