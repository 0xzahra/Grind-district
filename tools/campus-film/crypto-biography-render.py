"""Original source-linked portrait documentaries. Inputs are a reviewed scene
specification with original narration text and timestamped, real voice audio.
No face substitutions, no generated real-world scene presented as archive."""
import os,sys,subprocess,json,math,re
from functools import lru_cache
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont,ImageOps,ImageFilter
import numpy as np
ROOT=Path(__file__).resolve().parents[2];OUT=Path(os.environ.get('DOC_OUT','/tmp/gd-doc-film'));SRC=OUT/'assets'
W,H,FPS=1080,1920,24;END=6
green='#8de9ad';cream='#fff8e9';gold='#eaca86';shadow='#041b13';muted='#c6d7ce'
fontdir=Path('/usr/share/fonts/truetype/dejavu')
@lru_cache(None)
def font(size,bold=False,serif=False):return ImageFont.truetype(str(fontdir/('DejaVuSerif.ttf' if serif else 'DejaVuSans-Bold.ttf' if bold else 'DejaVuSans.ttf')),size)
def text(d,xy,s,size,bold=False,serif=False,fill=cream,anchor='lt',stroke=0):d.text(xy,s,font=font(size,bold,serif),fill=fill,anchor=anchor,stroke_width=stroke,stroke_fill=shadow)
def wrap(s,f,m):
 lines=[];cur=''
 for w in s.split():
  n=(cur+' '+w).strip()
  if cur and f.getlength(n)>m:lines.append(cur);cur=w
  else:cur=n
 if cur:lines.append(cur)
 return lines
def title(d,s,y,limit=908,size=80):
 lines=wrap(s,font(size,True),limit)
 while len(lines)>2 and size>40:size-=3;lines=wrap(s,font(size,True),limit)
 for i,l in enumerate(lines):text(d,(80,y+i*(size+10)),l,size,True,fill=cream)
 return y+len(lines)*(size+10)
def ease(t):t=max(0,min(1,t));return 1-(1-t)**3
@lru_cache(None)
def art(key):
 parts=key.split(':',1)
 if len(parts)==1:p=SRC/key
 else:
  p=ROOT/'public'/({'coin':'coins','story':'campus/stories','prop':'campus/cutouts'}[parts[0]])/parts[1]
  if parts[0]=='coin' and parts[1] in ('eth.png','hype.png') and (SRC/parts[1]).exists():p=SRC/parts[1]
 im=Image.open(p).convert('RGBA')
 if im.getchannel('A').getextrema()[0]==0:
  bbox=im.getchannel('A').getbbox()
  if bbox:im=im.crop(bbox)
 return im
# Native 1080p portrait and a separate actual historical photograph where available.
yy,xx=np.mgrid[0:H,0:W]
r=np.sqrt(((xx-W*.40)/(W*.99))**2+((yy-H*.36)/(H*.82))**2)
mix=np.clip(1-r,0,1)[...,None];arr=np.array([6,20,16])+mix*np.array([13,42,28])
BG=Image.fromarray(np.uint8(arr)).convert('RGBA')
CREDIT=Image.open(ROOT/'public/campus/video-credits.webp').convert('RGB')
@lru_cache(None)
def photobg(name,position):
 # slight reframing of an authentic source, no alteration to appearance.
 im=art(name).convert('RGB');crop=ImageOps.fit(im,(W,1190),Image.Resampling.LANCZOS,centering=(position,.16))
 canvas=BG.copy();canvas.paste(crop,(0,0))
 shade=np.zeros((1190,W,4),dtype=np.uint8);shade[:,:,:3]=[6,21,16]
 y=np.linspace(0,1,1190);alpha=np.clip(.5*np.maximum(0,1-y/.25)+np.maximum(0,(y-.55)/.45)*.98,0,.98)
 shade[:,:,3]=np.uint8(alpha[:,None]*255);canvas.alpha_composite(Image.fromarray(shade),(0,0));return canvas
