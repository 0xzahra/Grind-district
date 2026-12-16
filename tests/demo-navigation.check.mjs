import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

class El {
  constructor(tag) {
    this.tag = tag
    this.children = []
    this.attrs = new Map()
    this.listeners = new Map()
    this.dataset = {}
    this.style = { setProperty: (key, val) => this.attrs.set(key, val) }
  }
  append(...xs) { this.children.push(...xs) }
  replaceChildren(...xs) { this.children = xs }
  addEventListener(key, cb) { this.listeners.set(key, cb) }
  get firstElementChild() { return this.children[0] }
  setAttribute(key, val) { this.attrs.set(key, val) }
  removeAttribute(key) { this.attrs.delete(key) }
  querySelectorAll(sel) {
    const name = sel === '[data-pin]' ? 'pin' : 'place'
    return this.children.filter(child => Object.hasOwn(child.dataset, name))
  }
  querySelector() { return this.children.find(child => Object.hasOwn(child.dataset, 'action')) }
  focus() {}
}

const ids = Object.fromEntries(['board','controls','status','steps','title','room-name','kicker','intro','board-mode','details','back','next','play'].map(x => [x, new El(x)]))
for (const pin of ['campus','mcgrind','gallery','bounties']) {
  const el = new El('span'); el.dataset.pin = pin; ids.board.append(el)
}
const location = { hash:'#2', pathname:'/demo', search:'' }
const globals = new Map()
const html = readFileSync('public/demo.html', 'utf8')
const css = readFileSync('public/demo/city-tour.css', 'utf8')
const script = readFileSync('public/demo/city-tour.js', 'utf8')
vm.runInNewContext(script, {
  document: { getElementById: id => ids[id], createElement: tag => new El(tag) },
  addEventListener: (key, cb) => globals.set(key,cb),
  matchMedia: () => ({ matches: false }),
  history: { replaceState(_state,_title,href) { location.hash = href.startsWith('#') ? href : '' } },
  location,
})
const click = (label) => {
  const target = ids.controls.children.find(ch => ch.textContent === label)
  assert.ok(target, label)
  target.onclick()
}
const press = code => ids.board.listeners.get('keydown')({code,preventDefault(){}})

assert.equal(ids.steps.children.length, 7)
assert.equal(ids.title.textContent, 'Walk, turn and look around')
assert.equal(ids.board.attrs.get('--py'), '68%')
press('KeyW')
press('ArrowUp')
click('↑ North')
assert.equal(ids.board.attrs.get('--py'), '26%')
assert.match(ids.status.textContent, /reached the Campus door/)
click('Look right')
assert.equal(ids.board.attrs.get('--look'), '45deg')
assert.equal(ids.board.attrs.get('--py'), '26%')
click('Zoom')
assert.equal(ids.board.attrs.get('--zoom'), '1.33')

ids.next.onclick()
assert.equal(location.hash, '#3')
click('Open map places')
click('McGrind')
assert.match(ids.status.textContent, /Route selected: McGrind/)
assert.equal(ids.board.attrs.get('--px'), '23%')
ids.next.onclick()
assert.equal(location.hash, '#4')
press('KeyE')
assert.equal(ids.board.dataset.inside, 'true')
assert.match(ids.status.textContent, /entered McGrind/)
click('Use exit')
assert.equal(ids.board.dataset.inside, 'false')
assert.match(ids.status.textContent, /returned to the street/)
ids.next.onclick()
click('Chain Gallery')
assert.match(ids.status.textContent, /Chain Atlas/)
ids.next.onclick()
click('Careers')
assert.match(ids.status.textContent, /community, content/)
ids.next.onclick()
assert.equal(ids.play.hidden, false)
assert.equal(ids.next.hidden, true)
assert.match(html, /id="play"[^>]+href="\/\?src=demo"/)
assert.doesNotMatch(html + script, /data-trial|current-practice\.mp4|src=demo&lesson/)
assert.ok(html.indexOf('class="visual"') < html.indexOf('class="side"'))
assert.match(css, /@media\(max-width:740px\)\{\.stage\{grid-template-columns:1fr\}/)
assert.match(html, /not a recording or an exact city map/)
assert.doesNotMatch(script, /\b(?:fetch|localStorage|sessionStorage)\b/)
location.hash = '#1'; globals.get('hashchange')()
assert.equal(ids.title.textContent, 'Find your feet in Grind District')
console.log('Demo navigation passes movement, camera, map, doors, activities, Campus, guest CTA, deep links and mobile-order checks.')
