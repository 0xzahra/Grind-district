import sys
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy.interpolate import RBFInterpolator
from scipy.ndimage import map_coordinates,gaussian_filter
atlas=np.array(Image.open(sys.argv[1]).convert('RGBA')).astype(float)
photo=np.array(Image.open(sys.argv[2]).convert('RGB')).astype(float)
# Atlas landmarks to approved portrait landmarks, in source pixels.
dst=np.array([(732,145),(803,145),(766,182),(766,208),(765,256),(765,77),(699,118),(816,120),(689,180),(826,182),(709,225),(815,225)],float)
src=np.array([(608,253),(742,263),(672,331),(663,390),(665,480),(666,145),(586,207),(757,211),(562,329),(779,333),(600,413),(737,415)],float)
warp=RBFInterpolator(dst,src,kernel='thin_plate_spline',smoothing=1.0)
yy,xx=np.mgrid[0:640,0:1024]
coords=warp(np.stack([xx.ravel(),yy.ravel()],axis=1)).reshape(640,1024,2)
sx,sy=coords[:,:,0],coords[:,:,1]
mapped=np.stack([map_coordinates(photo[:,:,c],[(sy*998/1199),(sx-165)*820/985],order=1,mode='nearest') for c in range(3)],axis=2)
# Restrict to skin in both images. Preserve the eye sockets, brows, lips,
# hairline, scarf and all existing texture outside the face.
poly=Image.new('L',(1024,640));d=ImageDraw.Draw(poly)
d.polygon([(700,77),(744,56),(788,58),(823,78),(836,107),(831,147),(829,173),(847,218),(825,251),(800,271),(707,273),(670,256),(648,234),(658,190),(676,139),(683,104)],fill=255)
mask=np.array(poly.filter(ImageFilter.GaussianBlur(6))).astype(float)/255
r,g,b=atlas[:,:,0],atlas[:,:,1],atlas[:,:,2]
skin=np.clip((r-g-12)/20,0,1)*np.clip((g-b-4)/12,0,1)
pr,pg,pb=mapped[:,:,0],mapped[:,:,1],mapped[:,:,2]
pskin=np.clip((pr-pg-8)/20,0,1)*np.clip((pg-pb-3)/12,0,1)
def gauss(x,y,cx,cy,wx,wy):return np.exp(-((x-cx)/wx)**2/2-((y-cy)/wy)**2/2)
protect=np.maximum.reduce([gauss(xx,yy,732,143,19,13),gauss(xx,yy,803,143,19,13),gauss(xx,yy,766,209,24,11)])
photo_features=np.maximum.reduce([gauss(sx,sy,608,250,47,32),gauss(sx,sy,742,263,46,32),gauss(sx,sy,600,205,51,20),gauss(sx,sy,744,211,48,20),gauss(sx,sy,665,394,65,36)])
alpha=mask*skin*pskin*(1-np.clip(protect*1.6,0,1))*(1-np.clip(photo_features*1.7,0,1))*.72
# Keep the original lighting and tonal depth; transfer fine photographic
# skin detail plus a modest amount of the portrait's mid-frequency colour.
for c in range(3):
 base=atlas[:,:,c];p=mapped[:,:,c]
 low=gaussian_filter(p,7);detail=p-low
 tone=np.clip(base+detail*.85+(low-base)*.20,0,255)
 atlas[:,:,c]=base*(1-alpha)+tone*alpha
out=Image.fromarray(np.round(np.clip(atlas,0,255)).astype('uint8'),'RGBA')
# The separate iris island in the official atlas is green. Give it a
# natural dark-brown tone without changing the surrounding clothing.
a=np.array(out).astype(float)
y,x=np.mgrid[0:a.shape[0],0:a.shape[1]]
r,g,b=a[:,:,0],a[:,:,1],a[:,:,2]
m=(x>=622)&(x<=682)&(y>=454)&(y<=506)&(g>r*1.08)&(g>b*1.05)
l=.21*r+.72*g+.07*b
for channel,factor in enumerate([1.28,.83,.55]):a[:,:,channel][m]=np.clip(l[m]*factor,0,255)
Image.fromarray(a.astype('uint8'),'RGBA').save(sys.argv[3])
