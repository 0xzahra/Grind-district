// Pocket-size training hardware and a hot wallet, for practice only.
// No provider, network, wallet keys, signing library, persistent data or city ledger.
import qrcode from 'qrcode-generator'
import { answerComparison, canApproveDemo, demoFields, deviceValue, fieldLabels, phoneRequest, startCompare, type DemoScenario } from './coldWalletPracticeModel.ts'
import { startWallet, walletStep, type WalletAction } from './hotWalletTrainingModel.ts'
import './walletPracticeUi.css'

export const PRACTICE_RECEIVE_ADDRESS = 'gd-demo:campus-wallet:01'
export type TrainingSide = 'hot' | 'cold'
type Tab = 'Receive' | 'Send' | 'Connected apps' | 'Activity'
type Transfer = { label: string; value: string }
const node = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', className = '') => {
  const el = document.createElement(tag)
  el.textContent = text
  el.className = className
  return el
}
const action = (text: string, run: () => void, next = false) => {
  const b = node('button', text)
  b.type = 'button'
  b.onclick = run
  if (next) b.dataset.next = 'true'
  return b
}
const label = (text: string, field: HTMLElement, next = false) => {
  const l = node('label', text)
  l.append(field)
  if (next) l.dataset.next = 'true'
  return l
}
const pair = (...items: HTMLElement[]) => {
  const group = node('div', '', 'wpk-actions')
  group.append(...items)
  return group
}
const contacts = ['Campus bookstore', 'Art studio'] as const

