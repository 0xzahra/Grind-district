"""Record actual 3D Studio frames using a local Preview-mode Vite server only.
Usage: python tools/campus-film/record.py /tmp/frames [port]; optionally set CHROMIUM_EXECUTABLE.
For non-GPU machines, set SOFTWARE_WEBGL=1. Playwright and Chromium are dev tools, not game dependencies."""
from pathlib import Path
import base64,os,sys
from playwright.sync_api import sync_playwright
out=Path(sys.argv[1]);out.mkdir(exist_ok=True,parents=True)
port=int(sys.argv[2]) if len(sys.argv)>2 else 47321
set_name=sys.argv[3] if len(sys.argv)>3 else 'released'
assert set_name in {'released','arcade','trading','safety','workshop'}
shot=sys.argv[4] if len(sys.argv)>4 else 'host'
assert shot in {'host','seated','walking'}
count=int(os.environ.get('FRAME_COUNT','336'))
with sync_playwright() as p:
 args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'] if os.environ.get('SOFTWARE_WEBGL') else []
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_EXECUTABLE'),args=args)
 pg=b.new_page(viewport={'width':768,'height':576 if shot!='host' else 344})
 pg.on('pageerror',lambda error: print(f'Film set: {error}',flush=True))
 pg.goto(f'http://127.0.0.1:{port}/tools/campus-film/set.html?set={set_name}&shot={shot}',timeout=60000)
 pg.wait_for_function('window.filmReady',timeout=80000)
 for n in range(count):
  (out/f'{n:04d}.jpg').write_bytes(base64.b64decode(pg.evaluate('t=>filmFrame(t)',n/24)))
 b.close()
