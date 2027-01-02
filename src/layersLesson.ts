// Lesson content: all rights reserved, see LESSONS-LICENSE.md. Not covered by the MIT license.
// One authored lesson, with matching lines for the existing Hausa locale.
type Pair = readonly [en: string, ha: string]

const cards: Pair[] = [
  ['Think of the school’s payment ledger: someone records payments, people agree on their order, others can check the records, and disputes get resolved.',
   'Ka ɗauka makaranta tana da littafin biyan kuɗi: wani ya rubuta biyan, a yarda da jerinsu, kowa mai izini ya duba bayanan, sannan a warware saɓani.'],
  ['Execution runs transactions and smart contracts, while consensus lets the network agree on which blocks to accept and in what order.',
   'Execution shi ne aiwatar da ma’amaloli da smart contracts. Consensus kuwa shi ne yadda kwamfutocin cibiyar ke yarda da tubalan da za su karɓa da jerinsu.'],
  ['Data availability (DA) means people can get the transaction data they need to verify the result when it is published, not that it will be stored forever.',
   'Data availability (DA) na nufin ana iya samun bayanan ma’amaloli don a duba sakamakon lokacin da aka wallafa su. Ba wai za a ajiye su har abada ba.'],
  ['Settlement is where the result is accepted under the system’s rules, such as by checking a proof or allowing time for a challenge.',
   'Settlement shi ne tabbatar da sakamakon bisa ƙa’idar tsarin, misali ta duba shaida ko ta ba da lokacin ƙalubalantar sakamakon.'],
  ['A monolithic design keeps all four jobs on one network, like Solana’s base chain; keeping apps together can help them work with each other directly.',
   'A tsarin monolithic, blockchain ɗaya ke yin ayyukan nan huɗu, kamar babbar cibiyar Solana. Hakan na iya sauƙaƙa yadda manhajoji ke aiki da juna.'],
  ['A modular design splits the jobs across layers; a rollup may process transactions for lower fees but rely on other layers for data and settlement.',
   'A tsarin modular, ana raba ayyukan tsakanin matakai. Rollup na iya aiwatar da ma’amaloli da ƙaramin kuɗin aiki, amma ya dogara da wasu matakai don wallafa bayanai da tabbatar da sakamako.'],
  ['Base and Arbitrum One are Ethereum rollups: a sequencer orders their L2 transactions, while they publish batch data and submit commitments to Ethereum.',
   'Base da Arbitrum One rollups ne na Ethereum. Na’urar da ake kira sequencer ke jera ma’amalolinsu a L2; ana wallafa bayanan rukuni da shaidar taƙaitarsu a Ethereum.'],
  ['Celestia can order and publish rollup data without running the rollup’s smart contracts; the rollup still needs its own rules for execution and settlement.',
   'Celestia na iya jera bayanan rollup ta wallafa su ba tare da aiwatar da smart contracts ɗinsa ba. Rollup ɗin har yanzu yana buƙatar ƙa’idar aiwatarwa da tabbatar da sakamako.'],
  ['L1 means a base chain, L2 builds on one, and an app-specific chain built on an L2 is often called L3; “L0” describes connecting infrastructure in some ecosystems.',
   'L1 shi ne tushen blockchain, L2 kuwa yana ginawa a kansa. Ana yawan kiran cibiyar manhaja da aka gina a kan L2 da L3; wasu tsare-tsare sukan kira hanyar haɗa cibiyoyi L0.'],
]
const applied: Pair = [
  'A friend sees “included” on Base. The rollup has recorded the transfer, but that alone does not show final settlement on Ethereum.',
  'Abokinka ya ga “included” a Base. An saka ma’amalar a cikin wani tubali a Base, amma wannan kaɗai bai nuna cewa an gama tabbatar da ita a Ethereum ba.',
]
const deeper: Pair = [
  'Compare where data is published, who can verify the state, and what happens if the sequencer stops. A bridge adds a separate dependency.',
  'A tantance inda ake wallafa bayanai, wa zai iya duba halin cibiyar, da abin da zai faru idan sequencer ya tsaya. Hanyar haɗa cibiyoyi (bridge) ma wani abin dogaro ne daban.',
]
const title: Pair = ['Layers 0, 1, 2 and 3', 'Matakan blockchain: 0, 1, 2 da 3']
const quiz: Array<{ prompt: Pair; options: Pair[]; answer: number; hint: Pair }> = [
  { prompt: ['A rollup posts a result but nobody can get the transaction data. Which job is missing?', 'Rollup ya fitar da sakamako, amma ba a iya samun bayanan ma’amaloli. Wane aiki ne bai cika ba?'],
    options: [['Data availability', 'Samar da bayanai don dubawa'], ['Execution', 'Aiwatar da ma’amaloli'], ['Consensus', 'Yarda kan jerin tubala'], ['Settlement', 'Tabbatar da sakamako']], answer: 0,
    hint: ['A result is not the data people need to check it.', 'Sakamako ba ya maye gurbin bayanan da ake buƙata don a duba shi.'] },
  { prompt: ['Which is the base chain in this stack: Ethereum or Base?', 'Wanne ne tushen wannan tsari: Ethereum ko Base?'],
    options: [['Base', 'Base'], ['Ethereum', 'Ethereum'], ['The wallet', 'Walat'], ['The bridge', 'Hanyar haɗa cibiyoyi']], answer: 1,
    hint: ['Ethereum is L1; Base is a rollup on top of it.', 'Ethereum shi ne L1; Base kuwa rollup ne a kansa.'] },
  { prompt: ['A sequencer marks a transfer “included.” What do you know?', 'Sequencer ya nuna “included” a kan ma’amala. Me ka tabbatar?'],
    options: [['Ethereum has finalised it', 'An gama tabbatar da ita a Ethereum'], ['The recipient has withdrawn it', 'Mai karɓa ya riga ya cire kuɗin'], ['It was included on the rollup', 'An saka ta a cikin tubali a rollup'], ['All of its data is archived forever', 'An adana duk bayananta har abada']], answer: 2,
    hint: ['An L2 inclusion is not the same as final L1 settlement.', 'Saka ma’amala a L2 bai zama daidai da gama tabbatar da ita a L1 ba.'] },
  { prompt: ['What is a common label for a game-specific chain built on an L2?', 'Wane suna aka saba ba wa cibiyar wasa da aka gina a kan L2?'],
    options: [['Layer 0', 'Mataki na 0'], ['Layer 1', 'Mataki na 1'], ['Layer 2', 'Mataki na 2'], ['Layer 3', 'Mataki na 3']], answer: 3,
    hint: ['An app-specific chain on an L2 is often called L3, though labels vary.', 'Ana yawan kiran cibiyar manhaja da aka gina a kan L2 da L3, amma sunaye na iya bambanta.'] },
]
export const LAYERS_PARAGRAPHS = [...cards.map((card) => card[0]), 'Sources: ethereum.org/developers/docs/scaling/optimistic-rollups/ and /developers/docs/data-availability/; docs.celestia.org/learn/celestia-101/data-availability/.']
export const LAYERS_QUESTIONS = quiz.map(({ prompt, options, answer, hint }) => ({ prompt: prompt[0], choices: options.map(([en]) => en), answer, hint: hint[0] }))
export const LAYERS_APPLIED = applied[0]
export const LAYERS_DEEPER = deeper[0]
export const LAYERS_HAUSA: Readonly<Record<string, string>> = Object.fromEntries([
  title, ...cards, applied, deeper, ...quiz.flatMap(({ prompt, options, hint }) => [prompt, ...options, hint]),
])
