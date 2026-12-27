"""Private local browser regression for explicit first-lesson routes. No hosted preview or external writes."""
import os,sys
from playwright.sync_api import sync_playwright
host=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4190'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE','/tmp/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 for path in ('/?lesson=internet&src=demo&guided=1','/?lesson=internet&src=guide&guided=1','/?lesson=internet&src=discover&guided=1','/watch.html?lesson=internet&starter=1'):
  c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,service_workers='block',reduced_motion='reduce');c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(host) and r.request.method=='GET' and '/api/' not in r.request.url else r.abort());c.route_web_socket('**/*',lambda s:s.close());pg=c.new_page();pg.set_default_timeout(60000);errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
  pg.goto(host+path,wait_until='domcontentloaded'); age=pg.get_by_text('18+ · Full city',exact=True);age.wait_for();assert pg.locator('.gd-starter-mission').count()==0,path;age.click();pg.get_by_role('heading',name='Restore the ordering page',exact=True).wait_for(timeout=90000); assert pg.get_by_role('button',name='Watch full lesson',exact=True).is_visible();assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth+1');assert not errors,errors
  if 'src=guide' in path:
   for i,answer in enumerate(['A server that holds the page','Small packets that follow shared protocols','Everyone follows shared protocols']):
    pg.get_by_role('button',name=answer,exact=True).click();pg.get_by_role('button',name='Continue mission' if i<2 else 'Restore menu & finish lesson',exact=True).click()
   pg.get_by_text('Filed to your CV.',exact=False).wait_for(); assert pg.get_by_text('3 / 3 decisions solved',exact=True).is_visible();print('GUIDE ROUTE COMPLETION FILED',flush=True)
  print('PASS explicit adult guest',path,flush=True);c.close()
 c=b.new_context(viewport={'width':1280,'height':800},service_workers='block');c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(host) and r.request.method=='GET' and '/api/' not in r.request.url else r.abort());pg=c.new_page();pg.goto(host+'/watch.html?lesson=internet',wait_until='domcontentloaded');pg.get_by_text('Public lesson preview · progress is not saved here.',exact=True).wait_for();assert pg.locator('.gd-starter-mission').count()==0;assert pg.get_by_role('link',name='Start playable lesson & save progress').is_visible();assert pg.get_by_text('Filed to your CV.',exact=False).count()==0;print('PASS public watch preview no progression',flush=True);c.close();b.close()
