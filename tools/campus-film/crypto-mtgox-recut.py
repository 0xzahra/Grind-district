"""Original documentary recut using the already approved original recorded
narration, CC0 Tokyo context image, public-domain marks, court documents and
original 3D symbolic illustrations. No unlicensed likeness or private location."""
import math, os, subprocess, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps, ImageFilter
from functools import lru_cache
import numpy as np
ROOT=Path(__file__).resolve().parents[2];A=ROOT/'public/campus/stories';C=ROOT/'public/campus/cutouts'
OUT=Path(os.environ.get('DOC_OUT','/tmp/gd-doc-film'));OUT.mkdir(exist_ok=True,parents=True)
INPUT=os.environ['MTGOX_ORIGINAL'];W,H=1080,1920;FPS=24
DURATION=58.498;END=6
navy='#08231c';gold='#e9ba6b';mint='#8be8b1';cream='#fff6e8';muted='#cad7cc'
fontpath=Path('/usr/share/fonts/truetype/dejavu')
@lru_cache(None)
def font(n,bold=False,serif=False):return ImageFont.truetype(str(fontpath/('DejaVuSerif.ttf' if serif else 'DejaVuSans-Bold.ttf' if bold else 'DejaVuSans.ttf')),n)
def load(p):return Image.open(p).convert('RGBA')
tokyo=load(OUT/'tokyo-full.jpg' if (OUT/'tokyo-full.jpg').exists() else A/'tokyo-2014.webp')
btc=load(A/'bitcoin-2010.webp');mtgox=load(A/'mtgox.webp');court=load(A/'court-2.webp');notice=load(A/'deadline-1.webp')
wallet=load(C/'wallet.webp');lock=load(C/'lock.webp');ledger=load(C/'ledger.webp');money=load(C/'money.webp');bch=load(ROOT/'public/coins/bch.png')
credit=Image.open(ROOT/'public/campus/video-credits.webp').convert('RGB')
caption_cues=[(0,'Imagine losing access to your Bitcoin,'),(1.5,'then waiting more than a decade'),(3,'for repayment. This is the story'),(4.5,'of Mt. Gox.'),(6.5,'In Tokyo, Mark Karpelès ran the'),(8.5,"world’s largest Bitcoin exchange at the"),(10.5,'time. Then, in February 2014,'),(12.5,'everything collapsed.'),(14.5,'The company initially reported roughly'),(16.0,'850,000 bitcoins missing,'),(18.5,'including 750,000 belonging to customers.'),(22.5,'In March, an old wallet held'),(24,'200,000 bitcoins. That still'),(26,'left an estimated 650,000 missing.'),(29.5,'Bankruptcy followed. In 2019, Karpelès'),(32,'was convicted of falsifying electronic records,'),(34.5,'but acquitted of corporate embezzlement.'),(37,'Crypto repayments began a decade later.'),(38.5,'By March 2025, the trustee'),(40.5,'reported repayments in Bitcoin and Bitcoin'),(42,'Cash to over 19,500 creditors.'),(45.5,"And the story isn’t finished. In"),(48,'October 2026, repayment deadlines moved'),(50.5,'to 31 October 2027.'),(53,'The lesson is bigger than one'),(54,'exchange. Your balance on a screen'),(55.5,"isn’t the same thing as controlling"),(57,'your keys.')]
# Original exact script: spoken number-spellings are represented as digits.
times=[0,6.35,14.4,22.35,29.35,36.7,45.3,52.8,DURATION]
scene_labels=['The hook','Tokyo · 2011–2014','Initial report · Feb 2014','Revision · March 2014','Court records · 2014 / 2019','Repayments · July 2024—March 2025','Latest trustee notice · Oct 2026','The custody lesson']
def ease(x):x=max(0,min(1,x));return 1-(1-x)**3
def paste(im,asset,cx,cy,target,angle=0,shadow=True,fade=1):
 a=asset.copy();a.thumbnail((int(target),int(target)),Image.Resampling.LANCZOS)
 if angle:a=a.rotate(angle,Image.Resampling.BICUBIC,expand=True)
 if fade<1:a.putalpha(a.getchannel('A').point(lambda x:int(x*fade)))
 pos=(int(cx-a.width/2),int(cy-a.height/2))
 if shadow:
  mask=a.getchannel('A').filter(ImageFilter.GaussianBlur(15));sh=Image.new('RGBA',a.size,(0,9,4,0));sh.putalpha(mask.point(lambda x:int(x*.52)));im.alpha_composite(sh,(pos[0]+9,pos[1]+14))
 im.alpha_composite(a,pos)
def text(d,x,y,s,size,bold=False,serif=False,fill=cream,anchor='lt',stroke=0):
 d.text((x,y),s,font=font(size,bold,serif),fill=fill,anchor=anchor,stroke_width=stroke,stroke_fill='#05160e')
