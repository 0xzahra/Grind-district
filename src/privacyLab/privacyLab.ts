import receipts from './receipts.json'

type Log = { address: string; topics: string[]; data: string }
type Tx = { hash: string; from: string; to: string; value: string; block: number; timestamp: number; nonce: number; gasUsed: number; gasPriceWei: string; status: string; input: string; logs: Log[] }

const data = receipts as unknown as { public: Tx; anoma: Tx }
const pub = data.public
const ano = data.anoma
const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T
const TRANSFER = '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef'
const short = (s: string, n = 10) => s.length > n * 2 + 2 ? s.slice(0, n + 2) + '…' + s.slice(-n) : s
const when = (t: number) => new Date(t * 1000).toISOString().replace('T', ' ').slice(0, 16) + ' UTC'
const topicAddr = (t: string) => '0x' + t.slice(26)
const bsc = (h: string) => 'https://bscscan.com/tx/' + h

type Note = { title: string; text: string }
const notes: Record<string, Note> = {
  from: { title: 'Sender', text: 'The wallet that signed and sent this transaction is written in plain text. Anyone can open it and see every other transaction it ever made.' },
  contract: { title: 'Token contract', text: 'The transaction was sent to the USDT contract on BNB Chain, so observers know which token moved.' },
  to: { title: 'Receiver', text: 'The receiving wallet is written inside the call data and repeated in the receipt log. Anyone can follow where the money went next.' },
  amount: { title: 'Amount', text: 'The amount is a plain number. Here it decodes to 10 USDT (USDT on BNB Chain uses 18 decimals).' },
  time: { title: 'Time and block', text: 'The block and its timestamp show exactly when this happened, which helps link activity to a person\'s routine.' },
  fn: { title: 'Function', text: 'The first 4 bytes say which function was called. 0xa9059cbb is the standard token "transfer".' },
  nonce: { title: 'Nonce', text: 'The nonce counts how many transactions this wallet has sent, which reveals how active it is.' },
  gas: { title: 'Gas', text: 'The fee paid is public too. A gas price of zero can hint that a sponsor or paymaster covered the fee.' },
  link: { title: 'Linkability', text: 'Because sender, receiver, amount and time are all public, repeated payments build a map of who deals with whom.' },
}

function fact(label: string, value: string, key: string) {
  const b = document.createElement('button')
  b.type = 'button'; b.className = 'fact'; b.dataset.key = key
  const s = document.createElement('span'); s.textContent = label
  const c = document.createElement('code'); c.textContent = value
  b.append(s, c)
  return b
}

function part(text: string, key: string, cls = 'sel') {
  const b = document.createElement('button')
  b.type = 'button'; b.className = 'part ' + cls; b.dataset.key = key; b.textContent = text
  return b
}

