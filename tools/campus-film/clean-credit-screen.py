"""Generate uncluttered shared follow/play slate from the exact owned logo and CC0 platform marks."""
from pathlib import Path
import io
from PIL import Image, ImageDraw, ImageFont
import numpy as np
import cairosvg
root=Path(__file__).resolve().parents[2]; W,H=1080,1920
F='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; S='/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf'
cream='#fff7e8';green='#80e6a9';dark='#08251b'
y,x=np.mgrid[0:H,0:W];light=np.maximum(0,1-np.sqrt(((x-560)/950)**2+((y-730)/1150)**2))[...,None]
im=Image.fromarray(np.uint8(np.array([5,18,15])+light*np.array([28,56,39]))).convert('RGBA')
def label(t,xy,size,fill=cream,serif=False):ImageDraw.Draw(im).text(xy,t,font=ImageFont.truetype(S if serif else F,size),fill=fill,anchor='mm')
logo=Image.open(root/'public/brand/logo-new.webp').convert('RGBA');logo.thumbnail((350,240),Image.Resampling.LANCZOS);im.alpha_composite(logo,((W-logo.width)//2,265))
label('Follow & engage',(540,700),66,cream,True);label('Grind District',(540,795),66,cream,True)
for i,(name,handle) in enumerate([('x','@zulabs26'),('instagram','@zulabs2026'),('facebook','Grind District'),('linkedin','Grind District')]):
 xx=180+i*240;svg=(Path(__file__).parent/'social-marks'/f'{name}.svg').read_text().replace('<path ','<path fill="#fdf5e2" ')
 icon=Image.open(io.BytesIO(cairosvg.svg2png(bytestring=svg.encode(),output_width=78,output_height=78))).convert('RGBA');im.alpha_composite(icon,(xx-39,1000));label(handle,(xx,1120),20,green)
label('Play Grind District',(540,1370),53,cream);label('grinddistrict.app',(540,1450),41,green)
im.convert('RGB').save(root/'public/campus/video-credits-clean.webp',quality=94,method=6)