def fit(d,x,y,s,size,width,bold=False,serif=False,fill=cream,anchor='lt'):
 while font(size,bold,serif).getlength(s)>width and size>24:size-=2
 text(d,x,y,s,size,bold,serif,fill,anchor)
def wrap(s,f,maxw):
 lines=[];cur=''
 for w in s.split():
  new=(' '+w if cur else w)
  if cur and f.getlength(cur+new)>maxw:lines.append(cur);cur=w
  else:cur+=new
 if cur:lines.append(cur)
 return lines
def mkbg(photo=False):
 if photo:
  raw=ImageOps.fit(tokyo.convert('RGB'),(W+120,H+160),centering=(.52,.50));bg=raw.crop((60,80,60+W,80+H));ar=np.asarray(bg).astype(np.float32)
  ys=np.linspace(0,1,H)[:,None,None];mix=np.clip(.23+ys*.75+.47*np.maximum(0,1-ys/.15),0,.95)
  ar=ar*(1-mix)+np.array([6,27,21])*mix
 else:
  yy,xx=np.mgrid[0:H,0:W];r=np.sqrt(((xx-W*.48)/(W*.85))**2+((yy-H*.33)/(H*.7))**2);t=np.clip(1-r,0,1)[...,None]
  ar=np.array([5,19,15])+t*np.array([20,37,27])
 return Image.fromarray(np.uint8(ar)).convert('RGBA')
photo=mkbg(True);dark=mkbg(False)
def base(scene,t):
 im=(photo if scene in [0,1] else dark).copy();d=ImageDraw.Draw(im)
 d.line((80,97,1000,97),fill='#b8a66a',width=2)
 text(d,80,122,'GRIND DISTRICT  /  CRYPTO HISTORIES',25,True,fill=mint)
 text(d,1000,122,f'EP. 01  ·  {scene+1:02d} / 08',24,True,fill=gold,anchor='rt')
 d.line((80,192,1000,192),fill='#577461',width=1)
 text(d,80,223,scene_labels[scene].upper(),26,True,fill=gold)
 # Each beat is balanced around a real source object. Dates and counts are never fabricated.
 return im