function renderPublic() {
  const log = pub.logs.find(l => l.topics[0] === TRANSFER) ?? pub.logs[0]
  const receiver = topicAddr(log.topics[2])
  const amount = BigInt(log.data)
  const facts = $('public-facts')
  facts.append(
    fact('Status', pub.status, 'time'),
    fact('Block', pub.block.toLocaleString('en-US'), 'time'),
    fact('Time', when(pub.timestamp), 'time'),
    fact('From (sender)', pub.from, 'from'),
    fact('To (USDT contract)', pub.to, 'contract'),
    fact('Sender nonce', String(pub.nonce), 'nonce'),
    fact('Gas used', pub.gasUsed.toLocaleString('en-US'), 'gas'),
    fact('Transaction hash', short(pub.hash, 12), 'link'),
  )

  // call data: selector + 32-byte receiver + 32-byte amount
  const input = $('public-input')
  const body = pub.input.slice(10)
  input.append(part(pub.input.slice(0, 10), 'fn', 'fn'), part(body.slice(0, 24), 'pad', 'pad'), part(body.slice(24, 64), 'to'), part(body.slice(64, 128), 'amount'))

  const lg = $('public-log')
  const line = (label: string, node: Node) => { const d = document.createElement('div'); const l = document.createElement('span'); l.className = 'lbl'; l.textContent = label; d.append(l, node); return d }
  lg.append(line('event', part('Transfer(address,address,uint256)', 'fn', 'fn')))
  lg.append(line('from', part(topicAddr(log.topics[1]), 'from')))
  lg.append(line('to', part(receiver, 'to')))
  const amt = document.createElement('span')
  amt.append(part(log.data, 'amount'), document.createTextNode('  = ' + (Number(amount) / 1e18).toLocaleString('en-US') + ' USDT'))
  lg.append(line('amount', amt))

  const explain = $('public-explain')
  const show = (key: string) => {
    const n = notes[key]; if (!n) return
    explain.replaceChildren()
    const s = document.createElement('strong'); s.textContent = n.title
    const p = document.createElement('p'); p.textContent = n.text
    explain.append(s, p)
    document.querySelectorAll<HTMLElement>('[data-key]').forEach(el => el.classList.toggle('on', el.dataset.key === key))
  }
  document.addEventListener('click', e => {
    const el = (e.target as HTMLElement).closest<HTMLElement>('[data-key]')
    if (el?.dataset.key) show(el.dataset.key)
  })

  const list = $('public-reveals')
  for (const [k, v] of [
    ['Sender', pub.from],
    ['Receiver', receiver],
    ['Amount', (Number(amount) / 1e18).toLocaleString('en-US') + ' USDT'],
    ['Time', when(pub.timestamp) + ', block ' + pub.block.toLocaleString('en-US')],
    ['Call data', 'transfer(' + short(receiver, 6) + ', 10 USDT)'],
    ['Linkability', 'Anyone can list this sender\'s other transfers and see who they pay and how often.'],
  ]) {
    const li = document.createElement('li'); const b = document.createElement('b'); b.textContent = k
    const c = document.createElement('code'); c.textContent = v; li.append(b, c); list.append(li)
  }
  $('reveal-all').addEventListener('click', () => { list.hidden = !list.hidden; $('reveal-all').textContent = list.hidden ? 'Show everything this receipt reveals' : 'Hide the summary' })
  const a = $<HTMLAnchorElement>('public-link'); a.href = bsc(pub.hash); a.textContent = short(pub.hash, 8) + ' on BscScan'
}

function li(text: string) { const l = document.createElement('li'); l.textContent = text; return l }

