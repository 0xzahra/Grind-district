import { coachBar } from './coachBar.ts'
import { areaCues, coachCues } from './coachCues.ts'
import { creatorReceipt, creatorSteps, mintCost } from './nftWorkshopModel.ts'
import './nftWorkshop.css'

function el<K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = '') {
  const node = document.createElement(tag)
  if (cls) node.className = cls
  node.textContent = text
  return node
}
function button(text: string, fn: () => void, cls = '') {
  const key = el('button', text, cls)
  key.type = 'button'
  key.onclick = fn
  return key
}
function note(label: string, copy: string) {
  const row = el('details')
  row.append(el('summary', label), el('p', copy))
  return row
}

// A local rehearsal, separate from the assessed exhibition budget. It never
// accesses the wallet, game balance, lesson answers, storage or an upload API.
export function openNftWorkshop(technical = false, fromMarketplace = false) {
  if (document.querySelector('dialog.gd-nft[open]')) return
  const dlg = el('dialog', '', 'gd-nft')
  const cues = [areaCues.creator, coachCues.compare, areaCues.radar, areaCues.market, coachCues.compare]
  const guide = coachBar(areaCues.creator)
  const previous = document.activeElement
  dlg.setAttribute('aria-label', 'NFT creator workshop')
  dlg.setAttribute('lang', 'en')
  dlg.dir = 'ltr'
  dlg.onkeydown = event => event.stopPropagation()
  dlg.onclose = () => {
    guide.dismiss()
    dlg.remove()
    if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true })
  }
  const header = el('div', '', 'nft-head')
  const close = button(fromMarketplace ? 'Back to Marketplace' : 'Close', () => dlg.close())
  header.append(el('span', 'Creator workshop'), close)
  const main = el('div', '', 'nft-body')
  const footer = el('footer')
  dlg.append(header, main, guide.bar, footer)
  document.body.append(dlg)

  let at = 0, ask = 10, sold = false
  const choices: number[] = []
  const makePrice = () => {
    const input = el('input')
    input.type = 'range'
    input.min = '1'
    input.max = '40'
    input.value = String(ask)
    const label = el('label', '', 'nft-ask')
    const value = el('b')
    const refresh = () => {
      ask = input.valueAsNumber
      value.textContent = ask + (ask === 1 ? ' credit' : ' credits')
      input.setAttribute('aria-valuetext', value.textContent)
    }
    input.setAttribute('aria-label', 'Asking price in practice credits')
    input.oninput = refresh
    refresh()
    label.append(el('span', 'Asking price'), value, input)
    return label
  }

  function paint() {
    main.replaceChildren()
    footer.replaceChildren()
    const step = creatorSteps[at]
    const total = creatorSteps.length + 1
    const progress = el('div', '', 'nft-run')
    const tag = el('span', (at + 1) + ' / ' + total + ' · Simulation')
    const technicalNote = el('p', step?.technical ?? 'ERC-2981 describes a royalty request. It does not force every market to pay it. The example excludes any resale income.', 'nft-technical')
    const detail = button('Technical details', () => {
      technical = !technical
      showDetails()
    })
    function showDetails() {
      detail.setAttribute('aria-pressed', String(technical))
      technicalNote.hidden = !technical
    }
    showDetails()
    progress.append(tag, detail)
    const heading = el('h2', step?.title ?? 'Did the edition sell?')
    heading.tabIndex = -1
    const preview = el('div', '', 'nft-sample')
    const print = el('div', '', 'nft-print')
    print.setAttribute('aria-hidden', 'true')
    const credit = el('div')
    credit.append(el('strong', 'Kano at dusk'), el('span', at < 3 ? 'Kano Lights · Draft' : 'Base · Contract A · #7'))
    preview.append(print, credit)
    main.append(progress, technicalNote, heading, preview)
    if (step) {
      main.append(el('p', step.brief))
      if (at === 3) main.append(makePrice())
      const group = el('div', '', 'nft-choices')
      group.setAttribute('role', 'group')
      group.setAttribute('aria-label', step.title)
      const reply = el('p', '', 'nft-reply')
      reply.setAttribute('role', 'status')
      const next = button(step.action, () => {
        if (!step.options[choices[at]!]?.ready) return
        at++
        paint()
      }, 'nft-confirm')
      const refresh = () => {
        const selected = step.options[choices[at]!]
        next.disabled = !selected?.ready
        reply.textContent = selected?.note ?? ''
        for (const [i,key] of [...group.children].entries()) key.setAttribute('aria-pressed', String(i === choices[at]))
        print.classList.toggle('nft-missing', at === 1 && selected?.ready === false)
      }
      step.options.forEach((option, i) => {
        const key = button('', () => {
          choices[at] = i
          refresh()
          reply.scrollIntoView({ block: 'nearest' })
        })
        key.append(el('b', option.label), el('span', option.detail))
        group.append(key)
      })
      refresh()
      main.append(group, reply, note('Look closer', step.more))
      if (at) footer.append(button('Back', () => { at--; paint() }))
      footer.append(next)
    } else {
      const chart = el('div', '', 'nft-sums')
      chart.setAttribute('role', 'status')
      const options = el('div', '', 'nft-compare')
      options.setAttribute('role', 'group')
      options.setAttribute('aria-label', 'Compare two possible outcomes')
      const none = button('No buyer', () => { sold = false; update() })
      const sale = button('One buyer', () => { sold = true; update() })
      options.append(none, sale)
      const result = el('p')
      function update() {
        const bill = creatorReceipt(ask, sold)
        const amount = (x: number) => (x < 0 ? '−' : '') + Math.abs(x).toFixed(2)
        const line = (title: string, n: number) => {
          const row = el('div')
          row.append(el('span', title), el('b', amount(n)))
          return row
        }
        none.setAttribute('aria-pressed', String(!sold))
        sale.setAttribute('aria-pressed', String(sold))
        chart.replaceChildren(line('Sale', bill.received), line('Market fee · 5%', -bill.fee), line('Mint cost', -mintCost), line('Net practice credits', bill.net))
        result.textContent = bill.owner + ' holds #7. ' + (sold
          ? 'The collector may display it, not sell copies. The artist keeps copyright. Future royalties are not guaranteed.'
          : 'The listing earned nothing. The mint still cost 2 credits. Try the other outcome to compare.')
        if (chart.isConnected) chart.scrollIntoView({ block: 'nearest' })
      }
      update()
      main.append(el('p', 'Listed at ' + ask + (ask === 1 ? ' credit.' : ' credits.') + ' Compare two outcomes for the same work.'), options, chart, result)
      footer.append(button('Try another price', () => { at--; sold = false; paint() }), button('Done', () => dlg.close(), 'nft-confirm'))
    }
    main.append(el('div', 'Based on Zahra’s 2024 creator guide · Practice only. No wallet, uploads or real trades.', 'nft-credit'))
    main.scrollTop = 0
    if (dlg.open) {
      heading.focus({ preventScroll: true })
      guide.say(cues[at] ?? coachCues.compare)
    }
  }
  paint()
  dlg.showModal()
  guide.welcome()
}
