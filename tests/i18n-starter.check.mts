import assert from 'node:assert/strict'
const g = globalThis as any
const data = new Map()
Object.defineProperty(g, 'navigator', {value:{language:'fuv-NG'},configurable:true})
g.localStorage = {getItem:(k:string)=>data.get(k),setItem:(k:string,v:string)=>data.set(k,v)}
g.document={body:{nodeType:0},documentElement:{dataset:{}},createTreeWalker:()=>({nextNode:()=>null}),querySelectorAll:()=>[]}
g.Node = {TEXT_NODE:3,ELEMENT_NODE:1}
g.NodeFilter = {SHOW_TEXT:4,SHOW_ELEMENT:1}
g.window={dispatchEvent:()=>{}}
g.MutationObserver = class {observe(){} disconnect(){}}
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

// Regional packs must cover the existing core controls and the actual mentor
// lines (several of the older English lines are no longer spoken in the city).
const { interfaceRows } = await import('../src/i18nInterface.ts')
const { TOUR, FIXED_LINES } = await import('../src/mentorLines.ts')
const keys = interfaceRows.map(([en]) => en)
assert.equal(new Set(keys).size, keys.length, 'duplicate source in regional pack')
const common = [...Object.keys(o.tableFor('ha')), ...Object.keys(o.tableFor('yo')),
  ...Object.keys(o.tableFor('he')), ...keys, ...TOUR.map(x => x.say), ...FIXED_LINES,
  'Make this permanent', 'How it works', 'Updates', 'Stats', 'Class quiz', 'Technical mode', 'Lesson tools',
  'Practice labs', 'See my certificate', 'Search places', 'Pause music', 'Try in the city']
const slots = (v: string) => (v.match(/\{\w+\}|@username/g) ?? []).sort()
for (const lang of ['ig','fuv','sw'] as const) {
  o.setLang(lang)
  const pack = o.tableFor(lang)
  for (const en of common) {
    assert.ok(pack[en]?.trim(), lang + ': missing ' + en)
    assert.deepEqual(slots(pack[en]!), slots(en), lang + ': changed placeholder in ' + en)
  }
  for (const label of ['Welcome tour · 1 of 3', 'ZAHRA  ·  CITY TOUR   1 / 3',
    '1 / 3 decisions solved', '✓ Nice · 1 / 3 solved']) {
    assert.notEqual(o.t(label), label)
    assert.deepEqual(o.t(label).match(/\d+/g), ['1','3'])
  }
  for (const earned of ['Your CV now includes “Web 1, Web 2, Web 3”.',
    'Your CV on this device now includes “$&”. No wallet needed.']) {
    assert.notEqual(o.t(earned), earned)
    assert.ok(o.t(earned).includes(earned.match(/“.*”/)![0]))
  }
  assert.equal(o.t('1 / 3 bananas'), '1 / 3 bananas')
  assert.equal(o.t('BUILD, EARN & OWN.'), 'BUILD, EARN & OWN.')
  assert.equal(o.untranslated('CV'), false, 'never suppress unchanged speech')
  console.log(lang, Object.keys(pack).length, 'UI entries; core keys, mentor copy and interpolation checked')
}
