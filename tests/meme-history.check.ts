// The history is tied only to the existing assets and never to the fictional token, prices or a buy action.
import assert from 'node:assert/strict'
import { COINS, TOKEN_IDS } from '../src/logic.ts'
import { memeHistoryCaption, memeHistoryFor } from '../src/memeHistoryData.ts'

const listed = ['doge', 'shib', 'pepe', 'wif', 'bonk']
const networks = ['Dogecoin network', 'Ethereum · ERC-20 token', 'Ethereum · ERC-20 token', 'Solana · SPL token', 'Solana · SPL token']
for (const [i, id] of listed.entries()) {
  const story = memeHistoryFor(id)
  assert(story && COINS.some((coin) => coin.id === id && coin.cat === 'meme'))
  assert.equal(story.network, networks[i])
  assert.equal(TOKEN_IDS.has(id), id !== 'doge')
  assert.match(story.sources[0]!.url, /^https:\/\/knowyourmeme\.com\//)
  assert(story.sources.slice(1).some((source) => new URL(source.url).host !== 'knowyourmeme.com'))
  for (const { url } of story.sources) {
    assert.equal(new URL(url).protocol, 'https:')
    assert.doesNotMatch(url, /\/buy|uniswap|\/trade[/?]|affiliate=/i)
  }
  const caption = memeHistoryCaption(story)
  assert.match(caption, /Internet culture.*On-chain asset.*In-game trading uses play money/is)
  assert(story.sources.every(({ url }) => caption.includes(url)))
  assert.equal(!!story.collectible, id === 'doge')
  assert.equal(/physical collectible/i.test(caption), id === 'doge')
  assert.doesNotMatch(caption, /\.\d*%|profit opportunity|\bbuy\b|\bguaranteed\b|\bprice target\b/i)
}
for (const id of ['btc', 'meme', 'unit', 'dogecoin', 'DOGE', '__proto__', 'constructor']) assert.equal(memeHistoryFor(id), undefined)
console.log('meme history: verified five listed assets, real source links and separated coin/meme/plush context')
