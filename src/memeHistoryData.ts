/** Original text and fixed research sources for the game's five listed meme assets. */
type HistorySource = { readonly label: string; readonly url: string }
export type MemeHistory = {
  readonly id: string
  readonly symbol: string
  readonly name: string
  readonly color: string
  readonly hook: string
  readonly cultureDate: string
  readonly culture: string
  readonly tokenDate: string
  readonly network: string
  readonly token: string
  readonly collectible?: string
  readonly practical: string
  readonly sources: readonly HistorySource[]
}

const STORIES: readonly MemeHistory[] = [
  {
    id: 'doge', symbol: 'DOGE', name: 'Dogecoin', color: '#f4c969', hook: 'A photo with a second life', cultureDate: '2010 · Photo', tokenDate: '2013 · Launch', network: 'Dogecoin network',
    culture: 'Atsuko Sato posted a photo of Kabosu, her Shiba Inu, in 2010. People turned the sideways glance into a meme and gave the dog an imaginary voice in colourful text.',
    token: 'Billy Markus and Jackson Palmer launched Dogecoin as a joke in December 2013. DOGE is a coin on its own blockchain, not an Ethereum or Solana token.',
    collectible: 'The Dogecoin Foundation ran a Kabosu plush campaign with Makeship that ended in January 2023. The plush was a separate collectible, not a benefit that came with DOGE.',
    practical: 'A familiar mascot does not tell you which network an asset uses.',
    sources: [
      { label: 'Know Your Meme · Doge', url: 'https://knowyourmeme.com/sensitive/memes/doge' },
      { label: 'Dogepedia · Dogecoin history', url: 'https://dogecoin.com/dogepedia/articles/history-of-dogecoin/' },
      { label: 'Makeship · Ended foundation campaign', url: 'https://www.makeship.com/products/kabosu-plush' },
    ],
  },
  {
    id: 'shib', symbol: 'SHIB', name: 'Shiba Inu', color: '#ffac78', hook: 'Same breed, different network', cultureDate: '2010s · Internet culture', tokenDate: '2020 · Launch', network: 'Ethereum · ERC-20 token',
    culture: 'Doge put Shiba Inu dogs at the centre of an online fandom. Different dogs and reaction images joined that fandom; Shiba Inu is a breed, not the name of a single mascot.',
    token: 'SHIB launched on Ethereum in 2020. It borrows the same breed for its identity, but it is an Ethereum token and not part of the Dogecoin network.',
    practical: 'Matching mascots do not mean matching assets. Compare the network and token identity first.',
    sources: [
      { label: 'Know Your Meme · Shiba Inus', url: 'https://knowyourmeme.com/memes/shiba-inus-shibes' },
      { label: 'Shiba Inu · Token history', url: 'https://shib.io/tokens/shib' },
    ],
  },
  {
    id: 'pepe', symbol: 'PEPE', name: 'Pepe', color: '#a8e185', hook: 'From a comic to a reaction', cultureDate: 'Mid-2000s · Comic', tokenDate: 'April 2023 · Launch', network: 'Ethereum · ERC-20 token',
    culture: 'Matt Furie drew Pepe the Frog in his comic Boy’s Club. Internet users remixed the character into reaction images. Some later uses carried hateful meanings that Furie and his publisher rejected.',
    token: 'A separate PEPE token appeared on Ethereum in April 2023. The token takes its name from the character; holding it does not give you rights to the comic or its artwork.',
    practical: 'A familiar drawing is not evidence that a token comes from the original artist.',
    sources: [
      { label: 'Know Your Meme · Pepe the Frog', url: 'https://knowyourmeme.com/memes/pepe-the-frog' },
      { label: 'Fantagraphics · Publisher statement', url: 'https://blog.fantagraphics.com/truthaboutpepe/' },
      { label: 'Etherscan · Contract creation', url: 'https://etherscan.io/tx/0x2afae7763487e60b893cb57803694810e6d3d136186a6de6719921afd7ca304a' },
    ],
  },
  {
    id: 'wif', symbol: 'WIF', name: 'dogwifhat', color: '#f5aed4', hook: 'The photo came first', cultureDate: '2019 · Avatar trend', tokenDate: 'November 2023 · Mint', network: 'Solana · SPL token',
    culture: 'A photo of a Shiba Inu named Achi in a knitted pink hat spread as a profile-picture joke in gaming circles in 2019, years before WIF.',
    token: 'WIF is a Solana token first minted in November 2023. The photo and the token are different things; a balance in the token does not give you ownership of the picture.',
    practical: 'A ticker is just a label. On Solana, the mint address identifies which token it is.',
    sources: [
      { label: 'Know Your Meme · dogwifhat', url: 'https://knowyourmeme.com/sensitive/memes/dogwifhat' },
      { label: 'Solscan · WIF token record', url: 'https://solscan.io/token/EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm' },
      { label: 'Crypto Risk Metrics · Historical mint, p. 12', url: 'https://crypto-risk-metrics.com/wp-content/uploads/2025-06-10-White-paper-Dogwifhat-FFG-10G31SK86.pdf#page=12' },
    ],
  },
  {
    id: 'bonk', symbol: 'BONK', name: 'Bonk', color: '#ffd28d', hook: 'From a sound effect to an airdrop', cultureDate: '2019 · Remix', tokenDate: 'December 2022 · Airdrop', network: 'Solana · SPL token',
    culture: 'An edited dog clip with a cartoon “bonk” sound spread in 2019. It evolved into a reaction format that people remixed with characters such as Cheems.',
    token: 'BONK is a separate Solana token. In December 2022 it was distributed to people active in the Solana community through an airdrop, a distribution sent to eligible wallets.',
    practical: 'Receiving a token is not a reason to trust an unexpected claim link or sign a transaction.',
    sources: [
      { label: 'Know Your Meme · Bonk reaction', url: 'https://knowyourmeme.com/memes/bonk-cheems' },
      { label: 'Solana Foundation · 2022 distribution', url: 'https://solana.com/news/solana-solstice-2023-community-review' },
    ],
  },
]

export const memeHistories: readonly MemeHistory[] = STORIES
export const memeHistoryFor = (id: string): MemeHistory | undefined => STORIES.find((story) => story.id === id)

export function memeHistoryCaption(story: MemeHistory): string {
  return [
    `${story.name} (${story.symbol}) · Meme history`,
    `Internet culture — ${story.culture}`,
    `On-chain asset — ${story.token}`,
    ...(story.collectible ? [`Physical collectible — ${story.collectible}`] : []),
    `What to remember — ${story.practical}`,
    'Education only. In-game trading uses play money.',
    ...story.sources.map(({ label, url }) => `${label}: ${url}`),
  ].join('\n\n')
}
