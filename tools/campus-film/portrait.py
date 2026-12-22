"""Portrait Studio cut. Keep the original speech and chapter timing; reframe the moving
presenter and lay out each teaching board vertically. Existing 6:5 film masters stay intact."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from PIL import Image,ImageDraw,ImageFont
from storyboards import BOARDS
import sys,json,subprocess as sp,hashlib,textwrap
D=Path('public/demo'); T=Path(sys.argv[1]);T.mkdir(parents=True,exist_ok=True)
W,H,TOP=540,960,540
IVORY='#f8f4e8'; INK='#102f24'; GREEN='#105c43'; GOLD='#9a783b'
def font(size,bold=False):
    return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans'+('-Bold' if bold else '')+'.ttf',size)
def wrap(d,txt,limit,fs):
    out=[];row=''
    for word in txt.split():
        cand=(row+' '+word).strip()
        if row and d.textlength(cand,font=fs)>limit:out.append(row);row=word
        else:row=cand
    if row:out.append(row)
    return out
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

def board(row,active,index,total):
    _,title,field,note=row
    im=Image.new('RGB',(W,H-TOP),IVORY);d=ImageDraw.Draw(im)
    d.rectangle((0,0,W,4),fill='#d4b475')
    d.text((24,29),'CAMPUS / FIELD NOTES',font=font(16,True),fill=GREEN)
    d.text((W-24,31),f'{index+1:02d}/{total:02d}',font=font(16,True),fill=GOLD,anchor='rm')
    size=31
    while size>20 and len(wrap(d,title,W-46,font(size,True)))>2:size-=1
    title_rows=wrap(d,title,W-46,font(size,True))
    for k,t in enumerate(title_rows):d.text((24,65+k*size*1.1),t,font=font(size,True),fill=INK)
    nodes=[z.split(':',1) for z in field.split('|')]
    start=155
    # Step labels are large enough to read at phone width; circles preserve the sequential concept.
    d.line((50,start+23,50,start+23+64*(len(nodes)-1)),fill='#aab7a7',width=3)
    for k,(symbol,label) in enumerate(nodes):
        y=start+64*k
        selected=active==k
        d.rounded_rectangle((23,y,76,y+50),13,fill=GREEN if selected else '#e5ebdf',outline='#aab7a7',width=2)
        glyph(d,50,y+25,symbol,IVORY if selected else INK)
        fs=font(23,True)
        while d.textlength(label,font=fs)>W-110 and fs.size>15:fs=font(fs.size-1,True)
        d.text((92,y+25),label,font=fs,fill=INK,anchor='lm')
    d.line((24,348,W-24,348),fill='#cfc1a6',width=2)
    fs=font(19)
    rows=wrap(d,note,W-48,fs)
    while len(rows)>3 and fs.size>15:fs=font(fs.size-1);rows=wrap(d,note,W-48,fs)
    for k,line in enumerate(rows):d.text((25,357+k*21),line,font=fs,fill=INK)
    return im
def run(cmd):sp.run(cmd,check=True)
def aud(p):return sp.check_output(['ffmpeg','-v','error','-i',str(p),'-map','0:a:0','-c:a','copy','-f','adts','-'])
def render(slug):
    original=D/f'campus-{slug}.mp4';master=D/('campus-mentor-studio-preview.mp4' if slug=='mentor-intro' else f'campus-studio-{slug}.mp4')
    dur=float(sp.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=duration','-of','csv=p=0',str(original)]).decode().strip().split(',')[0])
    folder=T/slug;folder.mkdir(exist_ok=True);seq=[];rows=BOARDS[slug]
    for i,row in enumerate(rows):
        end=rows[i+1][0] if i+1<len(rows) else dur
        for j in range(3):
            p=folder/f'{i}-{j}.png';board(row,j,i,len(rows)).save(p)
            seq += [f"file '{p.resolve()}'",f'duration {(end-row[0])/3:.8f}']
    seq.append(seq[-2]);concat=folder/'board.ffconcat';concat.write_text('\n'.join(seq)+'\n')
    target=folder/f'campus-portrait-{slug}.mp4';temp=folder/'temp.mp4'
    ff=['ffmpeg','-v','error','-y','-threads','2']
    # Upper half: a square view of the original animated teacher, never stretch the shot or crop the teaching text.
    run(ff+['-i',str(master),'-f','concat','-safe','0','-i',str(concat),'-filter_complex_threads','1','-filter_complex',
    '[0:v]crop=344:344:152:0,scale=540:540:flags=lanczos,fps=24[presenter];[1:v]fps=24,format=yuv420p[board];[presenter][board]vstack=inputs=2,format=yuv420p[v]',
    '-map','[v]','-an','-t',str(dur),'-c:v','libx264','-preset','veryfast','-crf','29','-threads','2','-movflags','+faststart',str(temp)])
    run(ff+['-i',str(temp),'-i',str(original),'-map','0:v:0','-map','1:a:0','-c','copy','-movflags','+faststart',str(target)])
    assert aud(original)==aud(target)
    actual=float(sp.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=duration','-of','csv=p=0',str(target)]).decode().strip().split(',')[0])
    assert abs(actual-dur)<.05,(slug,dur,actual)
    temp.unlink()
    print(slug,target.stat().st_size,hashlib.sha256(target.read_bytes()).hexdigest(),flush=True)
if __name__=='__main__':
    with ThreadPoolExecutor(max_workers=2) as ex:list(ex.map(render,sys.argv[2:] or BOARDS))