function renderAnoma() {
  const plog = pub.logs.find(l => l.topics[0] === TRANSFER) ?? pub.logs[0]
  const amount = Number(BigInt(plog.data)) / 1e18
  $('cmp-public').append(
    li('Sender wallet: ' + short(pub.from, 6)),
    li('Receiver wallet: ' + short(topicAddr(plog.topics[2]), 6)),
    li('Amount: ' + amount + ' USDT, readable'),
    li('Call data: ' + ((pub.input.length - 2) / 2) + ' bytes, a plain transfer'),
    li('Logs: ' + pub.logs.length + ' token Transfer event'),
    li('Time: ' + when(pub.timestamp)),
  )
  $('cmp-anoma').append(
    li('Submitted by: ' + short(ano.from, 6) + ' (public)'),
    li('Sent to: the Anoma Protocol Adapter ' + short(ano.to, 6)),
    li('Shielded sender, receiver and amount: not readable in the receipt'),
    li('Call data: ' + ((ano.input.length - 2) / 2).toLocaleString('en-US') + ' bytes of proof and encrypted data'),
    li('Logs: ' + ano.logs.length + ' Protocol Adapter events'),
    li('Time: ' + when(ano.timestamp) + ' (public)'),
  )
  const tags = $('anoma-tags')
  // Group the logs the way the Anoma Explorer lists this transaction: 3 commitments (each with a 448-byte
  // resource payload and a 192-byte discovery payload) and 1 nullifier, which appears inside protocol event 7.
  const explorerCommitments = new Set([
    '0x7f59b4cd8e9ab80ba22bd1b2ff59406627b6023e7de2a38846ca7f8fcd78c8df',
    '0x8a86e3082720af8e3b581b02ac8847874a5742325af5dadfbb8fbaa5f5c9f837',
    '0xe68d1ece84278c2166e284091d3db6ed37ce0e35fe3fec79ff6073d9f533f202',
  ])
  const explorerNullifier = '82133c596382d9e507dde206588f7fd23f80a115df308844fd8a3b62bbc4c6b4'
  ano.logs.forEach((l, i) => {
    const id = l.topics[1]
    const bytes = (l.data.length - 2) / 2
    const row = document.createElement('div'); row.className = 'tag'
    const b = document.createElement('b')
    let shown = id ?? l.topics[0]
    if (id && explorerCommitments.has(id)) b.textContent = bytes >= 448 ? 'Commitment: encrypted resource' : 'Commitment: discovery payload'
    else if (l.data.includes(explorerNullifier)) { b.textContent = 'Protocol event carrying the nullifier'; shown = '0x' + explorerNullifier }
    else b.textContent = 'Protocol event ' + (i + 1)
    const c = document.createElement('code')
    c.textContent = short(shown, 10)
    const s = document.createElement('span'); s.className = 'muted'; s.textContent = bytes + ' bytes of data'
    row.append(b, c, s); tags.append(row)
  })
  const raw = $('anoma-raw')
  raw.textContent = 'input (' + ((ano.input.length - 2) / 2) + ' bytes): ' + ano.input + '\n\n' + ano.logs.map((l, i) => 'log ' + (i + 1) + ' topics: ' + l.topics.join(' ') + '\n  data: ' + l.data).join('\n')
  raw.style.whiteSpace = 'pre-wrap'
  const a = $<HTMLAnchorElement>('anoma-link'); a.href = bsc(ano.hash); a.textContent = short(ano.hash, 8)
  const e = $<HTMLAnchorElement>('anoma-explorer'); e.href = 'https://explorer.anoma.net/transactions/56_' + ano.hash + '_323'
}

// ---- SDK demo ----
let payAddress = ''
const hex = (u: Uint8Array) => '0x' + Array.from(u, b => b.toString(16).padStart(2, '0')).join('')
function status(text: string, cls = '') { const s = $('sdk-status'); s.textContent = text; s.className = 'status ' + cls }

async function makeKeys() {
  const btn = $<HTMLButtonElement>('make-keys')
  btn.disabled = true
  status('Loading the official Anoma App SDK…')
  try {
    const sdk = await import('@anomaorg/anoma-app-sdk')
    await sdk.initSdk()
    // Practice keys only: random, kept in memory, never saved or sent anywhere.
    const keyring = sdk.createUserKeyring()
    payAddress = sdk.getPayAddressFromKeyring(keyring)
    const d = sdk.decodePayAddress(payAddress)
    $('pay-address').textContent = payAddress
    const keys = $('pay-keys'); keys.replaceChildren()
    const add = (label: string, v: Uint8Array) => { const k = document.createElement('div'); k.className = 'kv'; const s = document.createElement('span'); s.textContent = label; const c = document.createElement('code'); c.textContent = hex(v); k.append(s, c); keys.append(k) }
    add('Authority public key (33 bytes)', d.authorityPublicKey)
    add('Discovery public key (33 bytes)', d.discoveryPublicKey)
    add('Encryption public key (33 bytes)', d.encryptionPublicKey)
    add('Nullifier key commitment (32 bytes)', d.nullifierKeyCommitment)
    $('sdk-out').hidden = false
    $<HTMLButtonElement>('check-address').disabled = false
    $<HTMLButtonElement>('tamper-address').disabled = false
    const bytes = Math.floor(payAddress.length * 6 / 8)
    status('Created with @anomaorg/anoma-app-sdk 2.0.1. The Pay Address is ' + payAddress.length + ' characters (about ' + bytes + ' bytes before encoding) and the SDK says it is ' + (sdk.isValidPayAddress(payAddress) ? 'valid' : 'not valid') + '.', 'ok')
  } catch (err) {
    status('The SDK could not load in this browser: ' + (err instanceof Error ? err.message : String(err)), 'bad')
  } finally { btn.disabled = false }
}

