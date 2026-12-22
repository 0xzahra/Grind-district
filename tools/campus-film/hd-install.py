"""Install only locally verified HD candidate files; regenerate exact integrity inventory.
Source media remain intact. Run from repo root; deployment is separate."""
from pathlib import Path
import hashlib,json,subprocess as sp,shutil,sys
D=Path('public/demo');P=Path('public/campus/films');P.mkdir(parents=True,exist_ok=True)
inventory={}
def audio(p):return sp.check_output(['ffmpeg','-v','error','-i',str(p),'-map','0:a:0','-c:a','copy','-f','adts','-'])
for check in sorted(Path(sys.argv[1]).glob('*/verified.json')):
 info=json.loads(check.read_text());slug=info['slug'];p=check.parent/info['file'];ref=D/info['source']
 if not p.exists() or not ref.exists():continue
 data=p.read_bytes();sha=hashlib.sha256(data).hexdigest()
 if sha!=info['sha256'] or len(data)!=info['bytes']:raise RuntimeError('Hash mismatch '+slug)
 def probe(file):
  return json.loads(sp.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=width,height,duration:format=duration','-of','json',str(file)]))
 result,reference=probe(p),probe(ref)
 meta=result['streams'][0]
 if (meta['width'],meta['height'])!=(1080,1920):raise RuntimeError('Not native HD '+slug)
 dur=float(meta['duration']);orig=float(reference['streams'][0]['duration'])
 assert abs(dur-orig)<.05,(slug,dur,orig)
 assert abs(float(result['format']['duration'])-float(reference['format']['duration']))<.05,slug
 assert audio(p)==audio(ref),slug
 dest=D/f'campus-studio-hd-{slug}.mp4';poster=P/f'hd-{slug}.webp'
 if not dest.exists() or hashlib.sha256(dest.read_bytes()).hexdigest()!=sha:shutil.copyfile(p,dest)
 if not poster.exists():sp.run(['ffmpeg','-v','error','-y','-ss',str(min(1.2,dur/3)),'-i',str(p),'-frames:v','1','-vf','scale=720:1280:flags=lanczos','-quality','85',str(poster)],check=True)
 inventory[slug]=[len(data),sha]
 print('VERIFIED',slug,len(data),flush=True)
Path('src/studioHDFilmInventory.ts').write_text('// Generated from native 1080x1920 films verified for duration and unmodified AAC.\nexport const studioHDFilmInventory: Readonly<Record<string, readonly [number,string]>> = '+json.dumps(inventory,indent=1)+'\n')
print('Installed',len(inventory),'native HD clips; originals untouched.')
