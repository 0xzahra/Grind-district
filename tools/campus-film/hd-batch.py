"""Resume native HD renders for the existing verified portrait inventory.
The job never replaces any live media or uploads anything."""
from pathlib import Path
import json,subprocess as sp,sys
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True);port=sys.argv[2]
clips=sorted(Path('public/demo').glob('campus-studio-portrait-*.mp4'))
if len(sys.argv)>3:
 selected=set(sys.argv[3:]);clips=[p for p in clips if p.stem.removeprefix('campus-studio-portrait-') in selected]
 assert len(clips)==len(selected),'Unknown portrait source'
# Start with short, frequently viewed clips; proceed to the heavier chapters after checkpoint.
def duration(p): return float(sp.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',str(p)]))
def location(slug):
 if slug.startswith(('scams','red-flags','wallet-safety')):return 'safety'
 if slug.startswith(('p2p','money')):return 'trading'
 if slug.startswith(('earn-ways','web2-skill')):return 'workshop'
 return 'arcade'
for p in sorted(clips,key=duration):
 slug=p.stem.removeprefix('campus-studio-portrait-')
 d=out/slug;d.mkdir(exist_ok=True)
 target=d/f'campus-studio-hd-{slug}.mp4';ok=d/'verified.json'
 if ok.exists() and target.exists():print('SKIP verified',slug,flush=True);continue
 print('RENDER',slug,location(slug),flush=True)
 with (d/'render.log').open('w') as log:
  proc=sp.run([sys.executable,'tools/campus-film/hd-pilot.py',slug,str(d),port,location(slug)],stdout=log,stderr=sp.STDOUT)
 if proc.returncode!=0:print('FAILED',slug,flush=True);continue
 import hashlib
 ok.write_text(json.dumps({'slug':slug,'file':target.name,'bytes':target.stat().st_size,'sha256':hashlib.sha256(target.read_bytes()).hexdigest(),'resolution':'1080x1920','source':p.name},indent=2))
 print('VERIFIED',slug,flush=True)
