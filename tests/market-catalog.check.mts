import assert from 'node:assert/strict'
import {parseCatalog,searchCatalog,ID} from '../src/marketCatalogData.ts'
const coins=parseCatalog({coins:[
{id:'pepe',sym:'pepe',name:'Pepe'},
{id:'based-pepe',sym:'pepe',name:'Based Pepe'},
{id:'_',sym:'a',name:'Example'},
{id:'-11',sym:'b',name:'Example 2'},
{id:'a_b',sym:'c',name:'Underscore'},
{id:'pepe',sym:'PEPE',name:'duplicate'},
{id:'../etc',sym:'evil',name:'invalid'},
]})
assert.equal(coins.length,5)
assert.deepEqual(searchCatalog(coins,'PEPE').map(x=>x.id),['pepe','based-pepe'])
assert.equal(searchCatalog(coins,'based-pepe')[0]?.id,'based-pepe')
assert.equal(searchCatalog(coins,'').length,5)
assert.equal(searchCatalog(coins,'unknown').length,0)
assert(!ID.test('../pepe'));assert(ID.test('a_b'));assert(ID.test('-11'))
console.log('Market catalog identity, search, strict validation, deduplication: PASS')
