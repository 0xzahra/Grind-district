// Studio Preview only. Real wallet information is read-only; the new
// purchased-play-credit flow is a sandbox demonstration, never a transfer.
import { verifyGameWalletAddress, readGameWalletFunds } from './privyWallet.ts'
import './studioWalletPacks.css'
import {STUDIO_TEST_CATALOG,testCatalogItem} from './studioTestCatalog.ts'
import {defaultTestCheckout,testCheckoutBuildEnabled,GAME_CREDIT_CONFIRMATIONS,type TestCheckoutOrder} from './studioTestCheckout.ts'

import { GAME_CREDIT_PACK_CENTS, gameCreditPackQuote, type GameCreditPackCents } from './gameCreditPacks.ts'

const cash = (cents: number) => (cents / 100).toFixed(2)
const game = (n: number) => n.toLocaleString('en-US')
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = '') => {
  const n = document.createElement(tag)
  if (text) n.textContent = text
  if (cls) n.className = cls
  return n
}
const button = (label: string, action: () => void, cls = 'swp-key') => {
  const b = el('button', label, cls); b.type = 'button'; b.onclick = action; return b
}
const validAddress = (a: string) => /^0x[0-9a-fA-F]{40}$/.test(a)

/** Explicitly requested public-balance read only; no approval/signature, private key or transaction. */
export function studioRealWalletCard(options: {
  signedIn: boolean
  ownerName?: string
  ownerHandle?: string
  onBuy: () => void
  address?: () => Promise<string>
  funds?: (address: string) => Promise<{ usdc: string; eth: string }>
}) {
  const getAddress = options.address ?? verifyGameWalletAddress
  const getFunds = options.funds ?? readGameWalletFunds
  const root = el('section', '', 'studio-real-wallet swp-card')
  const status = el('p', '', 'swp-status'); status.setAttribute('role', 'status')
  const identity = el('div', '', 'swp-wallet-info')
  const receipt = el('div', '', 'swp-receive'); receipt.hidden = true
  const values = el('div', '', 'swp-funds')
  const title = el('div', '', 'swp-card-head')
  const label = el('div','','swp-wallet-title')
  label.append(el('small','YOUR PRIVATE WALLET','swp-wallet-kicker'),el('div','Real wallet','swp-title'))
  title.append(label, el('span', 'Base · Privy', 'swp-badge'))
  const owner = el('div','','swp-wallet-owner')
  if(options.signedIn && options.ownerName?.trim()) {
    owner.append(el('strong',options.ownerName.trim()))
    if(options.ownerHandle && options.ownerHandle!=='guest')owner.append(el('small','@'+options.ownerHandle))
  }else owner.hidden=true
  let request = 0
  let verified = ''
  const verify = async () => {
    if (!options.signedIn) return ''
    const a=await getAddress()
    return validAddress(a)?a:''
  }
  const paint = () => {
    identity.replaceChildren()
    if (!verified) {
      identity.append(el('p', options.signedIn ? 'Verify your wallet to view balances or receive funds.' : 'Sign in with email, Google or X to access your private wallet.', 'swp-muted'))
      return
    }
    identity.append(el('code', verified.slice(0, 8) + '…' + verified.slice(-6), 'swp-address'))
  }
  const showFunds = (usdc = '—', eth = '—') => {
    values.replaceChildren()
    for (const [label, amount] of [['USDC · Base', usdc], ['ETH · gas', eth]]) {
      const row = el('div'); row.append(el('small', label), el('strong', amount)); values.append(row)
    }
  }
  const noWallet=() => {
    verified='';paint();showFunds();receipt.hidden=true;receipt.replaceChildren()
    status.textContent=options.signedIn?'No current embedded Base wallet. Sign in with email, Google or X again.':'Sign in to access your own private wallet.'
  }
  const refresh = button('Check balances', () => {
    const id=++request;refresh.disabled=true;receipt.hidden=true
    status.textContent='Verifying your wallet and checking public Base balances…'
    void (async()=>{
      try {
        const a=await verify()
        if(id!==request||!root.isConnected)return
        if(!a){noWallet();return}
        verified=a;paint()
        const v=await getFunds(a)
        if(id!==request||!root.isConnected)return
        showFunds(v.usdc,v.eth);status.textContent='Real crypto, separate from play money.'
      }catch{
        if(id!==request||!root.isConnected)return
        noWallet();status.textContent='Wallet or balance unavailable. Try again; no funds were moved.'
      }finally{refresh.disabled=false}
    })()
  })
  const receive = button('Receive crypto', () => {
    if (!receipt.hidden) { receipt.hidden=true;receipt.replaceChildren();return }
    const id=++request;receive.disabled=true;status.textContent='Verifying your own wallet…'
    void (async()=>{
      try {
        const a=await verify()
        if(id!==request||!root.isConnected)return
        if(!a){noWallet();return}
        verified=a;paint();receipt.hidden=false;status.textContent='Verified public address on Base.'
        const full=el('code',a,'swp-address swp-full-address')
        const copy=button('Copy public address',()=>{
          copy.disabled=true
          void (async()=>{
            try {
              if(await verify()!==a||!root.isConnected){receipt.hidden=true;noWallet();return}
              if(!navigator.clipboard){status.textContent='Copy unavailable. Select the address.';return}
              await navigator.clipboard.writeText(a);copy.textContent='Copied'
            }catch{status.textContent='Could not verify and copy wallet address. Try again.'}
            finally{copy.disabled=false}
          })()
        })
        receipt.replaceChildren(el('strong','Your own Base deposit address'),full,copy,
          el('p','Receive Base USDC here; ETH on Base pays gas if sponsorship is unavailable. Check the network before sending. Never share your seed phrase or private key.','swp-muted'))
      }catch{if(id===request&&root.isConnected)noWallet()}
      finally{receive.disabled=false}
    })()
  })
  const buy = button('Buy game balance', options.onBuy, 'swp-key swp-primary')
  const actions = el('div', '', 'swp-actions'); actions.append(receive, refresh, buy)
  paint(); showFunds()
  root.append(title, owner, el('p', 'Real crypto belongs to you. It is separate from play money. This address is Base only; Solana wallet sign-in is a separate route.', 'swp-muted'), identity, values, actions, receipt, status)
  return root
}

