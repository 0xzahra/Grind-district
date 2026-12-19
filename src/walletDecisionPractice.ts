/**
 * Practice inside the two existing Campus wallet lessons. No wallet, chain,
 * storage, account, scoring or network calls. Passing the lesson is unchanged.
 */
type Decision = {
  topic: string
  setup: string
  question: string
  choices: readonly [string, string, string]
  right: number
  explain: string
  retry: string
}
export const walletDecisions: readonly Decision[] = [
  {
    topic: 'Custodial wallets',
    setup: 'Amina uses an exchange that holds the keys and signs withdrawals. She can sign in, but withdrawals are paused.',
    question: 'Who can authorize a withdrawal from that account?',
    choices: ['Amina, by resetting her password', 'The custodian that holds the keys', 'Anyone who knows the account address'],
    right: 1,
    explain: 'The exchange is the custodian. Amina can request a withdrawal, but her login does not let her sign it herself.',
    retry: 'Signing in and signing a transfer are different. Who actually holds the signing keys?',
  },
  {
    topic: 'Non-custodial wallets',
    setup: 'Bola sets up a self-custody wallet on her phone. Its only recovery method is an offline backup that she controls. The phone breaks.',
    question: 'How can Bola regain access?',
    choices: ['Ask the app company to reset ownership', 'Use her public receiving address', 'Restore with her own backup using the trusted wallet'],
    right: 2,
    explain: 'Non-custodial means Bola controls the keys, not the app company. In this setup, losing both the phone and the backup would mean losing access. Never share the backup.',
    retry: 'The address is public. The app company has no backup in this setup. What does Bola still control?',
  },
  {
    topic: 'Multisig',
    setup: 'A campus club uses a 2-of-3 multisig for its event budget. Each officer controls a separate key. Only Ada has approved the printer invoice.',
    question: 'What would meet the approval rule?',
    choices: ['A second officer checks the same invoice and approves', 'Ada approves twice with the same key', 'The printer sends a receipt'],
    right: 0,
    explain: 'A multisig (multisignature wallet) requires a set number of distinct authorized signers. Two of these three must approve the same transaction; all three are not required.',
    retry: 'Count distinct authorized signers, not clicks. One officer has approved; how many more are needed?',
  },
  {
    topic: 'Multichain wallets',
    setup: 'The club’s multichain wallet shows 20 practice USDC on Base and zero on Ethereum. Its supplier accepts USDC only on Ethereum.',
    question: 'Does switching the network to Ethereum move the 20 USDC there?',
    choices: ['Yes, if the receiving address looks the same', 'No. Stop and agree on a supported payment network', 'Yes, because both screens say USDC'],
    right: 1,
    explain: 'Multichain means one wallet can work with more than one blockchain. Switching the view does not move funds. Even the same-looking address or token symbol can have a separate balance on each network.',
    retry: 'Look at which chain records the balance. A network selector changes what you see, not where the funds are.',
  },
]
const reading = [
  ['Ethereum.org: wallet ownership', 'https://ethereum.org/en/wallets/'],
  ['Safe: owners and approval thresholds', 'https://docs.safe.global/advanced/smart-account-concepts'],
  ['MetaMask: addresses on different networks', 'https://support.metamask.io/getting-started/the-ethereum-address-format-and-why-it-matters-when-using-metamask/'],
]
export const hasWalletDecisions = (id: string) => id === 'wallets' || id === 'custody'
function element<K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = '') {
  const el = document.createElement(tag); el.textContent = text; el.className = cls; return el
}
export function walletDecisionPractice(pause: () => void, englishUI: boolean) {
  const fold = element('details', '', 'st-wallet-decisions')
  const label = element('summary', englishUI ? 'Try four wallet decisions' : 'Try four wallet decisions (English)')
  const panel = element('section', '', 'st-panel')
  fold.lang = 'en'
  panel.setAttribute('aria-label', 'Wallet decisions')
  fold.append(label, panel)
  let index = 0
  const button = (text: string, fn: () => void, cls = '') => {
    const b = element('button', text, cls); b.type = 'button'; b.onclick = fn; return b
  }
  function draw(focus: boolean) {
    panel.replaceChildren()
    const item = walletDecisions[index]
    const title = element('h3', item?.topic ?? 'Four wallet decisions complete')
    title.tabIndex = -1
    if (item) {
      const progress = element('small', 'Practice only · Play money · ' + (index + 1) + ' of ' + walletDecisions.length)
      const scenario = element('p', item.setup)
      const question = element('strong', item.question)
      const answers = element('div', '', 'st-wallet-choices')
      answers.setAttribute('role', 'group'); answers.setAttribute('aria-label', item.question)
      const feedback = element('p', '', 'st-note')
      feedback.setAttribute('role', 'status'); feedback.setAttribute('aria-live','polite')
      const forward = button(index + 1 < walletDecisions.length ? 'Next decision' : 'See recap', () => { index++; draw(true) }, 'st-go')
      item.choices.forEach((choice, n) => {
        const b = button(choice, () => {
          const correct = n === item.right
          feedback.textContent = (correct ? 'Correct. ' : 'Not quite. ') + (correct ? item.explain : item.retry)
          if (correct) {
            answers.querySelectorAll('button').forEach(option => { option.disabled = true })
            panel.append(forward); forward.focus()
          }
        }, 'st-choice')
        answers.append(b)
      })
      panel.append(progress, title, scenario, question, answers, feedback)
    } else {
      panel.append(title, element('p', 'Custody asks who controls the keys. Multisig asks how many signers must approve. Multichain asks which network holds the balance. These are separate questions about the same wallet.'))
      panel.append(button('Back to the lesson', () => { fold.open = false; label.focus() }, 'st-go'))
      panel.append(button('Practise again', () => { index = 0; draw(true) }))
      const refs = element('details', '', 'st-more')
      refs.append(element('summary', 'Sources'))
      for (const [name, url] of reading) {
        const link = element('a', name); link.href = url!; link.target = '_blank'; link.rel = 'noopener noreferrer'; refs.append(link)
      }
      panel.append(refs)
    }
    if (focus) title.focus()
  }
  fold.addEventListener('toggle', () => { if (fold.open) pause() })
  draw(false)
  return fold
}
