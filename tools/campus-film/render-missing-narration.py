"""Generate missing authored Studio narration with the original Kokoro af_heart preset.
Usage: from repo root, python tools/campus-film/render-missing-narration.py QUEUE_JSON MODEL_DIR [LIMIT].
QUEUE_JSON is the output of scripts/audit-studio-narration.mts. Generates MP3s only;
run the separate prepare-narration step and review before updating the runtime manifest.
No provider calls, account data, microphone, or external recording.
Use the official kokoro-onnx model-files-v1.0 release:
  kokoro-v1.0.int8.onnx SHA256 6e742170d309016e5891a994e1ce1559c702a2ccd0075e67ef7157974f6406cb
  voices-v1.0.bin SHA256 bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d
Install kokoro-onnx==0.6.1 and soundfile in a local virtual environment.
After prepare-narration.py, regenerate the tiny mouth envelope using voice-envelope.py."""
import json,os,sys,tempfile,subprocess,time
from pathlib import Path
import soundfile as sf
import onnxruntime as ort
from kokoro_onnx import Kokoro
root=Path(sys.argv[2]);queue=json.load(open(sys.argv[1]))['queue'];limit=int(sys.argv[3]) if len(sys.argv)>3 else len(queue)
opts=ort.SessionOptions();opts.intra_op_num_threads=int(os.environ.get('GD_TTS_THREADS','4'));opts.inter_op_num_threads=1
opts.graph_optimization_level=ort.GraphOptimizationLevel.ORT_ENABLE_ALL
k=Kokoro.from_session(ort.InferenceSession(str(root/'kokoro-v1.0.int8.onnx'),sess_options=opts,providers=['CPUExecutionProvider']),str(root/'voices-v1.0.bin'))
total=0
for x in queue:
    if total>=limit:break
    dst=Path('public/assets/voice/zahra')/f"{x['key']}.mp3"
    if dst.exists() and dst.stat().st_size>1000:continue
    start=time.monotonic()
    samples,sr=k.create(x['text'],voice='af_heart',speed=.97,lang='en-us')
    with tempfile.NamedTemporaryFile(suffix='.wav') as wav:
        sf.write(wav.name,samples,sr)
        tmp=dst.with_suffix('.tmp.mp3')
        subprocess.run(['ffmpeg','-v','error','-y','-i',wav.name,'-af','highpass=f=70,loudnorm=I=-16:TP=-1.5:LRA=7','-ac','1','-ar','24000','-b:a','40k',str(tmp)],check=True)
        os.replace(tmp,dst)
    total+=1
    print(f"{x['id']} {x['kind']} {x['clip']} {x['key']} {dst.stat().st_size} elapsed={time.monotonic()-start:.1f}s",flush=True)
