import assert from 'node:assert/strict'
import {cityUpdateAction,cityUpdateIndex} from '../src/cityUpdateActions.ts'
const boutique={id:'catalog',title:'Wardrobe updates',body:'Six new shoes.',go:'panel:boutique'}
const cards={id:'u1218-profile-my-cards',title:'My cards',body:'Your city cards.'}
const generic={id:'stats',title:'Stats release',body:'A clearer stats card.',go:'https://example.invalid'}
const find=cityUpdateIndex([boutique,cards,generic])
assert.deepEqual(find(boutique)?.action,{go:'panel:boutique',label:'Open Boutique'})
assert.equal(find(cards)?.action?.go,'profile:cards')
assert.equal(find({...boutique,go:'dm:unknown'} as typeof boutique)?.action?.go,'panel:boutique')
assert.equal(find({...boutique,body:'Changed note'})?.action,undefined)
assert.equal(find(generic)?.action,null)
for(const go of ['dm:private','javascript:alert(1)','panel:unknown','//example.invalid','reload','streak']) {
  assert.equal(cityUpdateAction({...boutique,go}),null)
}
assert.equal(cityUpdateIndex([boutique,{...boutique,id:'second',go:'panel:diploma'}])(boutique)?.action,null)
console.log('City Updates accept exact release copy and allowlisted game destinations only')
