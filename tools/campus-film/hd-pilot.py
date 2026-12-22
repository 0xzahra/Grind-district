"""Genuine HD Studio portrait renderer. Render a native 1080x1080 presenter plate,
then composite a native 1080x840 line-art teaching board; preserve the original AAC.
The existing videos are never overwritten: candidates are written to scratch."""
import base64, json, math, os, subprocess as sp, sys
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
from playwright.sync_api import sync_playwright
import portrait
from storyboards import BOARDS
D=Path('public/demo')
slug=sys.argv[1]; target=Path(sys.argv[2]); target.mkdir(parents=True,exist_ok=True)
port=int(sys.argv[3]); scene=sys.argv[4] if len(sys.argv)>4 else 'arcade'
reference=D/f'campus-studio-portrait-{slug}.mp4'
if not reference.exists():reference=D/f'campus-{slug}.mp4'
duration=float(sp.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=duration','-of','csv=p=0',str(reference)]).decode().strip().split(',')[0])
frames=round(duration*24)
# Use the actual audio waveform to time visible mouth openings. This is amplitude synchronization, not invented speech.
pcm=sp.check_output(['ffmpeg','-v','error','-i',str(reference),'-map','0:a:0','-ac','1','-ar','24000','-f','s16le','-'])
from array import array
samples=array('h');samples.frombytes(pcm)
envelope=[]
for i in range(frames):
  q=samples[i*1000:(i+1)*1000]
  rms=math.sqrt(sum(v*v for v in q)/max(len(q),1))
  envelope.append(max(0,min(1,(rms-140)/1900)))
# Draw at 2x logical dimensions; type and vector lines are rendered directly on the HD canvas.
class ScaledDraw:
 def __init__(self,im):self.d=ImageDraw.Draw(im);self.s=2
 def coord(self,x):
  if isinstance(x,(tuple,list)):return type(x)(self.coord(t) for t in x)
  return x*self.s
 def _font(self,f):return ImageFont.truetype(f.path,f.size*self.s)
 def textlength(self,t,font):return self.d.textlength(t,font=self._font(font))/self.s
 def text(self,xy,text,**kw):kw['font']=self._font(kw['font']);return self.d.text(self.coord(xy),text,**kw)
 def _shape(self,name,xy,*args,**kw):
  if 'width' in kw:kw['width']*=self.s
  if args:args=tuple(self.coord(arg) for arg in args)
  return getattr(self.d,name)(self.coord(xy),*args,**kw)
 def line(self,xy,*args,**kw):return self._shape('line',xy,*args,**kw)
 def rectangle(self,xy,*args,**kw):return self._shape('rectangle',xy,*args,**kw)
 def rounded_rectangle(self,xy,*args,**kw):return self._shape('rounded_rectangle',xy,*args,**kw)
 def ellipse(self,xy,*args,**kw):return self._shape('ellipse',xy,*args,**kw)
# Avoid monkey-patching PIL globally: the existing board function receives explicit high-DPI image/draw proxies.
class HighImage:
 @staticmethod
 def new(mode,size,color):return Image.new(mode,(size[0]*2,size[1]*2),color)
class HighDraw:
 Draw=ScaledDraw
portrait.Image=HighImage;portrait.ImageDraw=HighDraw
rows=BOARDS[slug];seq=[]
for i,row in enumerate(rows):
 end=rows[i+1][0] if i+1<len(rows) else duration
 for j in range(3):
  p=target/f'board-{i}-{j}.png';portrait.board(row,j,i,len(rows)).save(p)
  seq += [f"file '{p.resolve()}'",f'duration {(end-row[0])/3:.8f}']
seq.append(seq[-2]);concat=target/'board.ffconcat';concat.write_text('\n'.join(seq)+'\n')
with sync_playwright() as pw:
 args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--no-sandbox']
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_EXECUTABLE'),args=args)
 pg=b.new_page(viewport={'width':1080,'height':1080})
 pg.on('pageerror',lambda e:print('SET ERROR',e,flush=True))
 pg.goto(f'http://127.0.0.1:{port}/tools/campus-film/set.html?set={scene}&hd=1',timeout=90000)
 pg.wait_for_function('window.filmReady',timeout=120000)
 ff=['ffmpeg','-v','error','-y','-threads','2']
 plate=target/'presenter.mp4'
 # Durable frames: verified images survive interruption. Replay only the tiny animation
 # state for prior frames, then render from the first missing one. Never rerender completed clips.
 frame_dir=target/'presenter_frames';frame_dir.mkdir(exist_ok=True)
 can_resume=pg.evaluate("typeof window.filmAdvance==='function'")
 existing=0
 if can_resume:
  for n in range(frames):
   f=frame_dir/f'{n:06d}.jpg'
   if not f.exists() or f.stat().st_size<1000:break
   existing+=1
  if existing:
   pg.evaluate('(values)=>{for(let i=0;i<values.length;i++)filmAdvance(i/24,values[i])}',envelope[:existing])
   print('resuming at',existing,'of',frames,flush=True)
 for n in range(existing,frames):
  mouth=envelope[n]
  frame=base64.b64decode(pg.evaluate('([t,m])=>filmFrame(t,m)',[n/24,mouth]))
  f=frame_dir/f'{n:06d}.jpg';tmp=f.with_suffix('.tmp')
  tmp.write_bytes(frame);tmp.replace(f)
  if n%48==0:print('frame',n,'/',frames,flush=True)
 sp.run(ff+['-framerate','24','-i',str(frame_dir/'%06d.jpg'),'-frames:v',str(frames),'-c:v','libx264','-preset','veryfast','-crf','21','-pix_fmt','yuv420p',str(plate)],check=True)
 b.close()
out=target/f'campus-studio-hd-{slug}.mp4'
sp.run(ff+['-i',str(plate),'-f','concat','-safe','0','-i',str(concat),'-i',str(reference),'-filter_complex_threads','1','-filter_complex','[0:v]fps=24[p];[1:v]fps=24,format=yuv420p[b];[p][b]vstack=inputs=2,format=yuv420p[v]','-map','[v]','-map','2:a:0','-c:v','libx264','-preset','veryfast','-crf','21','-c:a','copy','-t',str(duration),'-movflags','+faststart',str(out)],check=True)
# Some sources have a final AAC packet that extends milliseconds beyond the last
# video frame. Keep the complete original stream rather than trimming narration.
if portrait.aud(reference)!=portrait.aud(out):
 repaired=out.with_suffix('.remux.mp4')
 sp.run(ff+['-i',str(out),'-i',str(reference),'-map','0:v:0','-map','1:a:0','-c','copy','-movflags','+faststart',str(repaired)],check=True)
 assert portrait.aud(reference)==portrait.aud(repaired)
 repaired.replace(out)
assert portrait.aud(reference)==portrait.aud(out)
meta=json.loads(sp.check_output(['ffprobe','-v','error','-show_entries','stream=width,height,duration','-of','json',str(out)]))
assert meta['streams'][0]['width']==1080 and meta['streams'][0]['height']==1920
assert abs(float(meta['streams'][0]['duration'])-duration)<.05
print('PASS native HD, preserved original narration',out,meta,flush=True)
# The verified encoded file is the durable unit; raw frame cache is no longer needed.
import shutil
shutil.rmtree(frame_dir,ignore_errors=True)
