"""Natural playback of the refreshed Web eras mentor chapters on two local contexts.
Run on a local production-flag build with Chromium. No external API or identity calls.
"""
import os, sys, json, re
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

base=sys.argv[1].rstrip('/')
assert urlparse(base).hostname in ('127.0.0.1','localhost')
out=Path('../mentor-media-review/web-eras-browser');out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_EXECUTABLE'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--no-sandbox','--mute-audio'])
 for width,height,network,edition in [(390,844,'3g','portrait'),(1280,800,'4g','hd')]:
  ctx=b.new_context(viewport={'width':width,'height':height},is_mobile=width<600,has_touch=width<600,service_workers='block',reduced_motion='reduce')
  ctx.add_init_script(f"""Object.defineProperty(navigator,'connection',{{configurable:true,value:{{saveData:{str(network=='3g').lower()},effectiveType:'{network}',addEventListener(){{}},removeEventListener(){{}}}}}});localStorage.setItem('gd.music','off');localStorage.setItem('gd.lessonVoice','on');""")
  def route(r):
   u=urlparse(r.request.url)
   return r.continue_() if f'{u.scheme}://{u.netloc}'==base and r.request.method=='GET' and not u.path.startswith('/api/') else r.abort()
  ctx.route('**/*',route)
  pg=ctx.new_page();errors=[];pg.on('pageerror',lambda e:errors.append(str(e)));pg.set_default_timeout(30000)
  assert pg.goto(base+'/watch.html?lesson=webEras&lessonFormat=original',wait_until='domcontentloaded').status==200
  pg.locator('.studio').wait_for()
  def play_chapter(slug,chapter,start,end,duration):
   expected=f'/demo/campus-studio-{edition}-{slug}.mp4'
   v=pg.locator('video.st-mentor-video');v.wait_for()
   pg.wait_for_function('(args)=>{const v=document.querySelector("video.st-mentor-video");return v?.src.endsWith(args[0])&&document.querySelector(".st-counter")?.textContent.includes(args[1])}',arg=[expected,f'0{chapter} / 05'])
   if v.evaluate('(x)=>x.paused'):
    key=pg.get_by_role('button',name=re.compile(r'^(Play|Resume) clip$'))
    if key.is_visible():key.click()
    else:v.click()
   pg.wait_for_function('(args)=>{const v=document.querySelector("video.st-mentor-video");return v?.currentSrc.endsWith(args[0])&&v.readyState>=2&&v.currentTime>args[1]+.45&&!v.paused}',arg=[expected,start])
   info=v.evaluate('(x)=>({src:x.currentSrc,w:x.videoWidth,h:x.videoHeight,duration:x.duration,time:x.currentTime,decoded:x.webkitAudioDecodedByteCount,tracks:[...x.textTracks].map(t=>({mode:t.mode,cues:t.cues?.length}))})')
   assert (info['w'],info['h'])==((540,960) if edition=='portrait' else (1080,1920)),info
   assert abs(info['duration']-duration)<.045,info
   assert any(t['mode']=='showing' and t['cues'] for t in info['tracks']),info
   assert info['decoded']>0,info
   assert pg.evaluate('document.documentElement.scrollWidth')==width
   pg.screenshot(path=str(out/f'{width}-{slug}-{chapter}.png'))
   # Observe actual advancement near the authored chapter endpoint. No seek or skip.
   pg.wait_for_function('(args)=>{const v=document.querySelector("video.st-mentor-video");const counter=document.querySelector(".st-counter")?.textContent;return v?.currentSrc.endsWith(args[0])&&counter?.includes(args[1])&&v.currentTime>args[2]&&!v.paused}',arg=[expected,f'0{chapter} / 05',end-1.5],timeout=70000)
   print('PASS natural chapter',width,slug,chapter,json.dumps(info),flush=True)
  def answer(fragment,index):
   pg.wait_for_function('(s)=>document.querySelector(".st-panel h3")?.textContent?.includes(s)',arg=fragment,timeout=40000)
   print('Quiz',width,pg.locator('.st-panel h3').inner_text(),flush=True)
   pg.locator('.st-choice').nth(index).click()
  play_chapter('web-eras-read',1,0,8.375,8.375)
  play_chapter('web-eras-participate',2,0,9.125,9.125)
  answer('social app owns your account',1)
  play_chapter('web-eras-own',3,0,13.125,30.875)
  answer('read, write and own',2)
  answer('price of owning your assets',1)
  play_chapter('web-eras-own',4,13.125,20.60,30.875)
  play_chapter('web-eras-own',5,20.60,30.875,30.875)
  pg.get_by_text('3 / 3 decisions solved',exact=True).last.wait_for(timeout=40000)
  assert not errors,errors
  assert pg.evaluate('document.documentElement.scrollWidth')==width
  pg.screenshot(path=str(out/f'{width}-web-eras-complete.png'))
  print('PASS scenario',width,edition,'three real videos, five natural chapter segments, decoded audio, captions, all three decisions',flush=True)
  ctx.close()
 b.close()
