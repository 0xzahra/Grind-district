import { node } from './fieldExercise.ts'
import { coachBar } from './coachBar.ts'
import { practiceMoney, type PracticeWallet } from './practiceWallet.ts'
import './makerEntry.css'

const launchSpec = {
  nfts: ['Enter marketplace', 'Set up a creator profile, make a collection and preview the artwork before you mint.'],
  agents: ['Open agent studio', 'Fill in a no-code brief and create a practice agent. Adding a token is optional.'],
  daos: ['Open token studio', 'Choose the terms, review a simulated fee and mint a practice token before you try a governance vote.'],
} as const
type MakerCourse = keyof typeof launchSpec

export function addMakerEntry(
  board: HTMLElement, id: string, wallet: PracticeWallet,
  pause: () => void, technical: () => boolean,
) {
  if (!(id === 'nfts' || id === 'agents' || id === 'daos')) return
  const course = id as MakerCourse
  const [buttonLabel, brief] = launchSpec[course]
  const panel = node('section', '', 'gd-maker-entry')
  const caption = node('small', 'Hands-on practice')
  const description = node('p', brief)
  const launch = node('button', buttonLabel, 'gd-maker-launch')
  launch.type = 'button'
  launch.setAttribute('aria-haspopup','dialog')
  const balance = node('span', '', 'gd-maker-budget')
  balance.setAttribute('role','status')
  const sync = () => { balance.textContent = 'Practice wallet ' + practiceMoney(wallet.balance()) }
  sync()
  const help = node('details')
  const reset = node('button', 'Restore starting balance')
  const sample = node('button', 'Use a sample $20 budget')
  reset.type = sample.type = 'button'
  reset.onclick = () => { wallet.reset(); sync() }
  sample.onclick = () => { wallet.useSampleBudget(); sync() }
  help.append(node('summary','About the practice wallet'), node('p','This practice session starts with a copy of your city play-money balance. Anything you spend or reset here leaves the city balance unchanged.'), reset, sample)
  panel.append(caption, description, launch, balance, help)
  board.append(panel)

  launch.onclick = async () => {
    if (launch.hasAttribute('aria-busy')) return
    pause()
    launch.setAttribute('aria-busy','true')
    launch.textContent = 'Opening…'
    const canOpen = () => launch.isConnected && !!launch.closest('dialog[open]') && launch.getClientRects().length > 0
    try {
      if (id === 'nfts') {
        const { openNftMarketplace } = await import('./nftMarketplace.ts')
        if (canOpen()) {
          launch.focus({ preventScroll:true })
          openNftMarketplace(wallet, sync, technical(), { onClose: sync, resetFunds: () => { wallet.useSampleBudget(); sync() } })
        }
      } else {
        const { mountMakerStudio } = await import('./makerStudio.ts')
        if (!canOpen()) return
        const dialog = node('dialog', '', 'gd-maker-shell')
        dialog.setAttribute('aria-label', id === 'agents' ? 'Agent studio' : 'Token studio')
        dialog.addEventListener('keydown', event => event.stopPropagation())
        const top = node('div', '', 'gd-maker-head')
        const title = node('strong', id === 'agents' ? 'Agent studio' : 'Token studio')
        const close = node('button', 'Close')
        close.type = 'button'
        close.onclick = () => dialog.close()
        top.append(title, close)
        const scroll = node('div', '', 'gd-maker-scroll')
        const manage = node('details', '', 'gd-maker-manage')
        const current = node('p', '')
        current.setAttribute('role','status')
        const syncDialog = () => { sync(); current.textContent = 'Available: ' + practiceMoney(wallet.balance()) + ' play money' }
        syncDialog()
        const trySample = node('button', 'Use a sample $20 budget')
        trySample.type = 'button'
        trySample.onclick = () => { wallet.useSampleBudget(); syncDialog() }
        manage.append(node('summary','Practice wallet'), current, trySample)
        const guide = coachBar(id === 'agents' ? 'Start with a small job and choose what your agent should ask you before doing.' : 'Set a purpose and supply, then review the details before you mint.')
        scroll.append(manage)
        dialog.append(top, scroll, guide.bar)
        const cleanup = mountMakerStudio(scroll, {
          mode: id === 'agents' ? 'agent' : 'token',
          funds: wallet,
          onComplete: syncDialog,
          onClose: () => dialog.close(),
          onCue: cue => guide.say(cue),
        })
        dialog.onclose = () => {
          guide.dismiss()
          cleanup()
          dialog.remove()
          sync()
          if (canOpen()) launch.focus({ preventScroll:true })
        }
        document.body.append(dialog)
        dialog.showModal()
      }
      launch.textContent = buttonLabel
    } catch {
      launch.textContent = 'Try again: ' + buttonLabel
    } finally { launch.removeAttribute('aria-busy') }
  }
}
