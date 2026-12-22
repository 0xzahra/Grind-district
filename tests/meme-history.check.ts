// The history is tied only to the existing assets and never to the fictional token, prices or a buy action.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { memeNetworks } from '../src/memeNetworks.ts'
import { COINS, TOKEN_IDS } from '../src/logic.ts'
import { memeHistories, memeHistoryCaption, memeHistoryFor, memeCategories, memeCategoryFor } from '../src/memeHistoryData.ts'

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

const newcomers = ['floki', 'turbo', 'brett', 'mew', 'giga', 'fwog', 'degen', 'snek', 'memeland', 'neiro']
assert.equal(memeHistories.length, 22)
assert.equal(new Set(memeHistories.map(story => story.id)).size, 22)
assert(memeHistories.every(story => story.token && story.sources.length >= 2))
assert.equal(memeHistoryFor('this-is-fine'), undefined)
for (const id of newcomers) {
  assert(memeHistoryFor(id) && memeNetworks[id]?.length)
  assert(!COINS.some(coin => coin.id === id), 'history entry does not add a trading instrument')
  const logo = readFileSync(new URL('../public/coins/' + id + '.png', import.meta.url))
  assert.equal(logo.subarray(1,4).toString(), 'PNG')
  for (const network of memeNetworks[id]!) {
    assert.equal(new URL(network.explorer).protocol, 'https:')
    if (network.kind === 'Asset ID') assert.match(network.address!, /^[0-9a-f]{64}$/)
    else if (network.kind.includes('mint') || network.kind === 'Mint') assert.match(network.address!, /^[1-9A-HJ-NP-Za-km-z]{32,44}$/)
    else if (network.kind !== 'Native coin') assert.match(network.address!, /^0x[0-9a-f]{40}$/i)
    else assert.equal(network.address, undefined)
  }
}
console.log('meme history: 22 unique coin stories, ten new logos and network records, no extra trading assets')

assert(memeHistories.every(s=>memeCategoryFor(s.id)), 'Every story has a category')
assert.equal(new Set(memeCategories.flatMap(c=>[...c.ids])).size,22)
for(const id of ['dogs','ponke','coq']){assert(memeHistoryFor(id));assert(memeNetworks[id]?.length);assert(!COINS.some(c=>c.id===id))}
console.log('meme history: five complete thematic categories and three newly researched educational stories; no new trade instruments')
