"""Verify checked-in portrait/HD editions without modifying or re-encoding media.
Requires ffprobe and ffmpeg and a checkout containing the actual media blobs.
Does not establish presenter visual quality or browser/device playback.
"""
import hashlib
import json
import re
import subprocess
from pathlib import Path

slugs = re.findall(r'^\s*"([\w-]+)":\s*\[', Path('src/studioHDFilmInventory.ts').read_text(), re.M)
assert len(slugs) == 32


def media(path):
    streams = json.loads(subprocess.check_output([
        'ffprobe', '-v', 'error', '-show_entries',
        'stream=codec_type,codec_name,width,height,duration,r_frame_rate', '-of', 'json', str(path)
    ]))['streams']
    video = next(stream for stream in streams if stream['codec_type'] == 'video')
    audio = next(stream for stream in streams if stream['codec_type'] == 'audio')
    assert audio['codec_name'] == 'aac', path
    # Copy the existing stream to ADTS, avoiding decoding/re-encoding.
    sha = hashlib.sha256(subprocess.check_output([
        'ffmpeg', '-v', 'error', '-i', str(path), '-map', '0:a:0', '-c:a', 'copy', '-f', 'adts', '-'
    ])).hexdigest()
    return video, sha


for slug in slugs:
    standard, hd = [Path(f'public/demo/campus-studio-{kind}-{slug}.mp4') for kind in ('portrait', 'hd')]
    pv, ps = media(standard)
    hv, hs = media(hd)
    assert (pv['width'], pv['height']) == (540, 960), slug
    assert (hv['width'], hv['height']) == (1080, 1920), slug
    assert hv['r_frame_rate'] == '24/1', slug
    assert abs(float(pv['duration']) - float(hv['duration'])) < .045, slug
    assert ps == hs, slug
    print(f'PASS {slug}: {pv["duration"]} s, exact AAC stream')
print(f'PASS {len(slugs)}/{len(slugs)} native portrait/HD pairs, unchanged AAC between editions')
