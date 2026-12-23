import assert from 'node:assert/strict'
import { nativeToken, pocketSymbol, parseWalletQuotes, portfolioValue, quoteDelta, quoteValue } from '../src/walletPracticePrices.ts'
const quotes = parseWalletQuotes({prices:{ethereum:{usd:2000,chg:-20},solana:{usd:100,chg:10},'polygon-ecosystem-token':{usd:.1,chg:0},binancecoin:{usd:500,chg:5},'usd-coin':{usd:.99,chg:-.01}}})
assert.equal(nativeToken('Demo Base'),'ETH'); assert.equal(nativeToken('Arbitrum'),'ETH')
assert.equal(nativeToken('Demo Harbor'),'SOL'); assert.equal(nativeToken('Polygon'),'POL'); assert.equal(nativeToken('BNB Chain'),'BNB')
assert.equal(pocketSymbol('Demo Harbor','LAB'),'USDC')
assert.equal(quoteValue(20,quotes.SOL),2000)
assert.equal(quoteDelta(20,quotes.ETH),-10000)
assert.equal(portfolioValue([{balance:20,symbol:'SOL'},{balance:2,symbol:'ETH'}],quotes),6000)
assert.equal(portfolioValue([{balance:20,symbol:'SOL'},{balance:2,symbol:'ETH'}],{SOL:quotes.SOL}),null)
assert.deepEqual(parseWalletQuotes({prices:{ethereum:{usd:0,chg:3},solana:{usd:"100",chg:2}}}),{})
assert.equal(quoteValue(5,undefined),null)
console.log('Wallet practice reference pricing checks passed')
