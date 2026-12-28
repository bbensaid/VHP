#!/usr/bin/env python3
"""Narrated preview of a slide deck: one still per slide, Piper reading its notes.

  python3 frontend/scripts/video/lecture.py <deck.pdf> <notes.json> <workdir> <out.mp4>

notes.json comes from the deck generator ([{title, notes, video}]); only slides
with video=true are used. The first frame says the voice is computer-generated.
"""
import json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

pdf, notes, work, out = [os.path.abspath(a) for a in sys.argv[1:5]]
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../.."))
PIPER, VOICE = REPO + "/.piper-venv/bin/piper", REPO + "/.piper-voices/en_US-lessac-medium.onnx"
os.makedirs(work, exist_ok=True)
sh = lambda *a, **k: subprocess.run(a, check=True, capture_output=True, **k)
sh("gs", "-q", "-dNOPAUSE", "-dBATCH", "-sDEVICE=png16m", "-r144", "-dTextAlphaBits=4", "-dGraphicsAlphaBits=4", f"-sOutputFile={work}/s%02d.png", pdf)
clips, first = [], True
for i, s in enumerate(json.load(open(notes)), 1):
    if not s["video"]:
        continue
    png, wav, mp4 = (f"{work}/s{i:02d}.{e}" for e in ("png", "wav", "mp4"))
    im = Image.open(png).convert("RGB").resize((1920, 1080), Image.LANCZOS)
    if first:
        font = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 30)
        ImageDraw.Draw(im).text((130, 960), "Preview of the first class. Read by a computer voice.", fill="#C9D6E5", font=font)
        first = False
    im.save(png)
    sh(PIPER, "--model", VOICE, "--length_scale", "1.08", "--sentence_silence", "0.4", "--output_file", wav, input=s["notes"].encode())
    sh("ffmpeg", "-y", "-loglevel", "error", "-loop", "1", "-framerate", "10", "-i", png, "-i", wav, "-af", "adelay=700:all=1,apad=pad_dur=1.0", "-shortest", "-c:v", "libx264", "-preset", "veryfast", "-tune", "stillimage", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "96k", "-ar", "44100", mp4)
    clips.append(mp4)
open(f"{work}/list.txt", "w").write("".join(f"file '{c}'\n" for c in clips))
sh("ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", f"{work}/list.txt", "-c", "copy", "-movflags", "+faststart", out)
print(out, sh("ffprobe", "-v", "error", "-show_entries", "format=duration,size", "-of", "csv=p=0", out).stdout.decode().strip())
