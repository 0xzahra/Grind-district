import assert from 'node:assert/strict'
const g = globalThis as any
const data = new Map()
Object.defineProperty(g, 'navigator', {value:{language:'fuv-NG'},configurable:true})
g.localStorage = {getItem:(k:string)=>data.get(k),setItem:(k:string,v:string)=>data.set(k,v)}
g.document={body:{nodeType:0},documentElement:{dataset:{}},createTreeWalker:()=>({nextNode:()=>null}),querySelectorAll:()=>[]}
g.Node = {TEXT_NODE:3,ELEMENT_NODE:1}
g.NodeFilter = {SHOW_TEXT:4,SHOW_ELEMENT:1}
g.window={dispatchEvent:()=>{}}
g.MutationObserver = class {observe(){}}
const o=await import('../src/i18n.ts')
assert.equal(o.lang(), 'en-GB','beta remains opt-in')
assert.equal(o.LANGS.length,17)
o.setLang('ig'); assert.equal(o.t('Enter the City'),'Banye n’obodo'); assert.equal(data.get('gd.lang'),'ig')
o.setLang('fuv'); assert.equal(o.t('Continue'),'Jokku'); assert.equal(o.speechLang().split('-')[0],'fuv')
assert.equal(o.sourceOf('Naat e saare'),'Enter the City')
assert.equal(o.t('Do not translate an unknown lesson string'),'Do not translate an unknown lesson string')
o.setLang('sw'); assert.equal(o.t('How old are you?'),'Una umri wa miaka mingapi?')
o.setLang('ha'); assert.equal(o.t('Enter the City'),'Shiga birni')
o.setLang('yo'); assert.notEqual(o.t('Continue'),'Continue')
o.setLang('en-GB'); assert.equal(o.t('Enter the City'),'Enter the City')
console.log('Beta opt-in, 17 locales, persistence, fallback, voice subtag and Swahili/Hausa/Yoruba checks passed')
