// The mentor receives only a stage and an authored course ID. Never pass quiz
// choices, answer keys, typed questions or account information here.
import { practical, type Practical } from '../api/_practice.ts'
import { projects } from './labScenarios.ts'
import { node, safetyCheck } from './fieldExercise.ts'
import './practiceLab.css'
import './zahraGuide.css'

type Stage = 'watch' | 'retry' | 'check' | 'end'
const coach: Record<Stage, string> = {
  watch: 'Tell me what changed in this clip. If you missed a step, replay it before you move on.',
  retry: 'Look at the example again and ask what changed first. You can retry without starting the lesson over.',
  check: 'Make a prediction before you choose. If you need more context, use Replay clue to revisit just this part.',
  end: 'Check for any decisions you skipped. Completing a practice run on its own does not award a certificate.',
}

// Keep guidance relevant to the topic even when the course follows the
// direct quiz route. This mapping selects examples, not completion rules.
const examples: Record<string, Practical> = {
  internet: 'agents', webEras: 'agents', building: 'agents', apps: 'agents',
  money: 'p2pSharks', stables: 'p2pSharks', records: 'p2pSharks', swapFees: 'p2pSharks',
  redFlags: 'scams', wallets: 'scams', custody: 'scams', w2Boss: 'scams', explorer: 'scams',
  solCheck: 'scams', quantumKeys: 'scams', challenge: 'scams',
  chainBlocks: 'airdrops', chainTypes: 'airdrops', staking: 'airdrops', layers: 'airdrops',
  chainTraits: 'daos', trilemma: 'daos', chainHistory: 'daos', w4Boss: 'daos',
  carbon: 'community', content: 'community', marketing: 'community', speaking: 'community',
  listening: 'community', conversation: 'community', ethics: 'community', timePaths: 'community',
  defi: 'risk', liquidity: 'risk', stockTokens: 'risk', spot: 'risk', marketCaps: 'risk',
  topDown: 'risk', moneyPaths: 'risk', memes: 'risk', flowRead: 'risk', cycleRisk: 'risk',
}

export function lessonMentor(id: string, stage: Stage, pause: () => void) {
  const button = node('button', '', 'gd-lesson-guide')
  button.setAttribute('aria-label', 'Zahra · lesson guide')
  button.title = 'Zahra'
  const avatar = node('span', '', 'gd-guide-face')
  avatar.setAttribute('aria-hidden', 'true')
  button.append(avatar)
  if (stage === 'retry') button.classList.add('gd-guide-retry')
  button.onclick = () => {
    pause()
    const panel = node('dialog', '', 'gd-lab gd-lesson-advice')
    panel.setAttribute('aria-label', 'Zahra · lesson guide')
    const body = node('section', '', 'gd-lab-body')
    const heading = node('h2', 'Zahra', 'gd-guide-face')
    body.append(heading, node('p', coach[stage]))
    const lab: Practical = practical(id) ? id : examples[id] ?? 'builderPaths'
    if (stage === 'check' || stage === 'retry') {
      // Keep the graded prompt separate from authored case explanations.
      body.append(node('p', 'I can help you work through the example, but the choice is yours.'))
    } else {
      const role = node('details', '', 'gd-field')
      role.append(node('summary', 'What could I work on?'), node('strong', 'Without code'),
        node('p', projects[lab].plain), node('strong', 'Technical mode'), node('p', projects[lab].technical))
      body.append(role, safetyCheck(lab))
    }
    const close = node('button', 'Back to lesson')
    close.onclick = () => panel.close()
    const footer = node('footer')
    footer.append(close)
    panel.append(body, footer)
    document.body.append(panel)
    // The current clip owns its mentor. A route change must not strand the
    // dialog or advance a quiz because someone used a key inside the guide.
    const observer = new MutationObserver(() => { if (!button.isConnected) panel.close() })
    observer.observe(button.closest('#sheet') ?? button.closest('.studio') ?? button.parentElement!, { childList: true, subtree: true })
    panel.addEventListener('keydown', e => e.stopPropagation())
    panel.onclose = () => { observer.disconnect(); panel.remove() }
    panel.showModal()
  }
  return button
}
