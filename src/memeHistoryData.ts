/** Original text and fixed research sources for the game's meme library. */
type HistorySource = { readonly label: string; readonly url: string }
export type MemeHistory = {
  readonly id: string
  readonly symbol: string
  readonly name: string
  readonly color: string
  readonly hook: string
  readonly cultureDate: string
  readonly culture: string
  readonly tokenDate?: string
  readonly network?: string
  readonly token?: string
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

const EXTRA_TOKENS: readonly MemeHistory[] = [
  {"id":"popcat","symbol":"POPCAT","name":"Popcat","hook":"The click came before the coin","color":"#abdcf7","cultureDate":"2020 · Video remix","culture":"People turned images of a cat named Oatmeal into an open-mouth and closed-mouth reaction. A clicker game later let players pop the cat as many times as they wanted.","tokenDate":"2023 · Token launch","network":"Solana · SPL token","token":"POPCAT is a later Solana token based on the meme’s name and look. The original clicker and token are different projects.","practical":"A game score is not a token balance.","sources":[{"label":"Know Your Meme · Popcat","url":"https://knowyourmeme.com/memes/pop-cat/"},{"label":"Kraken · Asset statement","url":"https://assets-cms.kraken.com/files/51n36hrp/facade/cd95498a13cc9e1982f4f7437b8912157641cf20.pdf#page=1"}]},
  {"id":"pengu","symbol":"PENGU","name":"Pudgy Penguins","hook":"Penguins across three formats","color":"#fadc94","cultureDate":"2021 · NFT characters","culture":"Pudgy Penguins started as a collection of illustrated penguin characters. GIFs and reaction posts helped the characters travel beyond the original collection.","tokenDate":"2024 · Token launch","network":"Solana · SPL token","token":"PENGU is a separate token from the original Pudgy Penguins NFTs. Owning a token does not give you an original NFT.","practical":"Check whether you are looking at a toy, an NFT, or a fungible token.","sources":[{"label":"Know Your Meme · Pudgy Penguins","url":"https://knowyourmeme.com/memes/subcultures/pudgy-penguins-pengu"},{"label":"Pudgy Penguins · PENGU overview","url":"https://huddle.pudgypenguins.com/pengu"}],"collectible":"Pudgy Toys are physical merchandise featuring the characters. The toy is not the token or an original NFT."},
  {"id":"mog","symbol":"MOG","name":"Mog Coin","hook":"From slang to a token name","color":"#adedd4","cultureDate":"2010s · Internet slang","culture":"Online communities used mogging for outdoing or overshadowing someone, often by comparing appearance. The word later spread outside those communities.","tokenDate":"2023 · Token launch","network":"Ethereum · ERC-20 token","token":"Mog Coin launched as an Ethereum token and uses the slang as part of its identity. The token did not invent the word.","practical":"A slang term spreading online says nothing about how a token works.","sources":[{"label":"Know Your Meme · Mog Coin","url":"https://knowyourmeme.com/memes/mogging"},{"label":"Mog Coin · Project white paper","url":"https://mogcoin.xyz/wp-content/uploads/2025/08/Mog-Coin-Whitepaper.pdf#page=1"}]},
  {"id":"bome","symbol":"BOME","name":"Book of Meme","hook":"A project built around archiving memes","color":"#d6bafa","cultureDate":"Internet culture · Memes as an archive","culture":"Meme art gets reposted and remixed until its credits or earliest version can become hard to trace. The project draws on that wider culture rather than one original meme photograph.","tokenDate":"2024 · Token launch","network":"Solana · SPL token","token":"Book of Meme is a Solana token tied to Darkfarms’ meme-preservation project. The token and the archive concept are separate from the rights to individual works.","practical":"Buying a token does not buy copyright in an image.","sources":[{"label":"Know Your Meme · Book of Meme","url":"https://knowyourmeme.com/memes/subcultures/meme-coins"},{"label":"Book of Meme · Project site","url":"https://bookofmeme.net/"}]},
]

const CLASSICS: readonly MemeHistory[] = [
  {"id":"this-is-fine","symbol":"Classic","name":"This Is Fine","hook":"An internet original","color":"#abdcf7","cultureDate":"2013 · Webcomic","culture":"K. C. Green drew a dog calmly sitting in a room on fire for his comic Gunshow. The first panels became a reaction for acting as if an obviously bad situation is under control.","practical":"The mismatch between the image and the reaction is the joke.","sources":[{"label":"Know Your Meme · This Is Fine","url":"https://knowyourmeme.com/memes/this-is-fine"}]},
  {"id":"two-buttons","symbol":"Classic","name":"Two Buttons","hook":"An internet original","color":"#fadc94","cultureDate":"2014 · Webcomic","culture":"Jake Clark drew a sweating character stuck choosing between two buttons. Later edits relabelled the buttons to turn everyday contradictions into miniature dilemmas.","practical":"It works best when both choices are genuinely tempting.","sources":[{"label":"Know Your Meme · Two Buttons","url":"https://knowyourmeme.com/memes/daily-struggle-two-buttons"}]},
  {"id":"distracted-boyfriend","symbol":"Classic","name":"Distracted Boyfriend","hook":"An internet original","color":"#adedd4","cultureDate":"2015 · Stock photo","culture":"Antonio Guillem photographed a man looking back at a passerby while his partner notices. Meme versions turn each person into a label for an old priority, a new distraction, and the person caught between them.","practical":"Object labels can change a photo’s whole story.","sources":[{"label":"Know Your Meme · Distracted Boyfriend","url":"https://knowyourmeme.com/memes/distracted-boyfriend"}]},
  {"id":"drakeposting","symbol":"Classic","name":"Drakeposting","hook":"An internet original","color":"#d6bafa","cultureDate":"2015 · Music video","culture":"Two gestures from Drake’s Hotline Bling video became a reaction pair: one waves an option away, and the other approves its replacement.","practical":"The layout can be remade with different characters and original images.","sources":[{"label":"Know Your Meme · Drakeposting","url":"https://knowyourmeme.com/memes/drakeposting"}]},
  {"id":"nyan-cat","symbol":"Classic","name":"Nyan Cat","hook":"An internet original","color":"#abdcf7","cultureDate":"2011 · Animation remix","culture":"Chris Torres drew a pixel cat with a pastry body and a rainbow trail. It became widely known through a video that looped the animation with a Japanese Vocaloid song cover.","practical":"A single internet classic can have separate image and music credits.","sources":[{"label":"Know Your Meme · Nyan Cat","url":"https://knowyourmeme.com/sensitive/memes/nyan-cat"}]},
  {"id":"bongo-cat","symbol":"Classic","name":"Bongo Cat","hook":"An internet original","color":"#fadc94","cultureDate":"2018 · Animation remix","culture":"A small animated cat tapping its paws was remixed with bongos and then other instruments. New versions kept the tapping cat but changed the music or instrument.","practical":"Changing the sound can turn the same animation into a different joke.","sources":[{"label":"Know Your Meme · Bongo Cat","url":"https://knowyourmeme.com/memes/bongo-cat"}]},
  {"id":"pigeon","symbol":"Classic","name":"Is This a Pigeon?","hook":"An internet original","color":"#adedd4","cultureDate":"1990s · Anime scene","culture":"A character in The Brave Fighter of Sun Fighbird mistakes a butterfly for a pigeon. A still from the scene later became a template for confidently labelling something incorrectly.","practical":"The humour comes from the confident wrong answer.","sources":[{"label":"Know Your Meme · Is This a Pigeon?","url":"https://knowyourmeme.com/memes/is-this-a-pigeon/"}]},
  {"id":"surprised-pikachu","symbol":"Classic","name":"Surprised Pikachu","hook":"An internet original","color":"#d6bafa","cultureDate":"2018 · Reaction image","culture":"A still of Pikachu with its mouth open spread as a reaction to a consequence that should have been obvious.","practical":"The reaction is funnier when the setup practically gives away the outcome.","sources":[{"label":"Know Your Meme · Surprised Pikachu","url":"https://knowyourmeme.com/memes/surprised-pikachu"}]},
  {"id":"yelling-cat","symbol":"Classic","name":"Woman Yelling at a Cat","hook":"An internet original","color":"#abdcf7","cultureDate":"2019 · Two-image remix","culture":"An image of Taylor Armstrong from The Real Housewives of Beverly Hills was paired with an unrelated photo of Smudge the cat at a dinner table. The two sides became an argument-and-reaction format.","practical":"These pictures came from two unrelated moments.","sources":[{"label":"Know Your Meme · Woman Yelling at a Cat","url":"https://knowyourmeme.com/sensitive/memes/woman-yelling-at-a-cat"}]},
  {"id":"disaster-girl","symbol":"Classic","name":"Disaster Girl","hook":"An internet original","color":"#fadc94","cultureDate":"2005 · Photo","culture":"Dave Roth photographed his daughter Zoë looking toward the camera while firefighters carried out a training fire behind her. Later edits put her expression in front of unrelated disasters.","practical":"The photo’s real context differs from the story implied by the meme.","sources":[{"label":"Know Your Meme · Disaster Girl","url":"https://knowyourmeme.com/memes/disaster-girl"}]},
  {"id":"side-eye-chloe","symbol":"Classic","name":"Side Eyeing Chloe","hook":"An internet original","color":"#adedd4","cultureDate":"2013 · Video reaction","culture":"Chloe’s puzzled expression in a family video about a surprise Disneyland trip became a reaction image for scepticism and awkward moments.","practical":"A short reaction can take on a completely different meaning outside its video.","sources":[{"label":"Know Your Meme · Side Eyeing Chloe","url":"https://knowyourmeme.com/memes/side-eyeing-chloe"}]},
  {"id":"epic-handshake","symbol":"Classic","name":"Epic Handshake","hook":"An internet original","color":"#d6bafa","cultureDate":"1987 · Film scene","culture":"A greeting between Dutch and Dillon in the film Predator became a format for labelling two unlikely groups and the one thing they agree on.","practical":"The centre label is the unexpected thing they have in common.","sources":[{"label":"Know Your Meme · Epic Handshake","url":"https://knowyourmeme.com/sensitive/memes/epic-handshake"}]},
]

export const memeHistories: readonly MemeHistory[] = [...STORIES, ...EXTRA_TOKENS, ...CLASSICS]
export const memeHistoryFor = (id: string): MemeHistory | undefined => memeHistories.find((story) => story.id === id)

export function memeHistoryCaption(story: MemeHistory): string {
  return [
    `${story.name}${story.token ? ` (${story.symbol})` : ''} · Meme history`,
    `Internet culture — ${story.culture}`,
    ...(story.token ? [`On-chain asset — ${story.token}`] : []),
    ...(story.collectible ? [`Physical collectible — ${story.collectible}`] : []),
    `What to remember — ${story.practical}`,
    'Education only. In-game trading uses play money.',
    ...story.sources.map(({ label, url }) => `${label}: ${url}`),
  ].join('\n\n')
}