def frame(t):
 if t>=DURATION:return credit
 i=max(j for j in range(8) if t>=times[j]);s=t-times[i];dur=times[i+1]-times[i];e=ease(s/.55);floatY=7*math.sin(s*.65)
 im=base(i,t);d=ImageDraw.Draw(im)
 if i==0:
  paste(im,btc,540,702+floatY,610*(.94+.06*e),angle=3+2*math.sin(s*.3),fade=e)
  d=ImageDraw.Draw(im)
  text(d,80,1080,'BITCOIN',42,True,fill=mint)
  fit(d,80,1152,'Locked out.',99,920,serif=True)
  fit(d,80,1272,'For more than a decade.',49,930,serif=True,fill=cream)
  text(d,80,1380,'Tokyo archival context  ·  CC0 / 4 Apr 2014',26,fill=muted)
 elif i==1:
  # The exchange mark is original; do not falsely substitute a photograph for Karpelès.
  paste(im,mtgox,540,665+floatY,760*(.92+.08*e),fade=e);d=ImageDraw.Draw(im)
  text(d,80,1050,'MARK KARPELÈS',60,True,fill=cream)
  text(d,80,1142,'Former CEO of Mt. Gox',38,fill=mint)
  text(d,80,1250,'The world’s largest Bitcoin exchange',37,serif=True)
  text(d,80,1332,'before its 2014 collapse.',40,serif=True)
  text(d,80,1410,'Tokyo archival context; not footage of Karpelès.',24,fill=muted)
 elif i==2:
  for j,(x,y,a) in enumerate([(300,695,-12),(780,720,9),(540,570,0)]):
   paste(im,btc,x,y+floatY*(j+1)/2,350 if j!=2 else 490,angle=a,fade=ease((s-j*.12)/.55))
  d=ImageDraw.Draw(im);fit(d,540,985,'850,000 BTC',110,925,True,fill=gold,anchor='mm')
  text(d,540,1080,'Initial estimated missing amount',36,fill=cream,anchor='mm')
  d.line((140,1175,940,1175),fill='#6d9180',width=2)
  text(d,92,1220,'750,000',63,True,fill=mint);text(d,92,1305,'Customer BTC',34,fill=cream)
  text(d,988,1220,'100,000',63,True,fill=cream,anchor='rt');text(d,988,1305,'Company BTC',34,fill=cream,anchor='rt')
  text(d,92,1410,'Mt. Gox initial company statement · 28 Feb 2014',25,fill=muted)
 elif i==3:
  paste(im,wallet,320,668+floatY,455,angle=-6,fade=e);paste(im,btc,773,700-floatY,385,angle=7,fade=e)
  d=ImageDraw.Draw(im);text(d,92,1040,'+ 200,000 BTC',66,True,fill=mint);text(d,92,1132,'Found in an old wallet',39,fill=cream)
  d.line((90,1200,990,1200),fill='#6d9180',width=2)
  fit(d,92,1243,'650,000 BTC',85,900,True,fill=gold)
  text(d,92,1350,'Estimated missing after discovery',34,fill=muted)
 elif i==4:
  paste(im,court,540,735+floatY,815*(.91+.09*e),angle=-4+2*e,fade=e);d=ImageDraw.Draw(im)
  text(d,82,1140,'2014  Bankruptcy',46,True,fill=gold)
  text(d,82,1210,'2019  Court judgment',43,True,fill=cream)
  fit(d,82,1290,'Convicted of electronic-record falsification.',31,910,fill=mint)
  fit(d,82,1350,'Acquitted of corporate embezzlement.',31,910,fill=cream)
  text(d,82,1418,'Image: April 2014 court decision (not the 2019 judgment).',23,fill=muted)
 elif i==5:
  d.line((150,720,930,720),fill='#82c8a0',width=8)
  for x,year in [(160,'2014'),(925,'2024')]:
   d.ellipse((x-23,697,x+23,743),fill=gold if year=='2014' else mint);text(d,x,640,year,52,True,fill=cream,anchor='mm')
  paste(im,btc,435+70*e,713+floatY,235,fade=e);paste(im,bch,622+50*e,713,235,fade=e)
  d=ImageDraw.Draw(im);fit(d,540,1000,'19,500+',140,940,True,fill=mint,anchor='mm');text(d,540,1110,'Creditors received BTC and BCH',37,fill=cream,anchor='mm')
  text(d,80,1320,'Rehabilitation trustee · 27 March 2025',31,fill=muted)
 elif i==6:
  paste(im,notice,540,710+floatY,865*(.94+.06*e),angle=2-e*3,fade=e);d=ImageDraw.Draw(im)
  fit(d,540,1100,'31 OCT 2027',100,930,True,fill=gold,anchor='mm')
  text(d,540,1190,'Latest public repayment deadline',39,fill=cream,anchor='mm')
  text(d,80,1408,'Trustee announcement · 16 October 2026',27,fill=muted)
 else:
  paste(im,lock,540,650+floatY,600*(.9+.10*e),fade=e);paste(im,btc,780,560-floatY,250,angle=-9,fade=e)
  d=ImageDraw.Draw(im);text(d,80,1070,'CUSTODY MATTERS',56,True,fill=mint)
  text(d,80,1162,'A balance on your screen',45,serif=True)
  text(d,80,1225,'is not control of your keys.',47,serif=True)
  text(d,80,1405,'Original documentary · Sources in the description',25,fill=muted)
 # Original exact captions, apart from digits/spelling. Over the background, no card.
 cap=next(v for at,v in reversed(caption_cues) if t>=at)
 d=ImageDraw.Draw(im);lines=wrap(cap,font(51,True),895);y=1600-(len(lines)-1)*31
 for k,l in enumerate(lines):text(d,540,y+k*62,l,51,True,fill=cream,anchor='mm',stroke=4)
 d.line((80,1765,1000,1765),fill='#213c30',width=4);d.line((80,1765,80+920*(t/DURATION),1765),fill=gold,width=4)
 text(d,80,1807,'GRINDDISTRICT.APP  /  ORIGINAL DOCUMENTARY',23,True,fill=muted)
 return im.convert('RGB')
if os.environ.get('DOC_TEST'):
 for i,t in enumerate([1,8,16,24,33,39,49,54,61]):frame(t).resize((270,480)).save(OUT/f'frame-{i}.jpg')
else:
 command=['ffmpeg','-hide_banner','-loglevel','warning','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-i',INPUT,'-filter_complex',f'[1:a]apad=pad_dur={END},aresample=48000[a]','-map','0:v','-map','[a]','-c:v','libx264','-preset','fast','-crf','20','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-t',str(DURATION+END),'-movflags','+faststart',str(OUT/'Crypto-Histories-01-Mt-Gox-Director-Cut.mp4')]
 p=subprocess.Popen(command,stdin=subprocess.PIPE)
 try:
  for n in range(math.ceil((DURATION+END)*FPS)):
   p.stdin.write(frame(n/FPS).tobytes())
   if n%120==0:print('rendered',n/FPS,flush=True)
 finally:p.stdin.close()
 if p.wait()!=0:raise SystemExit('Video encode failed.')
