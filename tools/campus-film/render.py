"""Render a new Campus Studio edition from recorded game-rig frames and the released audio.
Run from repo root: python tools/campus-film/render.py <numbered-frame-dir> <scratch-dir> [slug ...].
Needs ffmpeg/ffprobe, Pillow and a sans font; all public originals stay unmodified."""
from pathlib import Path
import os, sys, subprocess as sp, json, math
from concurrent.futures import ThreadPoolExecutor
from PIL import Image,ImageDraw,ImageFont
from storyboards import BOARDS
frames,tmp=map(Path,sys.argv[1:3]);tmp.mkdir(parents=True,exist_ok=True)
demo=Path('public/demo');
def run(a):sp.run(a,check=True)
ff=['ffmpeg','-hide_banner','-loglevel','error','-y','-threads','2']
plate=tmp/'campus-set.mp4'
if not plate.exists():run(ff+['-framerate','24','-i',str(frames/'%04d.jpg'),'-pix_fmt','yuv420p','-c:v','libx264','-threads','2','-preset','veryfast','-crf','18',str(plate)])
prefix='/usr/share/fonts/truetype/'
def font(size,bold=False,display=False):
 p=prefix+('artifacts/cormorant-garamond/CormorantGaramond_700Bold.ttf' if display else 'artifacts/inter/Inter_'+('700Bold' if bold else '400Regular')+'.ttf')
 return ImageFont.truetype(p if os.path.isfile(p) else prefix+'dejavu/DejaVuSans'+('-Bold' if bold else '')+'.ttf',size)
ivory='#f8f4e8';ink='#102f24';green='#0d6143';gold='#94723a';soft='#93a993'
def glyph(d,x,y,key,c):
 # Purpose-drawn, scale-independent teaching symbols. No emoji or missing font glyphs.
 def pts(*p):return [(x+a,y+b) for a,b in p]
 def line(*p,w=3):d.line(pts(*p),fill=c,width=w,joint='curve')
 def box(a,b,u,v,r=2):d.rounded_rectangle((x+a,y+b,x+u,y+v),r,outline=c,width=3)
 def circ(a,b,r):d.ellipse((x+a-r,y+b-r,x+a+r,y+b+r),outline=c,width=3)
 if key=='phone':box(-9,-15,9,15,3);line((-3,10),(3,10))
 elif key in ('file','page','calendar','image','ledger','book'):
  if key=='book':line((-16,-11),(-8,-11),(0,-7),(8,-11),(16,-11),(16,11),(8,11),(0,15),(-8,11),(-16,11),(-16,-11));line((0,-6),(0,14))
  else:
   box(-14,-13,14,13,3);line((-13,-5),(13,-5))
   if key=='image':line((-9,8),(-2,0),(3,5),(6,2),(11,8))
   else:line((-8,1),(6,1));line((-8,7),(2,7))
 elif key=='network':
  line((-10,6),(0,-10),(11,6),(-10,6));[circ(a,b,4) for a,b in [(-11,7),(0,-11),(11,7)]]
 elif key=='server':
  for v in [-11,0,11]:box(-14,v-4,14,v+4);line((7,v),(10,v),w=2)
 elif key=='coin':
  circ(0,0,14);line((-5,7),(-5,-7),(5,7),(5,-7));line((-9,-2),(8,-2),w=2);line((-9,2),(8,2),w=2)
 elif key in ('chat','bag','safe','bank'):
  if key=='chat':line((-14,-11),(14,-11),(14,8),(-3,8),(-10,15),(-10,8),(-14,8),(-14,-11));line((-8,-2),(8,-2))
  if key=='bag':box(-12,-5,12,14);line((-6,-5),(-6,-9),(-3,-13),(3,-13),(6,-9),(6,-5))
  if key=='safe':box(-15,-12,15,12,3);circ(2,0,5);line((-10,-3),(-10,3))
  if key=='bank':line((-16,-5),(0,-15),(16,-5),(-16,-5));[line((j,-2),(j,9)) for j in [-10,-3,4,11]];line((-16,12),(16,12))
 elif key=='key':circ(-6,-4,7);line((-1,1),(10,12),(14,8));line((5,7),(9,3))
 elif key=='check':line((-13,0),(-4,9),(15,-10),w=4)
 elif key=='clock':circ(0,0,14);line((0,-9),(0,1),(7,5))
 elif key=='exchange':line((-14,-6),(13,-6),(7,-12));line((14,6),(-13,6),(-7,12))
 elif key=='tag':line((-14,-12),(0,-12),(14,2),(1,14),(-14,-1),(-14,-12));circ(-8,-6,2)
 elif key=='down':line((-15,-7),(-6,0),(1,-4),(14,10),(6,10));line((14,10),(14,2))
 elif key=='play':line((-8,-13),(13,0),(-8,13),(-8,-13))
 elif key=='pen':line((-11,13),(-7,1),(7,-13),(14,-6),(0,8),(-11,13));line((3,-8),(9,-2))
 elif key=='person':circ(0,-7,7);line((-13,13),(-11,6),(-5,3),(5,3),(11,6),(13,13))
 elif key=='link':line((-3,5),(5,-3));line((-8,2),(-13,7),(-7,13),(-1,7));line((0,-6),(7,-13),(13,-7),(7,0))
 elif key=='stop':line((-6,-14),(6,-14),(14,-6),(14,6),(6,14),(-6,14),(-14,6),(-14,-6),(-6,-14));line((0,-8),(0,3));circ(0,8,1)
 else:raise ValueError(key)
