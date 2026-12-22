"""Offline mouth-energy tracks for the recorded guide. No speech content or microphone access;
the keyed tracks track the authored MP3s' audible timing and include pauses."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from array import array
import json, math,re,subprocess
root=Path('public/assets/voice/zahra')
keys=re.findall(r'"([a-f0-9]{8})"',Path('src/zahraVoice.ts').read_text())
def envelope(key):
    p=root/(key+'.mp3')
    if not p.exists():return None
    b=subprocess.check_output(['ffmpeg','-v','error','-i',str(p),'-ac','1','-ar','2400','-f','f32le','-'])
    a=array('f');a.frombytes(b)
    rms=[math.sqrt(sum(v*v for v in a[i:i+120])/max(1,len(a[i:i+120]))) for i in range(0,len(a),120)]
    if not rms:return None
    q=sorted(rms);p90=max(.01,q[int((len(q)-1)*.90)])
    return key,''.join(format(min(15,round(15*math.sqrt(max(0,r-.007)/p90))),'x') for r in rms)
p=Path('public/assets/voice/zahra-mouth.json')
# Preserve previously generated, valid tracks for unchanged authored immutable keys.
tracks=json.loads(p.read_text()) if p.exists() else {}
tracks={k:v for k,v in tracks.items() if k in keys and isinstance(v,str) and re.fullmatch(r'[0-9a-f]+',v)}
with ThreadPoolExecutor(max_workers=4) as ex:
    tracks.update(dict(r for r in ex.map(envelope,[k for k in keys if k not in tracks]) if r))
p.write_text(json.dumps(tracks,separators=(',',':')))
print(len(tracks),p.stat().st_size)