export function mountWalletPractice(
  host: HTMLElement,
  initial: TrainingSide,
  tell: (result: string, authoredCue?: string) => void,
  complete: () => void,
) {
  let side = initial, tab: Tab = 'Receive', wallet = startWallet()
  let copied = false, recipient = '', amount = '', cap = '3', review = false
  let stage: 'kit' | 'phone' | 'device' | 'return' | 'done' = 'kit'
  let tampered = false, comparison = startCompare(), fieldIndex = 0
  let history: Transfer[] = []
  const pockets = new Map<string,{ wallet: ReturnType<typeof startWallet>; history: Transfer[] }>()
  let account = 'Campus', network = 'Demo Base', asset = 'DEMO'
  const pocketKey = () => [account,network,asset].join('|')
  const receiveId = () => account === 'Campus' && network === 'Demo Base' ? PRACTICE_RECEIVE_ADDRESS :
    'gd-demo:' + account.toLowerCase() + '-wallet:' + (network === 'Demo Base' ? '01' : '02')
  const fee = () => network === 'Demo Base' ? 0 : 1
  const limit = () => Math.max(0, wallet.available - fee())
  const picker = (values: string[], value: string, change: (v:string) => void) => {
    const select = node('select')
    for (const v of values) select.add(new Option(v,v))
    select.value = value
    select.onchange = () => change(select.value)
    return select
  }
  const changePocket = (kind:'account'|'network'|'asset', v:string) => {
    pockets.set(pocketKey(),{ wallet, history })
    if(kind==='account') account=v
    if(kind==='network') network=v
    if(kind==='asset') asset=v
    const saved=pockets.get(pocketKey())
    wallet=saved?.wallet ?? {...startWallet(),available:asset === 'LAB' ? 8 : 20}
    history=saved?.history ?? []
    copied=false;review=false;recipient='';amount='';cap='3'
    render();tell('Switched practice pocket. No real account or network is used.')
  }
  let draft={...phoneRequest}
  let fakeApp=false
  const wrap = node('section', '', 'wpk')
  const pickSide = node('div', '', 'wpk-switch')
  const rail = node('p', '', 'wpk-next')
  rail.setAttribute('role', 'status')
  const contents = node('div', '', 'wpk-body')

  function focusAfter(selector: string) {
    contents.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true })
  }
  function cue(text: string) {
    rail.textContent = text
  }
  function update(next: boolean, el: HTMLElement) {
    if (next) el.dataset.next = 'true'
    else delete el.dataset.next
  }
  function digits(text: string, max: number) {
    const value = Number(text)
    return /^\d+$/.test(text.trim()) && Number.isSafeInteger(value) && value >= 1 && value <= max
  }
  function apply(op: WalletAction, count = 0) {
    const before = wallet
    const [after, note] = walletStep(wallet, op, count)
    wallet = after
    return { changed: after !== before, note }
  }
  function setTab(value: Tab) {
    review = false
    tab = value
    render()
    focusAfter('[aria-pressed=true]')
  }

  function hot() {
    const balance = node('section', '', 'wpk-balance')
    balance.append(node('small', 'PRACTICE WALLET · DEMO'), node('strong', String(wallet.available), 'wpk-amount'), node('span', asset+' available · play money'), node('span', 'Hot wallet stays online for daily spending — keep larger vaults offline in Cold wallet.', 'wpk-fine wpk-exposure'))
    const switchers=node('details','','wpk-pockets')
    switchers.append(node('summary',account+' · '+network+' · '+asset),pair(
      label('Practice account',picker(['Campus','Studio'],account,v=>changePocket('account',v))),
      label('Practice network',picker(['Demo Base','Demo Harbor'],network,v=>changePocket('network',v))),
      label('Practice asset',picker(['DEMO','LAB'],asset,v=>changePocket('asset',v)))))
    balance.append(switchers)
    const tabs = node('div', '', 'wpk-tabs')
    tabs.setAttribute('role', 'group')
    tabs.setAttribute('aria-label', 'Practice wallet pages')
    for (const name of ['Receive', 'Send', 'Connected apps', 'Activity'] as const) {
      const choice = action(name, () => setTab(name), name === 'Send' && tab === 'Receive' && wallet.received)
      choice.setAttribute('aria-pressed', String(tab === name))
      tabs.append(choice)
    }
    contents.append(balance, tabs)
    const page = node('section', '', 'wpk-card')
    contents.append(page)
    if (tab === 'Receive') {
      page.append(node('h3', 'Receive demo credits'))
      const address = node('input')
      address.readOnly = true
      address.setAttribute('aria-label', 'Fake training receive address')
      address.value = receiveId()
      address.dir = 'ltr'
      address.spellcheck = false
      const fake = node('p', 'Practice address only. Not an account or a blockchain address. Never send real money here.', 'wpk-fine')
      const copy = action('Copy practice address', () => {
        void (async () => {
          let success = false
          try {
            if (navigator.clipboard?.writeText) {
              await navigator.clipboard.writeText(receiveId())
              success = true
            }
          } catch { /* Selecting the same fake text works without clipboard permission. */ }
          if (!address.isConnected) return
          copied = true
          if (!success) { address.focus(); address.select() }
          copy.textContent = success ? 'Practice address copied' : 'Practice address selected'
          update(false, copy)
          update(!wallet.received, claim)
          cue(wallet.received ? 'Next: tap Send to practise a transfer.' : 'Next: claim the sample incoming payment and check your balance.')
          tell(success ? 'Copied the fake address. It cannot receive real funds.' : 'Fake address selected. Use your device’s Copy action, or continue to the sample payment.',
            'You have a demo address. The sample payment below stays inside this exercise.')
        })()
      }, !copied && !wallet.received)
      const claim = action('Claim sample incoming payment', () => {
        const result = apply('receive')
        if (result.changed) {
          history.unshift({ label: 'Sample payment from Campus', value: '+5' })
          render()
          focusAfter('[data-next=true]')
        }
        tell(result.note, result.changed ? 'The balance now includes five demo credits. Tap Send to try the next step.' : 'One sample payment can settle only once.')
      }, copied && !wallet.received)
      cue(wallet.received ? 'Next: tap Send to practise a transfer.' : copied ? 'Next: claim the sample incoming payment and check your balance.' : 'Start here: copy the fake receive address, then try a sample payment.')
      const reveal = node('details', '', 'wpk-qr')
      reveal.append(node('summary', 'Show demo QR'))
      reveal.ontoggle = () => {
        if (!reveal.open || reveal.querySelector('img')) return
        const code = qrcode(0, 'M')
        code.addData(receiveId()); code.make()
        const image = node('img')
        image.alt = 'Training QR for the fake receive address'
        image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(code.createSvgTag({ cellSize: 5, margin: 16 }))
        image.width = image.height = 152
        reveal.append(image, node('small', 'This QR contains the fake address shown above. It cannot receive real money.'))
      }
      page.append(address, fake, pair(copy, claim), reveal)
    } else if (tab === 'Send') {
      page.append(node('h3', review ? 'Review demo transfer' : 'Send demo credits'))
      if (review) {
        cue('Compare the sample recipient and the amount before you confirm.')
        const info = node('dl')
        for (const [term, value] of [['To', recipient], ['Asset',asset], ['Amount', amount + ' '+asset], ['Network',network], ['Simulated fee', fee()+' '+asset], ['Total', (Number(amount)+fee())+' '+asset]]) info.append(node('dt', term!), node('dd', value!))
        page.append(info, pair(action('Edit transfer', () => { review = false; render() }), action('Confirm demo send', () => {
          if (!review || !page.isConnected) return
          const sent = Number(amount)
          const result = apply('send', sent + fee())
          if (result.changed) {
            history.unshift({ label: 'Sent to ' + recipient, value: '−' + (Number(amount)+fee()) })
            amount = ''
            review = false
            tab = 'Activity'
            render()
            focusAfter('[aria-pressed=true]')
            complete()
          }
          tell(result.changed ? sent + ' ' + asset + ' sent to ' + recipient + '; simulated fee ' + fee() + ' ' + asset + '.' : result.note, 'Check Activity for the sample receipt. Nothing was sent outside the exercise.')
        }, true)))
        focusAfter('[data-next=true]')
      } else {
        const who = node('select')
        who.append(new Option('Choose a sample recipient', ''))
        for (const name of contacts) who.append(new Option(name, name))
        who.value = recipient
        const value = node('input')
        value.type = 'number'; value.min = '1'; value.max = String(limit()); value.step = '1'
        value.inputMode = 'numeric'; value.value = amount; value.placeholder = 'For example, 3'
        const whoLabel = label('To · sample recipient', who)
        const amountLabel = label('Amount in demo credits', value)
        const reviewButton = action('Review transfer', () => {
          if (!recipient) { who.focus(); tell('Choose a sample recipient first.'); return }
          if (!digits(amount, limit())) { value.focus(); tell('Enter a whole amount from 1 to ' + limit() + ' demo credits.'); return }
          review = true; render()
        })
        const highlight = () => {
          const ready = digits(amount, limit())
          update(!recipient, whoLabel)
          update(!!recipient && !ready, amountLabel)
          update(!!recipient && ready, reviewButton)
          cue(!recipient ? 'Choose a sample recipient. Never paste a real address in practice.'
            : !ready ? 'Enter a whole amount from 1 to ' + limit() + ' demo credits.'
              : 'Tap Review transfer. The balance does not change until you confirm.')
        }
        who.onchange = () => { recipient = who.value; highlight() }
        value.oninput = () => { amount = value.value; highlight() }
        highlight()
        page.append(whoLabel,label('Asset to send',picker(['DEMO','LAB'],asset,v=>changePocket('asset',v))),amountLabel,
          node('p','Simulated fee: '+fee()+' '+asset+' on '+network+'.','wpk-fine'),reviewButton)
      }
    } else if (tab === 'Connected apps') {
      page.append(node('h3', 'Practice app permissions'), node('p', 'Campus app: ' + (wallet.connected ? 'Connected' : 'Not connected'), 'wpk-fine'),
        node('p', 'Requested permission: spend up to the cap you choose. Connecting does not grant permission.' ,'wpk-fine'),node('p', 'Spend cap: ' + wallet.allowance + ' '+asset))
      if (!wallet.connected) {
        cue(wallet.allowance ? 'The cap stayed in place after disconnecting. Revoke it to finish.' : 'Connect the sample app. A connection alone cannot move credits.')
        page.append(pair(action('Connect practice app', () => {
          const result = apply('connect'); render(); focusAfter('[data-next=true]'); tell(result.note)
        }, wallet.allowance === 0), ...(wallet.allowance ? [action('Revoke cap', () => {
          const result = apply('revoke'); render(); tell(result.note)
        }, true)] : [])))
      } else {
        const value = node('input')
        value.type = 'number'; value.min = '1'; value.max = '100'; value.step = '1'
        value.inputMode = 'numeric'; value.value = cap
        value.oninput = () => { cap = value.value }
        cue(wallet.allowance ? 'Try Disconnect app. Check whether the spending cap changes.' : 'Set a spend cap for the sample app. That is permission, not a payment.')
        page.append(label('Spend cap in demo credits', value, !wallet.allowance), pair(
          action('Set spend cap', () => { const result = apply('approve', Number(cap)); render(); focusAfter('[data-next=true]'); tell(result.note) }, !wallet.allowance),
          action('Disconnect app', () => { const result = apply('disconnect'); render(); focusAfter('[data-next=true]'); tell(result.note) }, !!wallet.allowance),
          ...(wallet.allowance ? [action('Revoke cap', () => { const result = apply('revoke'); render(); tell(result.note) })] : [])))
      }
    } else {
      cue(history.length ? 'Check the receipt and the new balance. All figures are play money.' : 'Make a demo transfer to see its receipt here.')
      page.append(node('h3', 'Activity'))
      if (!history.length) page.append(node('p', 'No sample transfers yet.', 'wpk-fine'))
      for (const item of history) page.append(pair(node('span', item.label), node('strong', item.value + ' '+asset)))
    }
  }

  function cold() {
    const field = demoFields[fieldIndex]!
    const caseWrap = node('div', '', 'wpk-hardware')
    caseWrap.setAttribute('aria-label', 'Grind Key 01 training device')
    const hardwareBrand = node('span', 'GRIND KEY · 01', 'wpk-mark')
    const screen = node('div', '', 'wpk-screen')
    screen.setAttribute('aria-label', 'Training device screen')
    const dock = node('div', '', 'wpk-dock')
    const controls = node('div', '', 'wpk-physical')
    function begin(scenario: DemoScenario) {
      comparison = startCompare(scenario)
      fieldIndex = 0
      stage = 'device'
      render()
      focusAfter('.wpk-verdict button:first-child')
    }
    function reset() {
      draft = {...phoneRequest}; fakeApp=false
      comparison = startCompare()
      fieldIndex = 0
      stage = 'kit'
      render()
      focusAfter('[data-next=true]')
    }
    function block() {
      reset()
      tell('Request rejected. No approval was created.', 'Good. A request that does not match the device should be rejected.')
    }
    caseWrap.append(hardwareBrand, screen, controls, dock)
    contents.append(caseWrap)
    const page = node('section', '', 'wpk-card')
    contents.append(page)
    if (stage === 'kit') {
      cue('First inspect the kit. Switch samples to see a tampering warning.')
      screen.append(node('small', 'SETUP · TRAINING'), node('strong', tampered ? 'Unexpected insert' : 'Factory setup'))
      controls.append(node('span', '−'), node('span', '+'))
      page.append(node('h3', 'Inspect the kit'), node('p', tampered
        ? 'This sample kit includes a card with pre-written recovery words. Stop: this is a warning sign.'
        : 'This sample asks you to choose a new PIN on the device. Sealed packaging alone is not proof of safety.', 'wpk-fine'),
        pair(action('Swap sample kit', () => { tampered = !tampered; render(); focusAfter('[data-next=true]') }),
          action('Accept kit', () => {
            if (tampered) { tell('Stop. Pre-written recovery words are a warning sign. Do not use them.'); return }
            draft={...phoneRequest}; fakeApp=false; stage='phone'; render();focusAfter('[data-next=true]')
          }, !tampered),
          action('Reject kit', () => tell(tampered ? 'Correct. Do not use these words or the device. Verify with the official seller or manufacturer.'
            : 'You can stop any time. Verify the source and setup instructions with the official manufacturer.'), tampered)))
    } else if (stage === 'phone') {
      cue('Prepare the request on your phone; the pocket device checks it separately.')
      screen.append(node('small','OFFLINE'),node('strong','Waiting for request'))
      controls.append(node('span','−'),node('span','+'))
      page.append(node('h3','Prepare on phone'),
        label('Demo destination',picker(['gd-demo:shop:01','gd-demo:shop:02'],draft.recipient,v=>{draft.recipient=v})),
        label('Demo transfer amount',picker(['3 DEMO','8 DEMO'],draft.amount,v=>{draft.amount=v})),
        node('p','Demo Base · simulated fee 0.10 DEMO','wpk-fine'),
        ...(fakeApp?[]:[action('Review on training device',()=>{if(!fakeApp)begin('matching')},true)]))
      const safety=node('details','','wpk-samples')
      safety.append(node('summary','Check a sample app'),action('Inspect a look-alike app',()=>{
        fakeApp=true;render();tell('Stop. The look-alike app asks for recovery words. Do not enter any.')
      }))
      if(fakeApp)page.append(node('p','Look-alike app: recovery details requested. Device review is blocked.'),
        action('Discard fake app',()=>{fakeApp=false;render();tell('Fake app discarded; only the offline exercise remains.')},true))
      else page.append(safety)
    } else if (stage === 'device') {
      const { stateLabel, nextHint } = comparison.gate === 'retry'
        ? {stateLabel:'RETRY NEEDED',nextHint:'Try again from the first field. Approval is locked.'}
        : comparison.gate === 'reject'
          ? {stateLabel:'MISMATCH FOUND',nextHint:'That mismatch is real in this sample. Reject the request to finish.'}
          : comparison.gate === 'ready'
            ? {stateLabel:'READY TO APPROVE',nextHint:'All four fields match. Confirm only on the demo device.'}
            : {stateLabel:'OFFLINE REVIEW',nextHint:'Compare the same field on the phone and the device, then choose Match or Mismatch.'}
      cue(nextHint)
      screen.append(node('small', stateLabel), node('small', (fieldIndex + 1) + '/4 · ' + fieldLabels[field]), node('strong', deviceValue(comparison.scenario, field,draft)))
      const step = (delta: number) => {
        if (stage !== 'device' || comparison.gate !== 'compare') return
        fieldIndex = (fieldIndex + delta + demoFields.length) % demoFields.length
        render()
        focusAfter(delta > 0 ? '.wpk-next-field' : '.wpk-prev-field')
      }
      const prev = action('‹', () => step(-1)), next = action('›', () => step(1))
      prev.setAttribute('aria-label','Previous check');next.setAttribute('aria-label','Next check')
      prev.className='wpk-prev-field';next.className='wpk-next-field'
      prev.disabled = next.disabled = comparison.gate !== 'compare'
      controls.append(prev, next)
      const confirm = action('Confirm demo approval on device', () => {
        if (!confirm.isConnected || stage !== 'device' || !canApproveDemo(comparison,draft)) return
        stage = 'return'
        render()
        focusAfter('[data-next=true]')
      }, comparison.gate === 'ready')
      confirm.classList.add('wpk-approve')
      confirm.disabled = !canApproveDemo(comparison,draft)
      caseWrap.insertBefore(confirm,dock)
      const details = node('dl', '', 'wpk-request')
      for (const key of demoFields) {
        const term = node('dt', fieldLabels[key])
        const value = node('dd', draft[key])
        if(key===field) { term.className='wpk-active-field'; value.className='wpk-active-field' }
        if(comparison.checked.includes(key)) term.append(node('small',' ✓','wpk-matched'))
        details.append(term, value)
      }
      page.append(node('h3', 'Phone request'), details)
      if (comparison.gate === 'retry') {
        page.append(action('Retry comparison', () => begin(comparison.scenario), true))
      } else if (comparison.gate === 'reject') {
        page.append(action('Reject request on device', block, true))
      } else if (comparison.gate === 'compare') {
        const verdict = node('div', '', 'wpk-verdict')
        verdict.setAttribute('role','group');verdict.setAttribute('aria-label','Compare ' + fieldLabels[field].toLowerCase())
        const judge = (button: HTMLButtonElement, saysMatch: boolean) => {
          if (!button.isConnected || stage !== 'device' || comparison.gate !== 'compare') return
          const nextState=answerComparison(comparison,field,saysMatch,draft)
          if(nextState===comparison) return
          comparison=nextState
          if(comparison.gate==='compare'){
            const offset=demoFields.findIndex(key=>!comparison.checked.includes(key))
            fieldIndex=offset<0?0:offset
          }
          render()
          if(nextState.gate==='retry'){
            focusAfter('[data-next=true]')
            tell('Not quite. Compare the same field on both screens. Approval stays locked until you retry.',
              'Look at the same line on both screens, then try again.')
          }else if(nextState.gate==='reject'){
            focusAfter('[data-next=true]')
            tell('Good catch. The values differ. Reject the demo request before continuing.',
              'The details do not match. Reject this demo request.')
          }else if(nextState.gate==='ready'){
            focusAfter('[data-next=true]')
            tell('All four checks match. You may now approve the mock request.')
          }else focusAfter('.wpk-verdict button:first-child')
        }
        const matches=action('Match',()=>judge(matches,true))
        const not=action('Mismatch',()=>judge(not,false))
        if(comparison.checked.includes(field)){
          verdict.append(node('p','Already matched. Review the remaining fields.','wpk-fine'))
        }else verdict.append(matches,not)
        page.append(verdict)
        const samples=node('details','','wpk-samples')
        samples.append(node('summary','Change training sample'),pair(
          action('Load matching sample',()=>begin('matching')),
          action('Try amount mismatch',()=>begin('amountMismatch')),
          action('Try recipient mismatch',()=>begin('recipientMismatch'))))
        page.append(samples)
      }
    } else if (stage === 'return') {
      cue('The offline review is complete. Return the mock approval to the phone.')
      screen.append(node('small', 'OFFLINE'), node('strong', 'Mock approval ready'))
      controls.append(node('span', '−'), node('span', '+'))
      const finish=action('Return practice approval to computer', () => {
        if (!finish.isConnected || stage !== 'return' || !canApproveDemo(comparison,draft)) return
        stage = 'done'
        comparison = startCompare()
        fieldIndex = 0
        render()
        focusAfter('[data-next=true]')
        tell('Reviewed on the device. This was a simulated approval, not a signed or broadcast transaction.')
        complete()
      }, true)
      page.append(node('h3', 'Return practice approval'), node('p', 'A real wallet would still need an online device to broadcast. This exercise creates no signature.', 'wpk-fine'),finish)
    } else {
      cue('You checked the kit, compared the request and returned a mock approval.')
      screen.append(node('small', 'TRAINING COMPLETE'), node('strong', 'Offline review done'))
      controls.append(node('span', '−'), node('span', '+'))
      page.append(node('h3', 'Offline review complete'), node('p', 'No keys, signatures or transactions were created or shared.'),
        action('Try another kit', () => { tampered = true; reset() }, true))
    }
  }

  function render() {
    pickSide.replaceChildren()
    contents.replaceChildren()
    for (const name of ['hot', 'cold'] as const) {
      const choice = action(name === 'hot' ? 'Hot wallet' : 'Cold wallet', () => {
        if (side === name) return
        if(side==='cold'){ stage='kit'; comparison=startCompare(); fieldIndex=0 }
        side = name; render()
        pickSide.querySelector<HTMLElement>('[aria-pressed=true]')?.focus()
      })
      choice.setAttribute('aria-pressed', String(side === name))
      pickSide.append(choice)
    }
    if (side === 'hot') hot()
    else cold()
  }
  pickSide.setAttribute('role', 'group')
  pickSide.setAttribute('aria-label', 'Training wallet type')
  wrap.append(pickSide, rail, contents, node('small', 'Training only. No wallet connection, keys, purchases, or withdrawals.', 'wpk-fine wpk-foot'))
  host.append(wrap)
  render()
}