@lru_cache(maxsize=512)
def scaled(key,size,angle):
 im=art(key).copy();scale=min(size/im.width,size/im.height);im=im.resize((max(1,round(im.width*scale)),max(1,round(im.height*scale))),Image.Resampling.LANCZOS)
 if angle:im=im.rotate(angle,Image.Resampling.BICUBIC,expand=True)
 a=im.getchannel('A');mask=a.filter(ImageFilter.GaussianBlur(12));drop=Image.new('RGBA',im.size,(0,10,4,0));drop.putalpha(mask.point(lambda x:int(.55*x)));return im,drop
def drawart(frame,key,cx,cy,size,angle=0,alpha=1):
 # Rounded steps keep raster work bounded without any fake person reconstruction.
 size=max(32,int(size/6)*6);angle=round(angle)
 im,drop=scaled(key,size,angle)
 if alpha<.999:
  im=im.copy();im.putalpha(im.getchannel('A').point(lambda v:int(v*alpha)))
  drop=drop.copy();drop.putalpha(drop.getchannel('A').point(lambda v:int(v*alpha)))
 x=int(cx-im.width/2);y=int(cy-im.height/2)
 frame.alpha_composite(drop,(x+8,y+12));frame.alpha_composite(im,(x,y))
def numtext(s):
 pairs=[('two thousand twenty-six','2026'),('two thousand twenty-five','2025'),('two thousand twenty-four','2024'),('two thousand twenty-three','2023'),('two thousand twenty-two','2022'),('two thousand twenty-one','2021'),('two thousand twenty','2020'),('two thousand seventeen','2017'),('two thousand sixteen','2016'),('two thousand fifteen','2015'),('two thousand fourteen','2014'),('two thousand thirteen','2013'),('two thousand eleven','2011'),('two thousand ten','2010'),('two thousand nine','2009'),('two thousand eight','2008'),('two thousand five','2005'),('ten thousand bitcoins','10,000 BTC'),('twenty euros','€20'),('ten bitcoins','10 BTC'),('nineteen accounts','19 accounts'),('thirty-one percent','31%'),('four billion dollars','$4 billion'),('fifty million dollar','$50 million')]
 for a,b in pairs:s=re.sub(re.escape(a),b,s,flags=re.I)
 return s
def makecues(ep):
 cues=[]
 for c in ep['captions']:
  # Captions use the complete spoken sentence in readable chunks; duration is
  # measured from the actual source PCM, not from an assumed speaking speed.
  w=numtext(c['text']).split();groups=[w[i:i+7] for i in range(0,len(w),7)];weights=[sum(max(2,len(x)) for x in v) for v in groups];total=sum(weights);at=c['start']
  for g,weight in zip(groups,weights):
   dur=(c['end']-c['start'])*weight/total;cues.append((at,at+dur,' '.join(g)));at+=dur
 return cues
