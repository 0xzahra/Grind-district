import assert from 'node:assert/strict'
import {GAME_CREDIT_PACK_CENTS,gameCreditPackQuote} from '../src/gameCreditPacks.ts'
assert.deepEqual(gameCreditPackQuote(500),{totalCents:500,feeCents:10,netCents:490,gameDollars:10000})
assert.deepEqual(gameCreditPackQuote(1000),{totalCents:1000,feeCents:20,netCents:980,gameDollars:20000})
for (const cents of GAME_CREDIT_PACK_CENTS) {
 const q=gameCreditPackQuote(cents)
 assert.equal(q.totalCents,q.netCents+q.feeCents)
 assert.equal(q.feeCents*50,q.totalCents)
 assert.equal(q.gameDollars,cents*20)
 assert(q.gameDollars>=10000)
}
for(const cents of [0,1,499,501,10001,-500,NaN,Infinity])assert.throws(()=>gameCreditPackQuote(cents))
console.log('PASS pack math, 2% inclusive fee and 10,000 play-credit minimum')
