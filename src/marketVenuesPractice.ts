import { beginStandalonePractice, finishStandalonePractice } from './track.ts'
import { marketCatalogButton } from './marketCatalog.ts'
import { node } from './fieldExercise.ts'
import { bookQuote, orderSizes, poolQuote, referencePrice } from './marketVenues.ts'
import { liquidityPractice } from './liquidityPractice.ts'
import { makeMarketMakerPractice, makeOrderBookPractice } from './orderBookPracticeView.ts'
import './marketVenuesPractice.css'

const usd = (n: number) => new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD',
}).format(n)

export function openMarketVenuesPractice(onClose?: () => void) {
  const dialog = node('dialog', '', 'gd-market-venues')
  dialog.setAttribute('aria-label', 'Order book vs pool')
  dialog.addEventListener('keydown', event => event.stopPropagation())
  const header = node('header')
  const heading = node('div')
  heading.append(node('small', 'Practice only · Play money'), node('h2', 'Order book vs pool'))
  const close = node('button', 'Close')
  close.type = 'button'
  close.onclick = () => dialog.close()
  header.append(heading, marketCatalogButton('Market catalog'), close)
  const body = node('div', '', 'gd-venues-body')
  const selector = node('div', '', 'gd-venues-quantity')
  selector.setAttribute('role', 'group')
  selector.setAttribute('aria-label', 'Simulated buy size')
  const quotes = node('div', '', 'gd-venues-quotes')
  const result = node('p', '', 'gd-venues-result')
  result.setAttribute('role', 'status')
  const controls = orderSizes.map(size => {
    const button = node('button', size + ' units')
    button.type = 'button'
    button.onclick = () => {show(size); finishStandalonePractice('marketVenues')}
    selector.append(button)
    return button
  })

  const card = (name: string, copy: string, data: { subtotal: number; fee: number; total: number }, units: number) => {
    const section = node('section')
    const rows = node('dl')
    for (const [label, value] of [
      ['Before fee', data.subtotal], ['Venue fee', data.fee], ['Estimated total', data.total], ['Average, with fee', data.total / units],
    ] as const) rows.append(node('dt', label), node('dd', usd(value)))
    section.append(node('h3', name), node('p', copy), rows)
    return section
  }

  function show(units: typeof orderSizes[number]) {
    controls.forEach((button, index) => button.setAttribute('aria-pressed', String(orderSizes[index] === units)))
    const book = bookQuote(units)!
    const pool = poolQuote(units)!
    quotes.replaceChildren(
      card('CEX · order book', `This paper market buy would take offers at ${book.levels} ${book.levels === 1 ? 'price level' : 'price levels'}. The example fee is 0.1%.`, book, units),
      card('DEX · liquidity pool', 'This swap removes units from a pool. The ratio moves as you buy. The example fee is 0.3%. Network gas is not included.', pool, units),
    )
    result.textContent = `At the chart price alone: ${usd(units * referencePrice)}. Compare that with both estimates. Try a larger size and see which estimate moves more.`
  }

  body.append(
    node('p', 'Both screens can show candles for the same pair. But the chart is not a quote, and an order book and a liquidity pool price your next trade differently.'),
    node('p', 'DIST / USD · fictional pair · chart close ' + usd(referencePrice)),
    selector, quotes, result,
    node('p', 'No order is placed and nothing is spent. In a real market, depth, fees, network costs and price movement vary. One venue type isn’t always cheaper.'),
  )
  const pages=node('div','','gd-venues-quantity gd-venues-pages'), screen=node('div')
  pages.setAttribute('role','group');pages.setAttribute('aria-label','Market venue exercise')
  const pool=liquidityPractice()
  const quotesView=node('section')
  quotesView.append(...Array.from(body.childNodes))
  const views=[['Order book',makeOrderBookPractice()],['Market maker',makeMarketMakerPractice()],['Compare fills',quotesView],['Liquidity pool',pool]] as const
  const keys=views.map(([name,view])=>{
    const b=node('button', name); b.type='button'
    b.onclick=()=>{ views.forEach(([,v],i)=>{v.hidden=v!==view;keys[i].setAttribute('aria-pressed',String(v===view))}) }
    return b
  })
  pages.append(...keys); screen.append(...views.map(([,view])=>view));body.append(pages,screen);keys[0].click()
  dialog.append(header, body)
  dialog.addEventListener('close', () => { dialog.remove(); onClose?.() }, { once: true })
  document.body.append(dialog)
  dialog.showModal(); beginStandalonePractice('marketVenues')
  show(orderSizes[0])
}
