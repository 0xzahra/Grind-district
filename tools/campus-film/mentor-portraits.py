"""Render the authored game rig to three portraits; candidates only.
Run with Studio Vite and CHROMIUM_EXECUTABLE, matching record.py."""
import base64, os, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
folder=Path(sys.argv[1]);folder.mkdir(parents=True,exist_ok=True)
port=sys.argv[2] if len(sys.argv)>2 else '47321'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_EXECUTABLE'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--no-sandbox'])
 page=b.new_page(viewport={'width':420,'height':620})
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(f'http://127.0.0.1:{port}/tools/campus-film/mentor-preview.html',timeout=90000)
 page.wait_for_function('window.ready',timeout=80000)
 for name,angle,mode,close in [('front',3.141592653589793,'idle',False),('side',1.5707963267948966,'idle',False),('back',0,'idle',False),('talk',3.141592653589793,'talk',True),('walk',3.9269908169872414,'walk',False),('face',3.141592653589793,'idle',True)]:
  page.evaluate('([a,m,c])=>pose(a,m,c)',[angle,mode,close])
  page.screenshot(path=str(folder/f'{name}.png'))
 for name in ('avatar','cover','full'):
  (folder/f'zahra-{name}.webp').write_bytes(base64.b64decode(page.evaluate('name=>renderPortrait(name)',name)))
 assert not errors,errors
 b.close()
