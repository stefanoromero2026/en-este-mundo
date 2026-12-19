#!/usr/bin/env python3
"""cerrar.py <carpeta> <segundo> "LINEA 1" ["LINEA 2"]: comprueba que la voz se entienda y saca miniatura.jpg"""
import sys,json,re,subprocess,unicodedata,difflib,pathlib
import numpy as np
from PIL import Image,ImageDraw,ImageFont
P=pathlib.Path(sys.argv[1]);F=P/'final.mp4'
n=lambda s:re.findall(r'[a-z0-9]+',unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode())
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',str(F),'-ar','16000','-ac','1','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
from faster_whisper import WhisperModel
a=n(' '.join(s.text for s in WhisperModel('small',compute_type='int8').transcribe(x,language='es')[0]));b=n(' '.join(p['w'] for p in json.load(open(P/'palabras.json')) if not p.get('hus')))
q=difflib.SequenceMatcher(None,b,a,autojunk=False);print('VOZ ENTENDIDA CON MUSICA:',round(100*q.ratio()),'%')
for o in q.get_opcodes():
    if o[0]!='equal':print('  ',b[o[1]:o[2]],'->',a[o[3]:o[4]])
subprocess.run([sys.executable,str(pathlib.Path(__file__).with_name('hacer.py')),str(P),'mini',sys.argv[2]],check=True)
im=Image.open(P/'mini_base.jpg').convert('RGB');d=ImageDraw.Draw(im);y=1330
for t in sys.argv[3:]:
    s=190
    while True:
        f=ImageFont.truetype(next(p for p in ['/System/Library/Fonts/Supplemental/Arial Black.ttf','C:/Windows/Fonts/ariblk.ttf','C:/Windows/Fonts/arialbd.ttf','/Library/Fonts/Arial Black.ttf'] if pathlib.Path(p).exists()),s)
        if d.textlength(t,font=f)<960:break
        s-=6
    d.text((540,y),t,font=f,fill='#ffe81f',stroke_width=16,stroke_fill='#000',anchor='ma');y+=int(s*1.15)
im.save(P/'miniatura.jpg',quality=92)
