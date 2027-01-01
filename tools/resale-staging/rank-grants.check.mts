import assert from 'node:assert/strict'
import { RANKS, RANK_START } from '../../src/logic.ts'
import { planRankGrants } from './rank-grants.ts'
const a = { player: 'a', revision: 4, xp: 0, creditedTier: -1 }
assert.deepEqual(planRankGrants('a', 4, a), [{id:'starter',amountCents:100000,tier:0}])
for (let tier = 0; tier < RANKS.length; tier++) {
  const rank = RANKS[tier]!
  const grants = planRankGrants('a', 4, {...a,xp:rank.xp})
  assert.equal(grants.length, tier + 1)
  assert.equal(grants.reduce((sum,g)=>sum+g.amountCents,0),RANK_START[rank.id]*100)
  assert.deepEqual(planRankGrants('a',4,{...a,xp:rank.xp,creditedTier:tier}),[])
  if (tier) {
    const next = planRankGrants('a',4,{...a,xp:rank.xp,creditedTier:tier-1})
    assert.equal(next.length,1)
    assert.equal(next[0]!.id,`start:${rank.id}`)
    assert.equal(planRankGrants('a',4,{...a,xp:rank.xp-1}).length,tier)
  }
}
assert.deepEqual(planRankGrants('a',4,{...a,xp:1100,creditedTier:1}).map(g=>g.id),
 ['start:fish','start:dolphin','start:shark','start:whale'])
assert.throws(()=>planRankGrants('b',4,a),/authority/)
assert.throws(()=>planRankGrants('a',5,a),/authority/)
for (const creditedTier of [-2,6,1.5,NaN]) assert.throws(()=>planRankGrants('a',4,{...a,creditedTier}),/authority/)
for (const xp of [-1,NaN,Infinity,0.5]) assert.throws(()=>planRankGrants('a',4,{...a,xp}),/authority/)
assert.throws(()=>planRankGrants('a',4,{...a,creditedTier:1}),/regressed/)
console.log('PASS rank grant boundaries, jumps, replay plan, isolation and stale authority')
