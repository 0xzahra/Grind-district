"""Re-render only the existing film's 3D presenter; preserve lower teaching board,
duration, AAC bytes, caption timing, and original editions. Output candidates only."""
import base64, hashlib, json, math, os, subprocess as sp, sys
from pathlib import Path
from array import array
from playwright.sync_api import sync_playwright
slug, folder, port = sys.argv[1:4]
scene = sys.argv[4] if len(sys.argv)>4 else 'arcade'
out = Path(folder); out.mkdir(parents=True,exist_ok=True)
sources = {k:Path(f'public/demo/campus-studio-{k}-{slug}.mp4') for k in ('portrait','hd')}
def probe(p):
 return json.loads(sp.check_output(['ffprobe','-v','error','-show_entries','stream=codec_type,width,height,duration,r_frame_rate','-of','json',str(p)]))['streams']
def track(p,kind): return next(t for t in probe(p) if t['codec_type']==kind)
def aac(p):return sp.check_output(['ffmpeg','-v','error','-i',str(p),'-map','0:a:0','-c:a','copy','-f','adts','-'])
dur=float(track(sources['hd'],'video')['duration']);frames=round(dur*24)
assert all(abs(float(track(p,'video')['duration'])-dur)<.045 for p in sources.values())
pcm=sp.check_output(['ffmpeg','-v','error','-i',str(sources['hd']),'-map','0:a:0','-ac','1','-ar','24000','-f','s16le','-'])
s=array('h');s.frombytes(pcm)
envelope=[max(0,min(1,(math.sqrt(sum(v*v for v in s[i*1000:(i+1)*1000])/max(len(s[i*1000:(i+1)*1000]),1))-140)/1900)) for i in range(frames)]
fdir=out/'frames';fdir.mkdir(exist_ok=True)
# Resume only an identical rig, scene, inputs and authoring source. A changed model or
# test candidate must never be mixed into another render's cached frames.
statefile=out/'inputs.json'
inputs={'slug':slug,'set':scene,'frames':frames,
 'sha256':{str(p):hashlib.sha256(p.read_bytes()).hexdigest() for p in [*sources.values(),Path('public/models/figures/r2/zahra-mentor-official.glb'),Path('src/humans.ts'),Path('tools/campus-film/set.js')]}}
if statefile.exists():
 assert json.loads(statefile.read_text())==inputs,'render inputs changed; use a new empty output folder'
else:
 assert not any(fdir.iterdir()),'old frames without input fingerprint; use a new empty output folder'
 statefile.write_text(json.dumps(inputs,indent=2))
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_EXECUTABLE'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--no-sandbox'])
 pg=b.new_page(viewport={'width':1080,'height':1080})
 errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
 pg.goto(f'http://127.0.0.1:{port}/tools/campus-film/set.html?set={scene}&hd=1',timeout=90000)
 pg.wait_for_function('window.filmReady',timeout=120000)
 existing=0
 for n in range(frames):
  f=fdir/f'{n:06d}.jpg'
  if not f.exists() or f.stat().st_size<1000:break
  existing+=1
 if existing:pg.evaluate('(values)=>{for(let i=0;i<values.length;i++)filmAdvance(i/24,values[i])}',envelope[:existing])
 for n in range(existing,frames):
  frame=base64.b64decode(pg.evaluate('([t,m])=>filmFrame(t,m)',[n/24,envelope[n]]))
  f=fdir/f'{n:06d}.jpg';tmp=f.with_suffix('.tmp');tmp.write_bytes(frame);tmp.replace(f)
  if n%48==0:print('frame',n,'/',frames,flush=True)
 assert not errors,errors
 b.close()
ff=['ffmpeg','-v','error','-y','-threads','2']
plate=out/'presenter.mp4'
sp.run(ff+['-framerate','24','-i',str(fdir/'%06d.jpg'),'-frames:v',str(frames),'-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p',str(plate)],check=True)
for k,source in sources.items():
 v=track(source,'video');w,h=v['width'],v['height'];assert (w,h) in [(540,960),(1080,1920)]
 candidate=out/source.name
 sp.run(ff+['-i',str(plate),'-i',str(source),'-filter_complex_threads','1','-filter_complex',f'[0:v]scale={w}:{w},setsar=1[p];[1:v]crop={w}:{h-w}:0:{w},setsar=1[b];[p][b]vstack=inputs=2,format=yuv420p[v]','-map','[v]','-map','1:a:0','-c:v','libx264','-preset','veryfast','-crf','21' if k=='hd' else '24','-c:a','copy','-movflags','+faststart',str(candidate)],check=True)
 # Exact AAC means no new narration/music, no trimming or alignment drift.
 assert aac(source)==aac(candidate)
 q=track(candidate,'video');assert (q['width'],q['height'])==(w,h) and abs(float(q['duration'])-float(v['duration']))<.045
 print('PASS',k,slug,w,h,'exact AAC',hashlib.sha256(aac(source)).hexdigest(),'bytes',candidate.stat().st_size,flush=True)
(out/'verified.json').write_text(json.dumps({'slug':slug,'duration':dur,'frames':frames,'sha256':{k:hashlib.sha256((out/p.name).read_bytes()).hexdigest() for k,p in sources.items()}},indent=2))
