import { noteRecap } from './dayRecap.ts'
import { coachBar } from './coachBar.ts'
import { areaCues } from './coachCues.ts'
import { node } from './fieldExercise.ts'
import sample from './nftMarketplaceArt.svg'
import './nftMarketplace.css'

// Only the shared, disposable Playground budget is accepted. Nothing here
// imports a player account, a wallet, an upload service or a signing library.
export type MarketplaceFunds = {
  balance: () => number
  spend: (amount: number, receiptId: string) => 'ok' | 'insufficient' | 'duplicate'
}
export type MintReceipt = { receiptId: string; gas: number; balance: number }
const steps = ['Welcome', 'Profile', 'Collection', 'Gallery', 'Artwork', 'Preview', 'Gas', 'Receipt', 'List', 'Listed'] as const
type Step = typeof steps[number]
const money = (amount: number) => '$' + amount.toFixed(2)
const trim = (s: string) => s.trim().replace(/[\u202A-\u202E\u2066-\u2069]/g, '')
function key(copy: string, click: () => void, cls = 'mp-key') {
  const b = node('button', copy, cls)
  b.onclick = click
  return b
}
function pair(name: string, value: string) {
  const row = node('div', '', 'mp-pair')
  row.append(node('span', name), node('strong', value))
  return row
}
function details(title: string, copy: string, open = false) {
  const wrap = node('details')
  wrap.open = open
  wrap.append(node('summary', title), node('p', copy))
  return wrap
}
function picture(src: string, alt: string) {
  const image = node('img')
  image.alt = alt
  image.src = src
  image.draggable = false
  return image
}

// Accept static raster formats only. Reject an SVG renamed to .png before
// presenting it to an image decoder. Blob URLs live only in this dialog.
async function readImage(file: File) {
  if (!file.size || file.size > 5 * 1024 * 1024) throw Error()
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer())
  const prefix = (...n: number[]) => n.every((b, i) => bytes[i] === b)
  const png = file.type === 'image/png' && prefix(137,80,78,71,13,10,26,10)
  const jpeg = file.type === 'image/jpeg' && prefix(255,216,255)
  const webp = file.type === 'image/webp' && prefix(82,73,70,70) && String.fromCharCode(...bytes.slice(8,12)) === 'WEBP'
  if (!png && !jpeg && !webp) throw Error()
  const url = URL.createObjectURL(file)
  try {
    const image = picture(url, '')
    await image.decode()
    if (!image.naturalWidth || !image.naturalHeight || image.naturalWidth * image.naturalHeight > 20000000) throw Error()
    return url
  } catch { URL.revokeObjectURL(url); throw Error() }
}

