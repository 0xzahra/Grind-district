"""Actual fresh guest mission regression for an isolated Vite preview or hosted QA build.
Usage: CHROMIUM_EXECUTABLE=/path/to/chromium python tests/starter-mission.browser.py BASE_URL
Blocks external writes. No test account, real purchase or on-chain action.
"""
import os,time,sys,json
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
host=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4190'
P=urlparse(os.environ['HTTPS_PROXY'])
if os.environ.get('QA_BROWSER_HOME'): os.environ['HOME']=os.environ['QA_BROWSER_HOME']
def norm(s):return ' '.join(s.split())
online=host.startswith('https:')
with sync_playwright() as p:
 launch={'executable_path':os.environ.get('CHROMIUM_EXECUTABLE','/tmp/chromium'),'headless':True,'args':['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox']}
 if online: launch['proxy']={'server':f'{P.scheme}://{P.hostname}:{P.port}'}
 b=p.chromium.launch(**launch)
 for width,height in [(390,844),(1280,800)]:
  c=b.new_context(viewport={'width':width,'height':height},has_touch=width==390,is_mobile=width==390,device_scale_factor=1)
  def safe(route):
   if route.request.method not in ('GET','HEAD','OPTIONS'): route.fulfill(status=204,body='')
   else: route.continue_()
  writes=[]
  def observe(route):
   if route.request.method not in ('GET','HEAD','OPTIONS'): writes.append(route.request.url)
   safe(route)
  c.route('**/*',observe)
  page=c.new_page(); errors=[]; page.on('pageerror',lambda e: errors.append(str(e)))
  start=time.monotonic()
  page.goto(host,wait_until='domcontentloaded',timeout=60000)
  page.locator('#play').wait_for(timeout=60000)
  if page.get_by_text('Reject optional',exact=True).count(): page.get_by_text('Reject optional',exact=True).click()
  page.locator('.en-more summary').click()
  page.locator('#try-lesson').click()
  page.get_by_text('18+ · Full city',exact=True).click()
  page.get_by_role('heading',name='Restore the ordering page',exact=True).wait_for(timeout=60000)
  print(width,'MISSION OPEN',round(time.monotonic()-start,1),'sec',flush=True)
  assert page.get_by_role('button',name='Watch full lesson',exact=True).is_visible()
  print('MISSION',norm(page.locator('.gd-starter-mission').inner_text()),flush=True)
  page.screenshot(path=f'/tmp/gd-pilot-{width}-start.png')
  assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
  if width==390:
   page.get_by_text('Full lesson explanation & sources',exact=True).click()
   assert page.get_by_text('The internet is a global network of computers and servers.',exact=False).is_visible()
   assert page.get_by_text('If other pages open, the campus server may be down',exact=False).is_visible()
   page.get_by_text('Full lesson explanation & sources',exact=True).click()
   page.get_by_role('button',name='The bank',exact=True).click()
   assert 'Not yet.' in page.locator('.sm-feedback').inner_text()
   assert 'Filed to your CV' not in page.locator('body').inner_text()
  for i,answer in enumerate(['A server that holds the page','Small packets that follow shared protocols','Everyone follows shared protocols']):
   page.get_by_role('button',name=answer,exact=True).click()
   print(width,'STEP',i+1,round(time.monotonic()-start,1),norm(page.locator('.sm-feedback').inner_text()),flush=True)
   page.get_by_role('button',name='Continue mission' if i<2 else 'Restore menu & finish lesson',exact=True).click()
  page.get_by_text('Filed to your CV.',exact=False).wait_for(timeout=10000)
  receipt=norm(page.locator('.st-starter-receipt').inner_text())
  print(width,'WIN',round(time.monotonic()-start,1),receipt,'errors',errors,flush=True)
  if width==390: assert '+$10.00 practice bonus.' in receipt
  else: assert '+$15.00 practice bonus.' in receipt
  assert page.get_by_text('3 / 3 decisions solved',exact=True).is_visible()
  assert page.get_by_role('button',name='Share lesson result',exact=True).is_visible()
  assert not any('/api/track' in u for u in writes),writes
  assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
  page.screenshot(path=f'/tmp/gd-pilot-{width}-win.png')
  # The legitimate save gate is reused, with the existing case (not a new system).
  page.get_by_role('button',name='Enter city & investigate a case',exact=True).click()
  page.wait_for_url('**/?first-case=1',timeout=30000)
  print(width,'ENTER CASE URL',round(time.monotonic()-start,1),page.url,flush=True)
  page.get_by_text('A familiar name',exact=False).first.wait_for(timeout=90000)
  print(width,'CASE',round(time.monotonic()-start,1),norm(page.locator('body').inner_text())[:1200], 'errors',errors,flush=True)
  page.screenshot(path=f'/tmp/gd-pilot-{width}-case.png')
  page.get_by_role('button',name='Investigate in Scam Inbox',exact=True).click()
  lab=page.locator('dialog.gd-pg[open]')
  lab.get_by_role('button',name='Call my friend on the number I already have').click(timeout=30000)
  lab.get_by_role('button',name='Close this case').click()
  lab.get_by_role('button',name='Close',exact=True).first.click()
  page.get_by_role('button',name='Save private practice sample').wait_for(timeout=30000)
  print(width,'MATCHED PRACTICE',round(time.monotonic()-start,1),'sec',flush=True)
  assert not errors
  c.close()
 # An arbitrary shared clip must not acquire a guest progression session.
 c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
 c.route('**/*',safe)
 pg=c.new_page();pg.goto(host+'/watch.html?lesson=internet',wait_until='domcontentloaded')
 pg.locator('.studio').wait_for(timeout=60000)
 assert pg.locator('.gd-starter-mission').count()==0
 assert pg.get_by_text('Public lesson preview · progress is not saved here.').is_visible()
 assert pg.get_by_role('link',name='Start playable lesson & save progress').is_visible()
 assert 'Filed to your CV' not in pg.locator('body').inner_text()
 print('SHARED LINK: original film, no receipt or pilot',flush=True)
 c.close();b.close()
