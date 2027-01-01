import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'

const src = stripTypeScriptTypes(readFileSync('src/studioHud.ts', 'utf8'))
const fragment = src.slice(src.indexOf('const layoutShortcuts ='), src.indexOf('const apply ='))
assert(fragment.includes('Layout B'))
const clamp = (n, lo, hi) => Math.min(Math.max(n, lo), hi)
for (const [width, height] of [[320,700],[360,800],[390,844],[412,915],[800,420]]) {
  for (const leftHand of [false,true]) {
    const w=96,h=96, left=8,right=width-8, top=64, deckTop=height-60
    const x=leftHand ? left+4 : right-w-4, y=deckTop-h-20
    const keys=Array.from({length:5},()=>({style:{v:{},setProperty(k,v){this.v[k]=v}}}))
    const stick={style:{v:{},setProperty(k,v){this.v[k]=v}},classList:{add(){}}}
    const doc={body:{classList:{toggle(k,v){doc.attached=v}}}}
    const bounds=()=>({l:left,r:right-w,t:top+100,b:deckTop-h-20,w,h})
    const topEl={getBoundingClientRect:()=>({bottom:top})}
    const dock={getBoundingClientRect:()=>({left,right,top:deckTop})}
    const fn=new Function('document','top','dock','shortcuts','camPanel','innerHeight',
      'KEY','HALF_KEY','clamp','bounds','stick',fragment+';return layoutShortcuts')
      (doc,topEl,dock,keys,null,height,44,22,clamp,bounds,stick)
    fn(x,y,w,h,[{left:0,right:width,top:0,bottom:top}])
    assert(doc.attached, 'Missing B layout at '+width+'x'+height)
    const sx=Number.parseFloat(stick.style.v['--studio-stick-x']??x)
    const sy=Number.parseFloat(stick.style.v['--studio-stick-y']??y)
    const points=keys.map(k=>[parseFloat(k.style.v['--studio-shortcut-x'])+22,parseFloat(k.style.v['--studio-shortcut-y'])+22])
    assert.equal(points[0][1],points[1][1], 'Menu and Gallery must be above Move')
    assert(points[0][1]+22<=sy-6)
    assert.equal(points[2][0],points[3][0]);assert.equal(points[3][0],points[4][0])
    assert(points[2][1]<points[3][1] && points[3][1]<points[4][1])
    for (let i=0;i<5;i++) for(let j=0;j<i;j++)
      assert(Math.abs(points[i][0]-points[j][0])>=50 || Math.abs(points[i][1]-points[j][1])>=50)
    assert(sx>=left && sx+w<=right && sy>=top && sy+h<=deckTop)
  }
}
function luminance(hex) {
  const rgb=hex.match(/\w\w/g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4)
  return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]
}
for(const [ink,bg] of [['f8f4e8','10392b'],['d3e4d8','194b38'],['122e24','f8f4e8'],['405a4d','fffdf6'],['08271b','00e676']]) {
  const a=luminance(ink),b=luminance(bg)
  assert((Math.max(a,b)+.05)/(Math.min(a,b)+.05)>=4.5, 'Insufficient contrast: '+ink+' / '+bg)
}
console.log('Mobile B layout and shared palette checks passed.')