export function openNftMarketplace(funds: MarketplaceFunds, onMint?: (receipt: MintReceipt) => void, technical = false,
  options: { onClose?: () => void; resetFunds?: () => void } = {}) {
  if (document.querySelector('dialog.gd-marketplace[open]')) return
  const previous = document.activeElement
  const dlg = node('dialog', '', 'gd-marketplace')
  dlg.lang = 'en'
  dlg.dir = 'ltr'
  dlg.setAttribute('aria-label', 'Creator launchpad · Simulation')
  dlg.onkeydown = event => event.stopPropagation()
  const header = node('div', '', 'mp-head')
  const wordmark = node('div')
  const balance = node('small')
  wordmark.append(node('b', 'District Creator Launchpad'), balance)
  const exit = key('×', () => dlg.close(), 'mp-close')
  exit.setAttribute('aria-label', 'Close creator launchpad')
  header.append(wordmark, exit)
  const body = node('section', '', 'mp-body')
  const footer = node('footer')
  const guide = coachBar(areaCues.creator)
  const title = node('h2')
  title.tabIndex = -1
  const issue = node('p', '', 'mp-issue')
  issue.setAttribute('role', 'alert')
  const screen = node('div', '', 'mp-content')
  const step = node('small', '', 'mp-step')
  const error = (message: string) => {
    issue.textContent = message
    issue.scrollIntoView({ block: 'nearest' })
  }
  body.append(step, title, screen, issue)
  dlg.append(header, body, guide.bar, footer)
  document.body.append(dlg)

  let creator = '', bio = '', collection = '', item = '', story = '', access = 'Public', royalty = 0
  let gas = 3.50, rights = false, price = '', receipt: MintReceipt | undefined
  let stage: Step = 'Welcome', pending = false, revision = 0, locked = false
  const images = { portrait: '', art: '' }
  function replace(which: keyof typeof images, url: string) {
    if (images[which].startsWith('blob:')) URL.revokeObjectURL(images[which])
    images[which] = url
  }
  dlg.onclose = () => {
    revision++
    guide.dismiss()
    replace('art', '')
    replace('portrait', '')
    dlg.remove()
    options.onClose?.()
    if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true })
  }
  // One idempotency key per draft, reused across back/forward and quote changes.
  const receiptId = 'art-' + crypto.getRandomValues(new Uint32Array(2)).join('-')
  function field(label: string, current: string, placeholder: string, length: number, set: (value: string) => void, long = false) {
    const wrap = node('label', label, 'mp-field')
    const input = long ? node('textarea') : node('input')
    input.autocomplete = 'off'
    input.spellcheck = false
    input.maxLength = length
    input.placeholder = placeholder
    input.value = current
    input.oninput = () => { set(trim(input.value)); issue.textContent = '' }
    wrap.append(input)
    screen.append(wrap)
    return input
  }
  function creatorLine() {
    const line = node('div', '', 'mp-creator')
    const info = node('div')
    info.append(node('strong', creator), node('small', bio))
    line.append(picture(images.portrait || sample, ''), info)
    return line
  }
  function picker(which: keyof typeof images) {
    const isArt = which === 'art'
    const wrap = node('div', '', 'mp-picker')
    const view = node('div', '', isArt ? 'mp-proof' : 'mp-portrait')
    const file = node('input')
    file.type = 'file'
    file.accept = 'image/png,image/jpeg,image/webp'
    file.hidden = true
    const choose = key(isArt ? 'Choose artwork' : 'Choose profile image', () => file.click())
    const use = key(isArt ? 'Use sample art' : 'Use sample icon', () => {
      replace(which, sample)
      if (isArt) {
        rights = false
        if (!item) item = 'Indigo evening'
        if (!story) story = 'A last line of light across the dye pits of Kano.'
      }
      paint(stage)
    }, 'mp-link')
    const update = () => {
      view.replaceChildren(picture(images[which] || sample, isArt ? 'Artwork preview' : 'Creator icon'))
      if (isArt && !images.art) view.append(node('span', 'Sample · Indigo evening'))
      if (!isArt && !images.portrait) view.setAttribute('aria-label', 'Default sample icon')
    }
    update()
    const controls = node('div', '', 'mp-picker-actions')
    controls.append(choose, use)
    wrap.append(view, controls, file)
    file.onchange = async () => {
      const selected = file.files?.[0]
      if (!selected || pending) return
      file.value = ''
      const attempt = revision
      pending = true
      choose.disabled = use.disabled = true
      const action = footer.querySelector('button.mp-main')
      if (action instanceof HTMLButtonElement) action.disabled = true
      choose.textContent = 'Checking image…'
      issue.textContent = ''
      try {
        const url = await readImage(selected)
        if (attempt !== revision || !dlg.open) { URL.revokeObjectURL(url); return }
        if (isArt) {
          if (images.art === sample) { item = ''; story = '' }
          rights = false
        }
        replace(which, url)
        paint(stage)
      } catch {
        if (attempt !== revision || !dlg.open) return
        pending = false
        choose.disabled = use.disabled = false
        if (action instanceof HTMLButtonElement) action.disabled = false
        choose.textContent = 'Choose another image'
        error('Choose a valid PNG, JPEG or WebP up to 5 MB and 20 megapixels. Or use the sample.')
      }
    }
    screen.append(wrap, node('small', 'PNG, JPEG or WebP · Up to 5 MB. Stays on this device.'))
  }
  function artCard(caption: string) {
    const card = node('figure', '', 'mp-art')
    const label = node('figcaption')
    label.append(node('strong', item), node('small', caption))
    card.append(picture(images.art, 'Your item preview'), label)
    return card
  }
  const readBalance = () => Math.round(funds.balance() * 100) / 100
  const showBalance = () => { balance.textContent = 'Simulation · Lab balance ' + money(readBalance()) }
  function paint(next: Step) {
    const frame = ++revision
    stage = next
    pending = false
    screen.replaceChildren()
    footer.replaceChildren()
    issue.textContent = ''
    showBalance()
    step.textContent = stage === 'Welcome' ? 'Creator studio  /  Kano' :
      stage === 'Receipt' || stage === 'Listed' ? 'Simulation receipt' : stage === 'List' ? 'Optional listing' :
      '0' + steps.indexOf(stage) + ' / 06   ·   ' + stage
    const back = (to: Step) => footer.append(key('Back', () => paint(to), 'mp-link'))
    const proceed = (copy: string, action: () => void) => {
      const primary = key(copy, () => { if (!pending && frame === revision && dlg.open) action() }, 'mp-main')
      footer.append(primary)
      return primary
    }
    const tip = (copy: string) => { if (dlg.open) guide.say(copy) }
    switch (stage) {
      case 'Welcome': {
        title.textContent = 'Bring your first artwork.'
        const cover = node('div', '', 'mp-cover')
        cover.append(picture(sample, 'Indigo cloth outside a city gate at sunset'), node('span', 'Indigo evening  /  Sample print'))
        screen.append(cover, node('p', 'Have an image ready on your phone? Try minting it here, or borrow our sample.'),
          node('small', 'Use a made-up profile. Nothing is uploaded or put on a blockchain. Closing clears this draft.'))
        proceed('Sign up for practice', () => paint('Profile'))
        break
      }
      case 'Profile': {
        title.textContent = 'Set up your studio.'
        picker('portrait')
        const byline = field('Artist name', creator, 'e.g. Indigo Studio', 34, value => creator = value)
        field('Short bio', bio, 'What do you make?', 110, value => bio = value, true)
        screen.append(key('Fill a sample profile', () => {
          creator = 'Indigo Studio'
          bio = 'I turn sketches of Kano into digital prints.'
          paint('Profile')
        }, 'mp-link'))
        back('Welcome')
        proceed('Create practice profile', () => {
          if (!creator || !bio) { error('Add an artist name and a short bio, or try the sample profile.'); if (!creator) byline.focus(); return }
          paint('Collection')
        })
        tip('Choose a studio name. For this rehearsal, make one up rather than sharing personal details.')
        break
      }
      case 'Collection': {
        title.textContent = 'Start a collection.'
        screen.append(creatorLine())
        const name = field('Collection name', collection, 'e.g. Kano in colour', 52, value => collection = value)
        const select = node('select')
        const label = node('label', 'Who can see your listing?', 'mp-field')
        for (const option of ['Public', 'Allowlist']) select.add(new Option(option, option))
        select.value = access
        select.onchange = () => { access = select.value }
        label.append(select)
        screen.append(label)
        const choice = node('label', 'Requested resale royalty', 'mp-field')
        const royalties = node('select')
        for (const value of [0, 2.5, 5, 10]) royalties.add(new Option(value + '%', String(value)))
        royalties.value = String(royalty)
        royalties.onchange = () => { royalty = Number(royalties.value) }
        choice.append(royalties)
        screen.append(choice, node('small', 'Public means anyone in the simulation. An allowlist restricts access to invited collectors. Royalties are requests, not guaranteed income.'))
        back('Profile')
        proceed('Create collection', () => {
          if (!collection) { name.focus(); error('Name your collection so collectors can recognise it.'); return }
          paint('Gallery')
        })
        tip('A collection groups related items. Think of a title that connects your work.')
        break
      }
      case 'Gallery': {
        title.textContent = collection
        screen.append(creatorLine(), pair('Visibility', access), pair('Resale royalty', royalty + '% requested'))
        if (images.art && item) screen.append(artCard('Draft · Not minted'))
        else {
          const blank = node('div', '', 'mp-empty')
          blank.append(node('strong', '0 minted items'), node('small', 'Your collection is ready. Add the first piece.'))
          screen.append(blank)
        }
        back('Collection')
        proceed(images.art && item ? 'Edit item' : 'Add first item', () => paint('Artwork'))
        tip('The collection is only a container. Add your file and check its details before minting.')
        break
      }
      case 'Artwork': {
        title.textContent = 'Add your artwork.'
        screen.append(node('small', 'Collection · ' + collection))
        picker('art')
        field('Item title', item, 'Name this piece', 56, value => item = value)
        field('Description', story, 'What inspired it?', 180, value => story = value, true)
        const licence = node('label', '', 'mp-tick')
        const check = node('input')
        check.type = 'checkbox'
        check.checked = rights
        check.onchange = () => { rights = check.checked }
        licence.append(check, node('span', 'I own this artwork, have permission, or used the sample.'))
        screen.append(licence)
        back('Gallery')
        proceed('Preview item', () => {
          if (!images.art) { error('Choose a picture or tap Use sample art.'); return }
          if (!item || !story) { error('Add an item title and description.'); return }
          if (!rights) { error('Confirm you can use this artwork before you mint.'); return }
          paint('Preview')
        })
        tip(areaCues.creator)
        break
      }
      case 'Preview': {
        title.textContent = 'Check your item.'
        screen.append(artCard(collection + ' · Draft'), node('p', story), creatorLine(),
          pair('Edition', '1 of 1'), pair('Licence', 'Personal display only'),
          details('What goes on-chain?', 'In a typical NFT, a token ID and contract identify the item. Metadata may link to the artwork elsewhere. Keep that file available. This preview is local only.', technical))
        back('Artwork')
        proceed('Review mint', () => paint('Gas'))
        tip('Read the description and licence. You keep the copyright in this example.')
        break
      }
      case 'Gas': {
        title.textContent = 'Review your mint.'
        screen.append(node('strong', item), node('small', collection + ' · One edition · Demo network'))
        const fees = node('fieldset')
        fees.append(node('legend', 'Choose a practice fee'))
        const ledger = node('div', '', 'mp-ledger')
        const recovery = node('div')
        screen.append(fees, ledger, recovery,
          details('Why is there a fee?', 'Gas pays for network work. Here the fees are made up and only your lab balance changes. Actual fees vary; waiting does not guarantee a lower fee.', technical))
        back('Preview')
        let quoted = readBalance()
        const confirm = proceed('Confirm mint', () => {
          if (locked || receipt) return
          if (quoted !== readBalance()) { quote(); error('Your lab balance changed. Check the new total before confirming.'); return }
          if (quoted < gas) { quote(); return }
          locked = true
          confirm.disabled = true
          let result
          try { result = funds.spend(gas, receiptId) }
          catch { error('Could not verify the practice charge. Check your lab wallet before trying another mint.'); return }
          if (result === 'insufficient') {
            locked = false
            quote()
            error('Not enough lab money. Choose a lower fee or reset the practice budget.')
            return
          }
          if (result !== 'ok') { error('This request was already handled. Check the lab wallet. No second mint was made.'); return }
          receipt = { receiptId, gas, balance: readBalance() }
          paint('Receipt')
          noteRecap('nfts')
          onMint?.({ ...receipt })
        })
        function quote() {
          quoted = readBalance()
          const short = quoted < gas
          ledger.replaceChildren(pair('Lab play money', money(quoted)), pair('Gas', '−' + money(gas)),
            pair(short ? 'Short by' : 'Balance after', money(Math.abs(quoted - gas))))
          recovery.replaceChildren()
          if (short) {
            recovery.append(node('p', quoted >= 1.25 ? 'Select the quieter window to fit this budget.' : 'Not enough play money. Reset the budget in the lab wallet.'))
            if (options.resetFunds) recovery.append(key('Reset lab budget', () => { options.resetFunds?.(); quote() }))
          }
          confirm.textContent = 'Confirm mint · ' + money(gas)
          confirm.disabled = short || locked || !Number.isFinite(quoted)
          issue.textContent = ''
          showBalance()
        }
        for (const [name, amount] of [['Standard', 3.50], ['Quieter window', 1.25]] as const) {
          const label = node('label', '', 'mp-tick')
          const radio = node('input')
          radio.type = 'radio'
          radio.name = 'gd-marketplace-gas'
          radio.value = String(amount)
          radio.checked = gas === amount
          radio.onchange = () => { gas = amount; quote() }
          label.append(radio, node('span', name), node('strong', money(amount)))
          fees.append(label)
        }
        quote()
        tip('Check the network, the action and the fee. Minting creates an item, not a sale.')
        break
      }
      case 'Receipt':
      case 'Listed': {
        if (!receipt) return
        const listed = stage === 'Listed'
        title.textContent = listed ? 'Listed, not sold.' : 'Your first mint.'
        screen.append(artCard(collection + ' · #1 · ' + (listed ? access + ' listing' : 'Minted')),
          pair('Creator', creator), pair('Gas paid', money(receipt.gas)), pair('Lab balance after mint', money(receipt.balance)),
          pair('Practice receipt', receipt.receiptId))
        if (listed) {
          screen.append(pair('Asking price', money(Number(price))), node('p', 'No buyer yet. You still hold the item, and the gas is already spent.'))
          footer.append(key('Edit listing', () => paint('List'), 'mp-link'))
        } else {
          screen.append(node('p', 'Your item is in your collection. List it now, or keep it without putting it up for sale.'))
          proceed('List for sale', () => paint('List'))
        }
        footer.append(key('Done', () => dlg.close(), listed ? 'mp-main' : 'mp-link'))
        tip(listed ? 'An asking price does not mean anyone has paid it.' : 'Your item now has an ID in this simulation. You still own it.')
        break
      }
      case 'List': {
        title.textContent = 'Price your edition.'
        screen.append(artCard(collection + ' · #1'), pair('Audience', access))
        const ask = field('Price in play dollars', price, 'e.g. 12.50', 8, value => { price = value; estimate() })
        ask.inputMode = 'decimal'
        const estimateBox = node('div', '', 'mp-ledger')
        screen.append(estimateBox, node('small', 'Only a sale triggers the 5% practice fee. Listing does not pay you or charge more gas here.'))
        function estimate() {
          const cents = /^\d{1,5}(?:\.\d{1,2})?$/.test(price) ? Math.round(Number(price) * 100) : 0
          const fee = Math.round(cents * .05)
          const net = (cents - fee - Math.round(gas * 100)) / 100
          estimateBox.replaceChildren(...(cents ? [pair('Sale fee', money(fee / 100)), pair('Net if sold, after gas', (net < 0 ? '−' : '') + money(Math.abs(net)))] : []))
          return cents > 0
        }
        estimate()
        back('Receipt')
        proceed('Publish demo listing', () => {
          if (!estimate()) { ask.focus(); error('Set a price from $0.01 to $99,999.99 using up to two decimal places.'); return }
          paint('Listed')
        })
        tip(areaCues.market)
        break
      }
    }
    body.scrollTop = 0
    if (dlg.open) title.focus({ preventScroll: true })
  }
  paint('Welcome')
  dlg.showModal()
  title.focus({ preventScroll: true })
  guide.welcome()
}