def config(ep):
 cues=makecues(ep)
 def frame(t):
  if t>=ep['duration']:return CREDIT
  i=next((i for i,s in enumerate(ep['timing']) if s['start']<=t<s['end']),len(ep['scenes'])-1)
  s=ep['scenes'][i];tim=ep['timing'][i];lt=t-tim['start'];intro=ease(lt/.6);fl=8*math.sin(lt*1.05)
  isphoto=bool(s.get('photo'))
  if isphoto:
   # Source photograph remains visibly identifiable without any generated facial changes.
   pos=.52 if s['photo']!='cz.jpg' else .55
   im=photobg(s['photo'],pos).copy()
   if s.get('art'):drawart(im,s['art'][0],907,900+fl,215*(.93+.07*intro),-3,alpha=intro)
  else:
   im=BG.copy()
   artlist=s.get('art',[]);n=len(artlist)
   if n==1:drawart(im,artlist[0],540,760+fl,790*(.91+.09*intro),1,alpha=intro)
   elif n==2:
    first,second=artlist
    # Documents have a clearly readable exhibit; symbolic props have separate depth.
    if first.endswith('.png') and ':' not in first:
     drawart(im,first,540,640+fl,850*(.95+.05*intro),-3,alpha=intro)
     drawart(im,second,740,900-fl,315,5,alpha=ease((lt-.17)/.6))
    else:
     drawart(im,first,325,710+fl,530*(.90+.10*intro),-3,alpha=intro)
     drawart(im,second,755,760-fl,415*(.9+.10*intro),5,alpha=ease((lt-.17)/.6))
   elif n>=3:
    for j,(pos,size) in enumerate([((260,740),350),((540,650),495),((820,740),350)]):
     x,y=pos;drawart(im,artlist[j],x,y+fl*(j-1),size*(.88+.12*intro),[-7,0,7][j],alpha=ease((lt-j*.12)/.6))
  d=ImageDraw.Draw(im)
  # Legible editorial index on the source image itself, no UI widget/chrome.
  d.line((80,97,1000,97),fill='#baa66c',width=2);text(d,(80,124),'GRIND DISTRICT / CRYPTO HISTORIES',24,True,fill=green);text(d,(1000,124),f"EP. {ep['number']:02d} · {i+1}/{len(ep['scenes'])}",24,True,fill=gold,anchor='rt')
  if not isphoto:text(d,(82,220),s['date'].upper(),30,True,fill=gold)
  else:
   text(d,(82,240),s['date'].upper(),28,True,fill=gold,stroke=2)
   if s.get('credit'):
    for j,l in enumerate(wrap(s['credit'],font(23),900)):text(d,(82,995+j*29),l,23,fill=muted,stroke=2)
  title_y=1100 if isphoto else 1035
  end=title(d,s['headline'],title_y,size=74 if len(s['headline'])<30 else 66)
  for j,l in enumerate(wrap(s['detail'],font(38,False,True),915)):text(d,(82,end+14+j*47),l,38,serif=True,fill=green)
  for j,l in enumerate(wrap(s['source'],font(25),900)):text(d,(82,1433+j*31),l,25,fill=muted)
  cap=next((v for a,b,v in cues if a<=t<b),'')
  if not cap:
   recent=[(a,b,v) for a,b,v in cues if b<=t and t-b<.3]
   if recent:cap=recent[-1][2]
  lines=wrap(cap,font(49,True),900);y=1604-(len(lines)-1)*30
  for j,l in enumerate(lines):text(d,(540,y+j*60),l,49,True,fill=cream,anchor='mm',stroke=4)
  d.line((80,1765,1000,1765),fill='#284c37',width=4);d.line((80,1765,80+920*(t/ep['duration']),1765),fill=gold,width=4)
  text(d,(80,1807),'GRINDDISTRICT.APP / ORIGINAL DOCUMENTARY',23,True,fill=muted)
  return im.convert('RGB')
 return frame
episodes=json.loads((OUT/'episodes-timed.json').read_text())
requested=set(sys.argv[1:]) or {ep['id'] for ep in episodes}
for ep in episodes:
 if ep['id'] not in requested:continue
 draw=config(ep)
 if os.environ.get('DOC_TEST'):
  for i,s in enumerate(ep['timing']):draw(s['start']+min(2,(s['end']-s['start'])/2)).resize((270,480)).save(OUT/f"{ep['id']}-scene{i+1}.jpg")
  continue
 fname=OUT/f"Crypto-Histories-{ep['number']:02d}-{ep['slug']}.mp4"
 if fname.exists() and fname.stat().st_size>100000 and os.environ.get('DOC_KEEP'):continue
 args=['ffmpeg','-hide_banner','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-i',str(OUT/(ep['slug']+'.wav')),'-filter_complex',f'[1:a]apad=pad_dur={END},aresample=48000,alimiter=limit=0.88[a]','-map','0:v','-map','[a]','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-t',f"{ep['duration']+END:.3f}",'-movflags','+faststart',str(fname)]
 p=subprocess.Popen(args,stdin=subprocess.PIPE)
 try:
  for n in range(math.ceil((ep['duration']+END)*FPS)):
   p.stdin.write(draw(n/FPS).tobytes())
   if n%360==0:print(ep['id'],n/FPS,flush=True)
 finally:p.stdin.close()
 if p.wait()!=0:raise SystemExit('encode failed: '+ep['id'])
 print('DONE',fname,flush=True)
