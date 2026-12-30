"""Actual isolated browser playback of the two refreshed Money chapters.
Run against a local production-flag build; requires Playwright Chromium.
No external API, account, analytics or wallet calls.
"""
import os, sys, json
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

base=sys.argv[1].rstrip('/')
assert urlparse(base).hostname in ('127.0.0.1','localhost')
out=Path('../mentor-media-review/browser');out.mkdir(parents=True,exist_ok=True)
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
  assert pg.goto(base+'/watch.html?lesson=money&lessonFormat=original',wait_until='domcontentloaded').status==200
  pg.locator('.studio').wait_for()
  def play_chapter(slug,duration):
   expected=f'/demo/campus-studio-{edition}-{slug}.mp4'
   v=pg.locator('video.st-mentor-video');v.wait_for()
   print('Initial clip',width,slug,v.evaluate('(x)=>({src:x.src,currentSrc:x.currentSrc,ready:x.readyState,paused:x.paused,error:x.error?.message,codec:x.canPlayType("video/mp4")})'),flush=True)
   if v.evaluate('(x)=>x.paused'):
    key=pg.get_by_role('button',name='Play clip',exact=True)
    if key.is_visible():key.click()
    else:v.click()
   try:pg.wait_for_function('(url)=>{const v=document.querySelector("video.st-mentor-video");return v?.currentSrc.endsWith(url)&&v.readyState>=2&&v.currentTime>.5&&!v.paused}',arg=expected)
   except Exception:
    print('Playback state',width,slug,v.evaluate('(x)=>({src:x.src,currentSrc:x.currentSrc,ready:x.readyState,paused:x.paused,time:x.currentTime,error:x.error?.message})'),pg.locator('.studio').inner_text(),errors,flush=True)
    pg.screenshot(path=str(out/f'{width}-{slug}-failed.png'));raise
   info=v.evaluate('(x)=>({src:x.currentSrc,w:x.videoWidth,h:x.videoHeight,duration:x.duration,time:x.currentTime,decoded:x.webkitAudioDecodedByteCount,tracks:[...x.textTracks].map(t=>({mode:t.mode,cues:t.cues?.length}))})')
   assert (info['w'],info['h'])==((540,960) if edition=='portrait' else (1080,1920)),info
   assert abs(info['duration']-duration)<.045,info
   assert any(t['mode']=='showing' and t['cues'] for t in info['tracks']),info
   assert info['decoded']>0,info
   assert pg.evaluate('document.documentElement.scrollWidth')==width
   pg.screenshot(path=str(out/f'{width}-{slug}.png'))
   # Real normal playback, no seek: the actual segment completes and its quiz is shown.
   pg.locator('.st-choice').first.wait_for(timeout=30000)
   print('PASS playback',width,slug,json.dumps(info),flush=True)
  play_chapter('money-exchange',5.5)
  # Money lesson's existing first post-exchange question has answer index 0 (check 1).
  first=pg.locator('.st-panel h3').inner_text();print('First quiz',width,first,flush=True)
  pg.locator('.st-choice').nth(0).click()
  # Existing player either advances automatically or exposes a Continue action.
  pg.locator('video.st-mentor-video').wait_for(timeout=30000)
  play_chapter('money-price-and-savings',6.625)
  assert not errors,errors
  print('PASS scenario',width,edition,'both real chapters, decoded audio, captions and quiz transition',flush=True)
  ctx.close()
 b.close()
