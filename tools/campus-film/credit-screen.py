"""Original Grind District shared lesson/biography end-slate. No music."""
from PIL import Image, ImageDraw, ImageFont, ImageOps
from pathlib import Path
import numpy as np
root=Path(__file__).resolve().parents[2];W,H=1080,1920
font_dir=Path('/usr/share/fonts/truetype/dejavu')
def font(size,bold=False):return ImageFont.truetype(str(font_dir/('DejaVuSans-Bold.ttf' if bold else 'DejaVuSans.ttf')),size)
def serif(size):return ImageFont.truetype(str(font_dir/'DejaVuSerif.ttf'),size)
sky=ImageOps.fit(Image.open(root/'public/screens/studio/hd/current-dusk-p.webp').convert('RGB'),(W,H))
arr=np.asarray(sky).astype(float)
yy=np.linspace(0,1,H)[:,None,None];shade=np.clip((yy-.05)*1.5,0,.96);dark=np.array([9,33,25]);arr=arr*(1-shade)+dark*shade
# readable background, with the real city visible above the credits.
im=Image.fromarray(np.uint8(np.clip(arr,0,255))).convert('RGBA');d=ImageDraw.Draw(im)
cream='#fff7e9';gold='#d5bb81';mint='#75e8a3'
def tx(x,y,t,f,fill=cream,anchor='lt'):d.text((x,y),t,font=f,fill=fill,anchor=anchor,stroke_width=0)
logo=Image.open(root/'public/brand/logo-new.png').convert('RGBA');logo.thumbnail((250,160));im.alpha_composite(logo,(80,108))
tx(82,340,'GRIND DISTRICT',font(35,True),mint)
d.line((82,398,998,398),fill=gold,width=2)
tx(82,463,'Keep learning.',serif(86),cream)
tx(82,552,'Keep exploring.',serif(72),cream)
tx(86,714,'FOLLOW GRIND DISTRICT',font(31,True),gold)
for i,(platform,handle) in enumerate([('X','@zulabs26'),('INSTAGRAM','@zulabs2026'),('FACEBOOK','Grind District'),('LINKEDIN','Grind District')]):
 y=798+i*116;tx(86,y,platform,font(30,True),mint);tx(418,y,handle,font(37,True),cream);d.line((86,y+82,995,y+82),fill='#79917b',width=1)
d.line((82,1297,998,1297),fill=gold,width=2)
tx(82,1356,'Play Grind District',serif(62),cream)
tx(82,1450,'grinddistrict.app',font(48,True),mint)
tx(82,1620,'Learn. Practise. Build your CV.',font(32),cream)
tx(82,1752,'A ZU LABS LTD production',font(24),gold)
# keep every line inside crop-safe content area, away from Shorts/Reels controls
im.convert('RGB').save(root/'public/campus/video-credits.webp',quality=94,method=6)
im.convert('RGB').save('/tmp/grind-district-credit.png')
