import assert from 'node:assert/strict'
import {buyHolding,sellHolding} from '../src/logic.ts'
const empty={qty:0,avg:0};const b=buyHolding(1000,empty,100,.025,true);assert(b.ok);assert.equal(b.cash,25);assert.equal(b.ledger,975);assert.equal(b.holding.qty,.25);
const s=sellHolding(b.ledger,b.holding,100,.4,true);assert(s.ok);assert.equal(s.cash,10);assert.equal(s.holding.qty,.15);assert.equal(s.ledger,985);
assert(!buyHolding(1000,empty,100,.025).ok); // existing preset-only calls remain restricted
for(const f of [0,-.2,1.1,NaN,Infinity]){assert(!buyHolding(1000,empty,100,f,true).ok);assert(!sellHolding(0,{qty:1,avg:100},100,f,true).ok);}
assert(!buyHolding(1000,empty,100,.0001,true).ok); // existing minimum order retained
console.log('PASS exact practice Spot sizes; preset behavior and balance protections retained')