/** Independent quote and review flow. No API calls, no signature, no state mutation. */
export function renderStudioBuyBalance(root: HTMLElement, options: {testCheckout?:ReturnType<typeof defaultTestCheckout>} = {}) {
  let chosen: GameCreditPackCents = 500
  let payment: 'embedded' | 'external' = 'embedded'
  const card = el('section', '', 'studio-buy-packs swp-card')
  const head = el('div', '', 'swp-card-head')
  head.append(el('h3', 'Buy game balance', 'swp-title'), el('span', 'TEST ONLY', 'swp-test-badge'))
  const disclaimer = el('p', 'Preview checkout. No real USDC, ETH or GRIND is sent, received or minted. Your saved game balance is not changed.', 'swp-test-note')
  const packs = el('div', '', 'swp-packs')
  const summary = el('dl', '', 'swp-summary')
  const walletMethods = el('div', '', 'swp-wallet-methods')
  const status = el('p', '', 'swp-status'); status.setAttribute('role', 'status')
  const review = el('div', '', 'swp-review'); review.hidden = true
  const reset = () => { review.hidden = true; review.replaceChildren(); status.textContent = '' }
  const draw = () => {
    const quote = gameCreditPackQuote(chosen)
    for (const b of packs.querySelectorAll<HTMLButtonElement>('button')) b.setAttribute('aria-pressed', String(Number(b.dataset.pack) === chosen))
    for (const b of walletMethods.querySelectorAll<HTMLButtonElement>('button')) b.setAttribute('aria-pressed', String(b.dataset.payment === payment))
    summary.replaceChildren()
    for (const [k, v] of [['You pay', cash(quote.totalCents) + ' USDC'], ['2% fee (included)', cash(quote.feeCents) + ' USDC'], ['Net pack payment', cash(quote.netCents) + ' USDC'], ['Game balance received', '$' + game(quote.gameDollars) + ' in-game']] as const) {
      summary.append(el('dt', k), el('dd', v))
    }
  }
  for (const cents of GAME_CREDIT_PACK_CENTS) {
    const q = gameCreditPackQuote(cents)
    const b = button('', () => { chosen = cents; reset(); draw() }, 'swp-pack')
    b.dataset.pack = String(cents)
    b.append(el('strong', '$' + game(q.gameDollars)), el('small', '$' + (cents / 100) + ' USDC'))
    packs.append(b)
  }
  for (const [id, label] of [['embedded', 'My Privy wallet'], ['external', 'External Base wallet']] as const) {
    const b = button(label, () => { payment = id; reset(); draw() })
    b.dataset.payment = id; walletMethods.append(b)
  }
  const begin = button('Review test purchase', () => {
    const quote = gameCreditPackQuote(chosen)
    review.hidden = false
    review.replaceChildren(el('strong', 'Confirm simulated purchase'),
      el('p', 'Test ' + cash(quote.totalCents) + ' USDC on Base via ' + (payment === 'embedded' ? 'your Privy wallet' : 'an external wallet') + ' for $' + game(quote.gameDollars) + ' play credits. No actual payment.'),
      button('Simulate successful purchase', () => {
        review.replaceChildren(el('strong', 'Test receipt'), el('p', '$' + game(quote.gameDollars) + ' would be added after a verified real payment.'), el('p', 'No funds moved. No credits were added to your account.'))
        status.textContent = 'Simulation complete.'
      }, 'swp-primary swp-key'), button('Cancel', reset))
  }, 'swp-primary swp-key')
  card.append(head, disclaimer, el('p', 'Choose a pack', 'swp-label'), packs, summary,
    el('p', 'Payment method (simulation)', 'swp-label'), walletMethods,
    el('p', 'Network gas would be separate if not sponsored. Purchased play credits cannot be withdrawn or transferred on-chain.', 'swp-muted'),
    begin, review, status)
  const test=options.testCheckout??(testCheckoutBuildEnabled(import.meta.env,__STUDIO_TITLE__&&__PREVIEW__)?defaultTestCheckout():null)
  if(test){
    const panel=el('section','','swp-test-ledger'), title=el('strong','Isolated Base Sepolia checkout'), note=el('p','Testnet tokens have no real value. This section never sends a transaction or changes the game save. The server records test credits separately.','swp-test-note'), info=el('div','','swp-test-details'), message=el('p','','swp-status');message.setAttribute('role','status')
    const balance=el('p','Isolated test ledger: not loaded','swp-muted'), resumeId=el('input','','swp-field');resumeId.placeholder='Test order ID';resumeId.setAttribute('aria-label','Test order ID');resumeId.autocomplete='off';resumeId.spellcheck=false
    let busy=false,order:TestCheckoutOrder|null=null
    const run=async(job:()=>Promise<void>)=>{if(busy)return;busy=true;for(const b of panel.querySelectorAll('button'))b.disabled=true;try{await job()}catch(e){message.textContent=(e as Error).message||'Test checkout unavailable'}finally{busy=false;for(const b of panel.querySelectorAll('button'))b.disabled=false}}
    const owned=el('p','Test inventory: not loaded','swp-muted'), shop=el('div','','swp-test-shop'), itemPick=el('select','','swp-field');itemPick.setAttribute('aria-label','Select isolated test item');const purchaseReview=el('div','','swp-test-details');let inventory:string[]=[]
    for(const item of STUDIO_TEST_CATALOG){const option=el('option',item.label+' · $'+game(item.cost));option.value=item.sku;itemPick.append(option)}
    const showBalance=async()=>{const [amount,items]=await Promise.all([test.balance(),test.inventory()]);inventory=items;balance.textContent='Isolated test ledger: $'+game(amount)+' test credits (not spendable in the live city)';owned.textContent='Test inventory: '+(items.length?items.map(x=>testCatalogItem(x).label).join(', '):'empty')}
    const choosePurchase=()=>{const item=testCatalogItem(itemPick.value);purchaseReview.replaceChildren(el('strong',item.label+' · $'+game(item.cost)+' test credits'),el('p',inventory.includes(item.sku)?'This test item is already owned; verification will not charge twice.':'Only the isolated ledger is debited. This grants a test entitlement, not a live wardrobe item or property.'),button('Confirm isolated test purchase',()=>{void run(async()=>{const result=await test.buy(item.sku);message.textContent=(result.already?'Already owned: ':'Purchased in test inventory: ')+item.label+'. Isolated balance $'+game(result.balance)+'.';purchaseReview.replaceChildren();await showBalance()})},'swp-primary swp-key'),button('Cancel test purchase',()=>purchaseReview.replaceChildren()))};itemPick.onchange=()=>purchaseReview.replaceChildren();shop.append(el('strong','Practice spending test credits'),el('p','Example items use the existing game prices. This is a separate test shop; no live item or save changes.','swp-muted'),itemPick,button('Review isolated test purchase',choosePurchase),purchaseReview,owned)
    const showOrder=(o:TestCheckoutOrder)=>{order=o;resumeId.value=o.orderId;info.replaceChildren();const expired=Date.now()>=o.expiresAt
      const hash=el('input','','swp-field');hash.placeholder='0x… Base Sepolia transaction hash';hash.setAttribute('aria-label','Base Sepolia transaction hash');hash.autocomplete='off';hash.spellcheck=false
      info.append(el('strong','Order '+o.orderId),el('p',expired?'This order is expired. Do not transfer; if a payment happened before expiry, you can verify its receipt.':'If testing, use ONLY your own linked wallet and Base Sepolia test USDC. Review every detail independently in your wallet. Do not send mainnet USDC.','swp-muted'),el('p','Network: Base Sepolia · 84532'),el('p','Test token contract:'),el('code',o.token,'swp-address'),el('p','Test payer:'),el('code',o.payer,'swp-address'),el('p','Isolated test payee:'),el('code',o.payee,'swp-address'),el('p','Exact test amount: '+cash(o.quote.totalCents)+' test USDC · '+game(o.quote.gameDollars)+' isolated test credits'),el('p','Expires '+new Date(o.expiresAt).toLocaleString()+'. Requires '+GAME_CREDIT_CONFIRMATIONS+' confirmations and Base L1 finality (usually around 20 minutes, may take longer). Save your order ID to resume verification.','swp-muted'),hash,button('Verify testnet receipt',()=>{void run(async()=>{if(order!==o)throw Error('Reopen the test order');message.textContent='Checking receipt independently on the test network…';const r=await test.confirm(hash.value.trim());message.textContent=(r.already?'Already verified: ':'Verified: ')+'$'+game(r.gameDollars)+' isolated test credits. No real funds moved by Grind District.';await showBalance()})},'swp-primary swp-key'))
    }
    panel.append(title,note,balance,button('Check isolated test balance',()=>{void run(showBalance)}),button('Open testnet order for selected pack',()=>{void run(async()=>{message.textContent='Verifying isolated test account…';test.reset();order=null;info.replaceChildren();showOrder(await test.create(chosen));message.textContent='Testnet order opened. No payment was made.'})},'swp-primary swp-key'),resumeId,button('Resume test order',()=>{void run(async()=>{test.reset();order=null;info.replaceChildren();showOrder(await test.resume(resumeId.value.trim()));message.textContent='Test order recovered. Do not make a second transfer.'})}),info,message)
    panel.append(shop);card.append(panel)
  }
  draw(); root.replaceChildren(card)
}
