// Lesson content: all rights reserved, see LESSONS-LICENSE.md. Not covered by the MIT license.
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

const MORE_TOKENS: readonly MemeHistory[] = [
  {"id":"floki","symbol":"FLOKI","name":"Floki","color":"#ffb35a","hook":"A Viking name, two networks","cultureDate":"2021 · Dog meme culture","culture":"Elon Musk announced that his Shiba Inu would be named Floki. The dog’s name gave another corner of Doge fandom its own Viking-themed mascot.","tokenDate":"2021 · Launch","network":"Ethereum and BNB Smart Chain","token":"FLOKI began on Ethereum and the project also publishes a BNB Smart Chain contract. Both refer to FLOKI, but each is recorded on a different network.","practical":"Check both the chain and the address, even when a project uses the same ticker on two networks.","sources":[{"label":"Floki · Project and contract addresses","url":"https://floki.com/"},{"label":"Floki whitepaper · Multi-chain protocol","url":"https://docs.floki.com/floki-whitepaper/tokenomics/multi-chain-protocol"}]},
  {"id":"turbo","symbol":"TURBO","name":"Turbo","color":"#ffe26d","hook":"The toad from a prompt","cultureDate":"2023 · AI experiment","culture":"Digital artist Rhett Mankind used GPT-4 to help develop the idea and name for a bright yellow toad token, turning the experiment itself into the story.","tokenDate":"2023 · Launch","network":"Ethereum · ERC-20 token","token":"The main TURBO contract launched on Ethereum. The project also documents TURBO as the gas asset of TurboChain.","practical":"AI helped shape the concept; it did not independently deploy, audit or guarantee the token.","sources":[{"label":"Turbo · Creator’s project history","url":"https://turbotoken.io/"},{"label":"Turbo · Whitepaper","url":"https://turbotoken.io/__l5e/assets-v1/21beb657-ccc8-44ec-8212-8f196948d8af/turbo-whitepaper.pdf"}]},
  {"id":"brett","symbol":"BRETT","name":"Based Brett","color":"#84c9ff","hook":"The other face from Boy’s Club","cultureDate":"2000s · Comic","culture":"Brett is one of Matt Furie’s Boy’s Club characters, alongside the better-known Pepe. The project uses a blue version of Brett as its mascot.","tokenDate":"2024 · Base launch","network":"Base · ERC-20 token","token":"This is the BRETT contract linked by Based Brett, on Base. Other tokens also use the name Brett and are not listed here.","practical":"A shared comic character does not make Pepe and Brett the same token.","sources":[{"label":"Based Brett · The character and project","url":"https://www.basedbrett.com/"},{"label":"BaseScan · Based Brett contract","url":"https://basescan.org/token/0x532f27101965dd16442e59d40670faf5ebb142e4"}]},
  {"id":"mew","symbol":"MEW","name":"cat in a dogs world","color":"#ffd2c5","hook":"A cat in the dog-coin crowd","cultureDate":"2024 · Character and meme","culture":"MEW made the cat-versus-dogs joke into its whole world: a small cat protagonist surrounded by the mascots that usually get the attention.","tokenDate":"2024 · Launch","network":"Solana · SPL token","token":"MEW is a Solana token identified by its mint. The cat artwork and the on-chain token are different things.","practical":"On Solana, look for a mint address, not just a familiar picture.","sources":[{"label":"MEW · Character and project","url":"https://mew.xyz/"},{"label":"Solscan · MEW mint","url":"https://solscan.io/token/MEW1gQWJ3nEXg2qgERiKu7FAFj79PHvQVREQUzScPP5"}]},
  {"id":"giga","symbol":"GIGA","name":"Gigachad","color":"#c4ced3","hook":"When the reaction becomes a mascot","cultureDate":"2010s · Photo meme","culture":"Black-and-white portraits associated with Ernest Khalimov turned into the GigaChad reaction image: exaggerated confidence, usually played for laughs.","tokenDate":"2024 · Launch","network":"Solana · SPL token","token":"The project uses the Gigachad name and imagery for the GIGA token on Solana. The reaction meme existed before the token.","practical":"Recognition of the original picture is not a way to verify a mint.","sources":[{"label":"Know Your Meme · GigaChad","url":"https://knowyourmeme.com/memes/gigachad"},{"label":"Gigachad Solana · Project and mint","url":"https://www.gigachadsolana.com/"}]},
  {"id":"fwog","symbol":"FWOG","name":"Fwog","color":"#a8dec4","hook":"A little frog, a lot of remixes","cultureDate":"2024 · Solana meme art","culture":"Unlike Pepe’s comic roots, FWOG’s identity took shape in Solana meme communities around drawings of a round-eyed frog.","tokenDate":"2024 · Launch","network":"Solana · SPL token","token":"The FWOG in this entry uses the listed Solana mint. It is not a Pepe deployment, and other mints use the same ticker.","practical":"The mint is a better identifier than a frog mascot or four letters.","sources":[{"label":"Solscan · FWOG mint","url":"https://solscan.io/token/A8C3xuqscfmyLrte3VmTqrAq8kgMASius9AFNANwpump"},{"label":"Solscan · Raydium market with the same mint","url":"https://solscan.io/token/Gs3zMFwWZAy9Sa9ZKq8D2WzVGsjYTfJJsqMDhy4giWN9"}]},
  {"id":"degen","symbol":"DEGEN","name":"Degen","color":"#cdb8ff","hook":"The Farcaster channel with a top hat","cultureDate":"2024 · Farcaster community","culture":"The word degen was already crypto slang. In Farcaster’s /degen channel it became an in-joke and part of a culture of tipping people for their posts.","tokenDate":"2024 · Launch","network":"Base · ERC-20 token","token":"DEGEN started on Base; the project later published its bridged Ethereum and Arbitrum addresses and used DEGEN as a gas asset on Degen Chain.","practical":"A social app, a token and a blockchain can share branding without being the same thing.","sources":[{"label":"Degen · Farcaster roots and Base contract","url":"https://www.degen.tips/"},{"label":"Degen · Official bridge announcement","url":"https://blog.degen.tips/my-god-its-full-of-degen"}]},
  {"id":"snek","symbol":"SNEK","name":"Snek","color":"#afdf88","hook":"A snake on a different kind of chain","cultureDate":"2023 · Cardano meme culture","culture":"SNEK took the cutesy internet spelling of snake and made it the mascot of a Cardano community.","tokenDate":"2023 · First mint","network":"Cardano · Native asset","token":"SNEK is a Cardano native token. Its full asset ID combines the minting policy ID and the asset name; it is not an ERC-20 contract.","practical":"Two Cardano assets can display the same name. The policy is what distinguishes them.","sources":[{"label":"Snek · Project and mascot","url":"https://www.snek.com/"},{"label":"Cardanoscan · Asset and minting policy","url":"https://cardanoscan.io/token/279c909f348e533da5808898f87f9a14bb2c3dfbbacccd631d927a3f.534e454b"}]},
  {"id":"memeland","symbol":"MEME","name":"Memecoin (Memeland)","color":"#ffabaa","hook":"When the meme site made a token","cultureDate":"2010s · Meme sharing","culture":"9GAG built an audience around sharing jokes and images. The team behind it created Memeland; MEME refers to that project, not one specific viral picture.","tokenDate":"2023 · Launch","network":"Ethereum · ERC-20 token","token":"Memeland’s MEME has a published Ethereum contract. The project’s NFT collections are separate assets, even where they appear together on the same site.","practical":"MEME is a common word and a shared ticker. The project and contract give it context.","sources":[{"label":"Memeland · Origins","url":"https://www.memeland.com/"},{"label":"Memecoin · Published token contract","url":"https://www.memecoin.org/about"}]},
  {"id":"neiro","symbol":"NEIRO","name":"First Neiro on Ethereum","color":"#ffd89d","hook":"The Shiba Inu after Kabosu","cultureDate":"2024 · A new dog in the Doge story","culture":"Atsuko Sato, who cared for Kabosu, adopted another Shiba Inu named Neiro. The announcement led to several different tokens using the new dog’s name.","tokenDate":"2024 · Ethereum launch","network":"Ethereum · ERC-20 token","token":"This story covers First Neiro on Ethereum and the specific contract below, not other Ethereum or Solana tokens called NEIRO.","practical":"The real dog connects the stories; it does not connect the contracts.","sources":[{"label":"Neiro · Story and token","url":"https://www.neiroeth.io/token"},{"label":"Etherscan · This NEIRO contract","url":"https://etherscan.io/token/0x812Ba41e071C7b7fA4EBcFB62dF5F45f6fA853Ee"}]},
]

