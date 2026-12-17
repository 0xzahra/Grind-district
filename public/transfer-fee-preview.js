import { receipts } from './transfer-fee-preview-data.js?v=1'

const previewHosts = new Set([
  'grind-district-git-lesson-art-zahra-projects.vercel.app',
  'localhost',
  '127.0.0.1',
  '[::1]',
])
const paragraphs = {
  send: 'A player sends $100. Compare what the recipient gets.',
  rounding: 'The old fee rounds to the nearest cent. The proposed rule leaves no amount to deduct.',
  request: 'A player accepts a $12.50 request created before the change. The fee is set when they accept it.',
}
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
const display = amount => money.format(amount / 100)

if (previewHosts.has(location.hostname)) {
  const preview = document.querySelector('#preview')
  const fallback = document.querySelector('#unavailable')
  const caption = document.querySelector('#caption')
  const announcement = document.querySelector('#announcement')
  const buttons = [...preview.querySelectorAll('[data-example]')]

  function select(id, announce = true) {
    const sample = receipts.samples.find(entry => entry.id === id)
    if (!sample) return
    for (const rule of ['existing', 'proposed']) {
      const values = sample[rule]
      const card = preview.querySelector('[data-receipt="' + rule + '"]')
      const fields = {
        received: display(values.received),
        amount: display(values.amount),
        fee: display(values.fee),
        treasuryDelta: display(values.treasuryDelta),
        senderMove: display(values.senderBefore) + ' → ' + display(values.senderAfter),
        recipientMove: display(values.recipientBefore) + ' → ' + display(values.recipientAfter),
      }
      for (const node of card.querySelectorAll('[data-value]')) node.textContent = fields[node.dataset.value]
    }
    caption.textContent = paragraphs[id]
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.example === id))
    if (announce) {
      announcement.textContent = 'Existing rule: recipient gets ' + display(sample.existing.received) +
        '. Proposed rule: recipient gets ' + display(sample.proposed.received) + ', with no transfer fee.'
    }
  }

  for (const button of buttons) button.addEventListener('click', () => select(button.dataset.example))
  select('send', false)
  fallback.hidden = true
  preview.hidden = false
}