def fit(d,t,maxw,size,b=False,display=False):
 while size>14:
  f=font(size,b,display)
  if d.textlength(t,font=f)<=maxw:return f
  size-=1
 return font(size,b,display)
def board(slug,content,active,index,total):
 _,title,field,note=content
 im=Image.new('RGB',(768,296),ivory);d=ImageDraw.Draw(im)
 d.rectangle((0,0,768,3),fill='#d4b475')
 d.text((30,27),'C A M P U S   /   F I E L D   N O T E S',font=font(15,True),fill=green,anchor='lm')
 d.text((738,27),f'{index+1:02d}  /  {total:02d}',font=font(17,True),fill=gold,anchor='rm')
 d.text((29,77),title,font=fit(d,title,711,48,True,True),fill=ink,anchor='lm')
 nodes=[v.split(':',1) for v in field.split('|')];xs=[130,384,638]
 d.line((xs[0],150,xs[-1],150),fill='#bdc7b5',width=2)
 for k,((symbol,label),x) in enumerate(zip(nodes,xs)):
  selected=k==active;d.ellipse((x-29,121,x+29,179),fill=green if selected else '#edf0e4',outline='#9cba9c' if not selected else '#b89a5d',width=2)
  glyph(d,x,150,symbol,'#faf6e7' if selected else green)
  d.text((x,205),label,anchor='mm',font=fit(d,label,222,24,True),fill=ink)
 d.line((31,230,737,230),fill='#d8cfb7',width=1)
 # Keep the bottom 18px free for native controls when they appear.
 d.text((384,258),note,font=fit(d,note,708,22),fill=ink,anchor='mm')
 return im
def render(slug):
 original=demo/f'campus-{slug}.mp4';probe=json.loads(sp.check_output(['ffprobe','-v','error','-show_entries','format=duration:stream=codec_type,duration','-of','json',str(original)]));dur=float(next(i['duration'] for i in probe['streams'] if i['codec_type']=='video'))
 folder=tmp/slug;folder.mkdir(exist_ok=True);rows=BOARDS[slug];cmd=[]
 for i,row in enumerate(rows):
  st=row[0];stop=rows[i+1][0] if i+1<len(rows) else dur
  if stop<=st:raise ValueError((slug,i,st,stop))
  for j in range(3):
   current=folder/f'{i}-{j}.png';board(slug,row,j,i,len(rows)).save(current)
   # Whole frame durations. Holds advance in order, never ahead of the next topic.
   cmd.extend([f"file '{current.resolve()}'",f'duration {(stop-st)/3:.8f}'])
 cmd.append(cmd[-2]);seq=folder/'board.ffconcat';seq.write_text('\n'.join(cmd)+'\n')
 target=demo/'campus-mentor-studio-preview.mp4' if slug=='mentor-intro' else demo/f'campus-studio-{slug}.mp4'
 run(ff+['-stream_loop','-1','-i',str(plate),'-f','concat','-safe','0','-i',str(seq),'-i',str(original),'-filter_complex_threads','1','-filter_complex','[1:v]fps=24,format=yuv420p[board];[0:v][board]vstack=inputs=2,format=yuv420p[v]','-map','[v]','-map','2:a:0','-t',str(dur),'-c:v','libx264','-threads','2','-profile:v','main','-preset','veryfast','-crf','26','-c:a','copy','-movflags','+faststart',str(target)])
 # Preserve the complete original AAC stream, including priming/tail samples outside the nominal video duration.
 temp=target.with_suffix('.remux.mp4')
 run(ff+['-i',str(target),'-i',str(original),'-map','0:v:0','-map','1:a:0','-c','copy','-movflags','+faststart',str(temp)])
 temp.replace(target)
 print(slug, f'{dur:.2f}s',target.stat().st_size,flush=True)
if __name__=='__main__':
 with ThreadPoolExecutor(max_workers=2) as ex:list(ex.map(render,sys.argv[3:] or BOARDS))