async function check(addr: string, label: string) {
  const sdk = await import('@anomaorg/anoma-app-sdk')
  const ok = sdk.isValidPayAddress(addr)
  status(label + ': the SDK says this Pay Address is ' + (ok ? 'valid.' : 'not valid. Its checksum caught the change.'), ok ? 'ok' : 'bad')
}

function tamper() {
  if (!payAddress) return
  const i = 20
  const ch = payAddress[i] === 'A' ? 'B' : 'A'
  const changed = payAddress.slice(0, i) + ch + payAddress.slice(i + 1)
  $('pay-address').textContent = changed
  void check(changed, 'One character changed')
}

// ---- quiz ----
const quiz = [
  { q: 'In the public USDT transfer, who can see the amount?', opts: ['Only the sender and receiver', 'Anyone who looks at the chain', 'Only BNB Chain validators'], a: 1, why: 'The amount sits in plain text in the call data and in the Transfer log.' },
  { q: 'What does the AnomaPay receipt show instead of readable wallets and amounts?', opts: ['Commitments and a nullifier', 'The receiver\'s name', 'Nothing at all is recorded'], a: 0, why: 'The receipt records commitments (encrypted resources) and a nullifier, plus public facts like time and the submitter.' },
  { q: 'What is still public about an AnomaPay transaction?', opts: ['Nothing', 'The time, the submitter and that it used AnomaPay', 'The shielded amount'], a: 1, why: 'Privacy of the shielded value does not hide that a transaction happened, when, or who submitted it.' },
  { q: 'What does an AnomaPay Pay Address contain?', opts: ['A bank account number', 'Four public keys packed into one string', 'A private key'], a: 1, why: 'It packs the authority, discovery and encryption public keys and a nullifier key commitment, plus a checksum.' },
]
let qi = 0, score = 0
function renderQuiz() {
  const box = $('quiz-box'); box.replaceChildren()
  if (qi >= quiz.length) {
    const p = document.createElement('p'); p.textContent = 'You scored ' + score + ' of ' + quiz.length + '.'
    const b = document.createElement('button'); b.className = 'btn'; b.type = 'button'; b.textContent = 'Try again'
    b.onclick = () => { qi = 0; score = 0; renderQuiz() }
    box.append(p, b); return
  }
  const item = quiz[qi]
  const pr = document.createElement('div'); pr.className = 'progress'; pr.textContent = 'Question ' + (qi + 1) + ' of ' + quiz.length
  const wrap = document.createElement('div'); wrap.className = 'q'
  const p = document.createElement('p'); p.textContent = item.q
  const opts = document.createElement('div'); opts.className = 'opts'
  const fb = document.createElement('div'); fb.className = 'feedback'; fb.setAttribute('aria-live', 'polite')
  item.opts.forEach((o, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'btn opt'; b.textContent = o
    b.onclick = () => {
      if (opts.dataset.done) return
      opts.dataset.done = '1'
      const right = i === item.a
      if (right) score++
      b.classList.add(right ? 'right' : 'wrong')
      if (!right) (opts.children[item.a] as HTMLElement).classList.add('right')
      fb.textContent = (right ? 'Correct. ' : 'Not quite. ') + item.why
      const n = document.createElement('button'); n.type = 'button'; n.className = 'btn primary'; n.textContent = qi + 1 < quiz.length ? 'Next question' : 'See score'
      n.onclick = () => { qi++; renderQuiz() }
      fb.append(document.createElement('br'), n)
    }
    opts.append(b)
  })
  wrap.append(p, opts, fb); box.append(pr, wrap)
}

renderPublic()
renderAnoma()
renderQuiz()
$('make-keys').addEventListener('click', () => void makeKeys())
$('check-address').addEventListener('click', () => { $('pay-address').textContent = payAddress; void check(payAddress, 'Original') })
$('tamper-address').addEventListener('click', tamper)
