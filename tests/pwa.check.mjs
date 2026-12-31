import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'
const root = new URL('../', import.meta.url)
const source = readFileSync(new URL('public/sw.js', root), 'utf8')
const manifest = JSON.parse(readFileSync(new URL('public/site.webmanifest', root), 'utf8'))
assert.equal(manifest.display, 'standalone')
assert.equal(manifest.id, '/')
assert.equal(manifest.scope, '/')
for (const size of [192,512]) assert.ok(manifest.icons.some(i => i.sizes === size+'x'+size))
const handlers = new Map(), stores = new Map()
const key = req => typeof req === 'string' ? new URL(req, 'https://game.test').href : req.url
const caches = {
  keys: async () => [...stores.keys()],
  delete: async n => stores.delete(n),
  open: async n => {
    if(!stores.has(n)) stores.set(n,new Map())
    const data=stores.get(n)
    return { match: async r => data.get(key(r))?.clone(), put: async(r,res)=>data.set(key(r),res.clone()), keys:async()=>[...data.keys()].map(url=>({url})),delete:async r=>data.delete(key(r)) }
  },
}
let offline = false, status = 200, fetches = 0, notification, focused, opened, claimed=0, skipped=0
const offlineHtml = readFileSync(new URL('public/offline.html', root),'utf8')
const self = {
  location: { origin:'https://game.test' },
  addEventListener: (type,handler)=>handlers.set(type,handler),
  skipWaiting: async()=>{ skipped++ },
  clients:{claim:async()=>{ claimed++ },matchAll:async()=>[{focus:async()=>{focused=true},postMessage:()=>{}}],openWindow:async url=>{opened=url}},
  registration:{showNotification:async(...data)=>{notification=data}}
}
const context={URL,Response,AbortController,setTimeout,clearTimeout,caches,self,fetch:async req=>{
  fetches++
  if (offline) throw new TypeError('offline')
  const target=key(req)
  if(target.endsWith('/offline.html'))return new Response(offlineHtml,{headers:{'content-type':'text/html'}})
  if(target.includes('/assets/'))return new Response('asset:'+target,{headers:{'content-type':'application/javascript','content-length':'200','cache-control':'public,max-age=31536000,immutable'}})
  return new Response('live:',{status})
}}
vm.runInNewContext(source,context)
async function lifecycle(type,extras={}){const waits=[];handlers.get(type)({...extras,waitUntil:p=>waits.push(p)});await Promise.all(waits)}
const request=(path,opts={})=>({url:new URL(path,'https://game.test').href,method:'GET',mode:'same-origin',headers:new Headers(),destination:'script',cache:'default',...opts})
async function requestThrough(req) {
  const waits=[];let response
  handlers.get('fetch')({request:req,respondWith:p=>{response=p},waitUntil:p=>waits.push(p)})
  if(!response)return null
  const r=await response;await Promise.all(waits);return r
}
await caches.open('gd-pwa-v0-assets');await caches.open('unrelated-cache');
await lifecycle('install');await lifecycle('activate')
assert.equal(skipped,1);assert.equal(claimed,1)
assert.ok(!(await caches.keys()).includes('gd-pwa-v0-assets'))
assert.ok((await caches.keys()).includes('unrelated-cache'))
assert.equal(await (await requestThrough(request('/',{mode:'navigate',destination:'document'}))).text(),'live:')
status=503
assert.match(await (await requestThrough(request('/',{mode:'navigate',destination:'document'}))).text(), /Connection unavailable/)
status=200;offline=true
const fallback=await requestThrough(request('/',{mode:'navigate',destination:'document'}))
assert.match(await fallback.text(),/No|no score, CV entry, certificate/)
assert.equal(await requestThrough(request('/api/profile')),null)
assert.equal(await requestThrough(request('/release.json')),null)
assert.equal(await requestThrough(request('/cv/example',{mode:'navigate'})),null)
assert.equal(await requestThrough(request('/?code=secret',{mode:'navigate'})),null)
assert.equal(await requestThrough(request('/assets/js-1234567890.js',{method:'POST'})),null)
assert.equal(await requestThrough(request('/assets/js-1234567890.js',{headers:new Headers({authorization:'Bearer sample'})})),null)
assert.equal(await requestThrough(request('/assets/js-1234567890.js',{headers:new Headers({range:'bytes=0-8'})})),null)
assert.equal(await requestThrough(request('/assets/js-1234567890.js?auth=x')),null)
assert.equal(await requestThrough(request('/assets/audio/track.mp3')),null)
assert.equal(await requestThrough(request('/assets/unhashed.js')),null)
assert.equal(await requestThrough(request('https://elsewhere.test/assets/x-abcdefgh.js')),null)
offline=false
const a=request('/assets/component-abcd1234.js')
await requestThrough(a)
const count=fetches;offline=true
assert.match(await (await requestThrough(a)).text(),/component-abcd1234.js/)
assert.equal(fetches,count)
offline=false
for(let i=0;i<30;i++)await requestThrough(request('/assets/part-'+String(i).padStart(8,'0')+'.js'))
assert.equal(stores.get('gd-pwa-v1-assets').size,24)
await lifecycle('push',{data:{json:()=>({title:'Test',body:'Body',url:'/demo'})}})
assert.equal(notification[0],'Test')
assert.equal(notification[1].data.url,'/demo')
assert.equal(notification[1].icon,'https://game.test/icons/notification-shrimp-v3.png')
assert.equal(notification[1].badge,'https://game.test/icons/badge-96.png')
for(const icon of ['https://elsewhere.test/w.png','/notify/zahra-studio-icon.png','/icons/icon-192.png']){
 await lifecycle('push',{data:{json:()=>({title:'Reminder',body:'Body',icon,image:'https://game.test/image.png',tag:'reminder',cta:'Try Playground',url:'/demo'})}})
 assert.equal(notification[1].icon,'https://game.test/icons/notification-shrimp-v3.png')
 assert.equal(notification[1].image,'https://game.test/image.png');assert.equal(notification[1].actions[0].title,'Try Playground');assert.equal(notification[1].tag,'reminder')
}
await lifecycle('push',{data:{json:()=>({title:'Old reminder',image:'https://game.test/api/og?kind=note&v=studio2&t=Test'})}})
assert.equal(new URL(notification[1].image).searchParams.get('v'),'mentor3')
const logo=readFileSync(new URL('public/icons/notification-shrimp-v3.png',root));assert.equal(logo.readUInt32BE(16),256);assert.equal(logo.readUInt32BE(20),256);
const notifications=readFileSync(new URL('api/_notify.ts',root),'utf8');assert.equal((notifications.match(/icon:\s*PUSH_ICON/g)||[]).length,4);assert(!notifications.includes("icon: ORIGIN + '/notify/zahra-studio-icon.png'"))
await lifecycle('notificationclick',{notification:{close:()=>{},data:{url:'/demo'}},action:'open'})
assert.equal(focused,true);assert.equal(opened,undefined)
console.log('PWA tests: manifest, offline navigation, bounded cache, private routes, push and click handlers passed.')
