import wave,json,os
from pathlib import Path
from piper_tts import PiperVoice
from piper_tts.config import SynthesisConfig
ROOT=Path(os.environ.get('DOC_OUT','/tmp/gd-doc-film'))
episodes=json.loads((ROOT/'episodes.json').read_text())
model=os.environ.get('PIPER_MODEL','/tmp/gd-tts/voice.onnx')
voice=PiperVoice.load(model,config_path=model+'.json')
syn=SynthesisConfig(length_scale=.98,noise_scale=.56,noise_w_scale=.65)
for ep in episodes:
 target=ROOT/(ep['slug']+'.wav');all_samples=bytearray();rate=voice.config.sample_rate;timeline=[];caps=[]
 for i,s in enumerate(ep['scenes']):
  start=len(all_samples)/(2*rate)
  for line in s['lines']:
   at=len(all_samples)/(2*rate)
   for chunk in voice.synthesize(line,syn_config=syn):
    assert chunk.sample_rate==rate and chunk.sample_width==2 and chunk.sample_channels==1
    all_samples.extend(chunk.audio_int16_bytes)
   end=len(all_samples)/(2*rate)
   assert end-at>.3
   caps.append({'start':at,'end':end,'text':line})
   all_samples.extend(b'\0\0'*int(rate*.12))
  all_samples.extend(b'\0\0'*int(rate*.20))
  timeline.append({'start':start,'end':len(all_samples)/(2*rate)})
 with wave.open(str(target),'wb') as out:
  out.setnchannels(1);out.setsampwidth(2);out.setframerate(rate);out.writeframes(all_samples)
 ep['timing']=timeline;ep['captions']=caps;ep['duration']=len(all_samples)/(2*rate)
 print(ep['id'],ep['duration'],flush=True)
(ROOT/'episodes-timed.json').write_text(json.dumps(episodes,indent=2))
