from pathlib import Path
import subprocess as sp, hashlib, json, sys, re
slug, folder = sys.argv[1:3]; root=Path(folder)
rows=[]
for kind in ('portrait','hd'):
 name=f'campus-studio-{kind}-{slug}.mp4'; old=Path('public/demo')/name; new=root/name
 def probe(path): return json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',str(path)]))['streams']
 def audio(path): return sp.check_output(['ffmpeg','-v','error','-i',str(path),'-map','0:a:0','-c:a','copy','-f','adts','-'])
 a,b=probe(old),probe(new); av=next(s for s in a if s['codec_type']=='video'); bv=next(s for s in b if s['codec_type']=='video'); w,h=av['width'],av['height']; assert (bv['width'],bv['height'])==(w,h); assert bv['r_frame_rate']=='24/1'; assert abs(float(av['duration'])-float(bv['duration']))<.045; assert audio(old)==audio(new)
 # Decode through to end and compare lower teaching board SSIM on all frames.
 sp.run(['ffmpeg','-v','error','-i',str(new),'-f','null','-'],check=True)
 cmd=['ffmpeg','-hide_banner','-i',str(old),'-i',str(new),'-filter_complex_threads','1','-filter_complex',f'[0:v]crop={w}:{h-w}:0:{w},setpts=PTS-STARTPTS[a];[1:v]crop={w}:{h-w}:0:{w},setpts=PTS-STARTPTS[b];[a][b]ssim','-an','-f','null','-']; result=sp.run(cmd,capture_output=True,text=True,check=True); match=re.search(r'All:([0-9.]+)',result.stderr); assert match, result.stderr[-2000:]; score=float(match[1]); assert score>.98,score
 rows.append({'kind':kind,'width':w,'height':h,'duration':bv['duration'],'audio_sha256':hashlib.sha256(audio(new)).hexdigest(),'board_ssim':score,'bytes':new.stat().st_size,'sha256':hashlib.sha256(new.read_bytes()).hexdigest()}); print('PASS',rows[-1],flush=True)
(root/'qa-verified.json').write_text(json.dumps(rows,indent=2))