const WORLD_TOKENS: readonly MemeHistory[] = [
  { id:'dogs',symbol:'DOGS',name:'Dogs',color:'#b8c6d0',hook:'A Telegram mascot becomes a token',cultureDate:'2024 · Telegram community',culture:'The DOGS community adopted Spotty, an illustrated dog associated with Pavel Durov, as a symbol of its Telegram-based community.',tokenDate:'2024 · Community launch',network:'TON · Jetton',token:'DOGS is a fungible jetton on TON. Its master contract identifies the token; individual users hold balances through jetton wallets.',practical:'Check the jetton master address. Unsolicited reward messages and collectible vouchers can imitate a real token.',sources:[{label:'DOGS · Official community',url:'https://t.me/s/dogs_community/2'},{label:'Tonviewer · Jetton master record',url:'https://tonviewer.com/EQCvxJy4eG8hyHBFsZ7eePxrRsUQSFE_jpptRAYBmcG_DOGS'},{label:'TON · Jetton standard',url:'https://docs.ton.org/contracts/standard/tokens/jettons/overview'}]},
  { id:'ponke',symbol:'PONKE',name:'Ponke',color:'#dda67e',hook:'A monkey character crosses chains',cultureDate:'2020s · Reaction GIFs',culture:'The Ponke monkey appears in short animations, reaction GIFs and community artwork. The character is a recurring social-media joke, not a claim about investment performance.',tokenDate:'2023 · Original Solana token',network:'Solana · SPL token; Base',token:'The official project links its original Solana mint and a later Base token. Both are separate on-chain records with their own addresses.',practical:'When a meme expands to another chain, confirm the new contract through the project and chain explorer rather than matching its ticker.',sources:[{label:'Ponke · Official token and culture',url:'https://www.ponke.xyz/'},{label:'Solscan · Original mint',url:'https://solscan.io/token/5z3EqYQo9HiCEs3R84RCDMu2n7anpDMxRhdK8PSWmrRC'}]},
  { id:'coq',symbol:'COQ',name:'Coq Inu',color:'#f5d58c',hook:'Avalanche community humour',cultureDate:'2023 · Chicken mascot',culture:'Coq Inu uses a cartoon rooster and community jokes rooted in Avalanche culture.',tokenDate:'December 2023 · Launch',network:'Avalanche C-Chain · ERC-20 token',token:'COQ is an ERC-20 token on Avalanche C-Chain. The project explicitly describes it as a meme coin without intrinsic value.',practical:'A humorous brand and a large supply do not establish a token’s usefulness, safety or fair valuation.',sources:[{label:'Coq Inu · Published token contract',url:'https://www.coqinu.com/'},{label:'Snowtrace · C-Chain token record',url:'https://snowtrace.io/token/0x420FcA0121DC28039145009570975747295f2329'}]},
]

export const memeHistories: readonly MemeHistory[] = [...STORIES, ...EXTRA_TOKENS, ...MORE_TOKENS, ...WORLD_TOKENS]
export const memeCategories = [
  {id:'dogs', label:'Dogs', ids:['doge','shib','wif','bonk','floki','neiro','dogs']},
  {id:'cats', label:'Cats', ids:['popcat','mog','mew']},
  {id:'frogs', label:'Frogs & toads', ids:['pepe','turbo','brett','fwog','bome']},
  {id:'animals', label:'Other animals', ids:['pengu','snek','ponke','coq']},
  {id:'culture', label:'Internet & community', ids:['giga','degen','memeland']},
] as const
export const memeCategoryFor = (id:string) => memeCategories.find(c=>(c.ids as readonly string[]).includes(id))?.id ?? ''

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
