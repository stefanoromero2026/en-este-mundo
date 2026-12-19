#!/usr/bin/env python3
"""voz.py <carpeta> [--gratis [VOZ]]
Saca voz.wav + palabras.json (el segundo exacto de cada palabra) desde guion.txt.
- Tu propia voz: pon tu grabacion en la carpeta con el nombre voz_raw (mp3, m4a, wav...).
- Voz de IA gratis: --gratis  (Edge TTS, voz es-MX-JorgeNeural por defecto; otra: --gratis es-MX-DaliaNeural)
- ElevenLabs con TU cuenta: genera el mp3 alla y guardalo como voz_raw.mp3.
En guion.txt, {HUS} marca donde suena el HUS HUS HUS; [etiquetas] entre corchetes no se leen."""
import sys,re,json,subprocess,unicodedata,difflib,pathlib,asyncio
import numpy as np
P=pathlib.Path(sys.argv[1]);SR=48000;VEL=1.124  # voz de ardilla: se acelera como cinta (sube ~2 semitonos), sin filtros que la rasquen
G=(P/'guion.txt').read_text().strip()
limpio=lambda s:re.sub(r'\s+',' ',re.sub(r'\[[^\]]*\]','',s)).strip()
n=lambda s:unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode()
# palabras del guion y donde va cada {HUS}
S=[];HUS=[]
for parte_i,parte in enumerate(G.split('{HUS}')):
    if parte_i: HUS.append(len(S))
    for tok in limpio(parte).split():
        if re.search(r'\w',tok): S.append(tok)
raw=next((f for f in P.glob('voz_raw.*')),None)
if '--gratis' in sys.argv:
    i=sys.argv.index('--gratis');voz=sys.argv[i+1] if len(sys.argv)>i+1 else 'es-MX-JorgeNeural'
    import edge_tts
    raw=P/'voz_raw.mp3'
    asyncio.run(edge_tts.Communicate(limpio(G.replace('{HUS}',' ')),voz,rate='+0%').save(str(raw)))
if not raw: sys.exit('Falta la voz: pon tu grabacion como voz_raw.mp3 (o .m4a/.wav) en '+str(P)+' o usa --gratis')
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',str(raw),'-ar','16000','-ac','1','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
from faster_whisper import WhisperModel
seg,_=WhisperModel('small',compute_type='int8').transcribe(x,language='es',word_timestamps=True,initial_prompt=limpio(G.replace('{HUS}',' '))[:800])
WH=[]
for s in seg:
    for w in s.words:
        for p in re.findall(r'[a-z0-9]+',n(w.word)): WH.append((p,w.start,w.end))
# cada palabra del guion puede tener varias partes (ej. "ya-no"): se alinea por partes
partes=[(j,p) for j,tok in enumerate(S) for p in re.findall(r'[a-z0-9]+',n(tok))]
T=[[None,None] for _ in S]
sm=difflib.SequenceMatcher(None,[p for _,p in partes],[w[0] for w in WH],autojunk=False)
for a,b,k in sm.get_matching_blocks():
    for q in range(k):
        j=partes[a+q][0];t0,t1=WH[b+q][1],WH[b+q][2]
        T[j][0]=t0 if T[j][0] is None else min(T[j][0],t0);T[j][1]=t1 if T[j][1] is None else max(T[j][1],t1)
ok=[j for j in range(len(S)) if T[j][0] is not None];dur=len(x)/16000
print('palabras entendidas',len(ok),'de',len(S))
for j in range(len(S)):  # las que no se oyeron se reparten entre sus vecinas
    if T[j][0] is None:
        a=max([q for q in ok if q<j],default=None);b=min([q for q in ok if q>j],default=None)
        t0=T[a][1] if a is not None else 0;t1=T[b][0] if b is not None else dur
        na=j-(a if a is not None else -1);nt=(b if b is not None else len(S))-(a if a is not None else -1)
        T[j]=[t0+(t1-t0)*(na-1)/nt,t0+(t1-t0)*na/nt]
W=[dict(w=S[j],t0=round(T[j][0]/VEL,3),t1=round(T[j][1]/VEL,3)) for j in range(len(S))]
# voz limpia y pareja
y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',str(raw),'-af',f'aresample={SR},asetrate={SR*VEL:.1f},aresample={SR},highpass=f=90,equalizer=f=250:t=q:w=1:g=-2,equalizer=f=3000:t=q:w=1.2:g=1.5,aexciter=level_in=1:level_out=1:amount=1.2:drive=4:blend=0:freq=6500:ceil=16000,treble=g=3:f=9000,deesser=i=.35,acompressor=threshold=-20dB:ratio=2:attack=12:release=160:makeup=2','-ar',str(SR),'-ac','1','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).copy()
# en cada {HUS} se abre un silencio de 0.8 s (ahi suena el HUS HUS HUS y salen los letreros)
HD=.80
for k in reversed(HUS):
    ta=W[k-1]['t1'] if k else 0;tb=W[k]['t0'] if k<len(W) else len(y)/SR;t=(ta+tb)/2;i=int(t*SR)
    y=np.concatenate([y[:i],np.zeros(int(HD*SR),np.float32),y[i:]])
    for w in W[k:]: w['t0']=round(w['t0']+HD,3);w['t1']=round(w['t1']+HD,3)
    W.insert(k,dict(w='HUS',hus=1,t0=round(t+.05,3),t1=round(t+HD-.03,3)))
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-',str(P/'voz.wav')],input=y.tobytes(),check=True)
json.dump(W,open(P/'palabras.json','w'),ensure_ascii=False)
print('LISTO voz.wav + palabras.json | dura',round(len(y)/SR,1),'s')
print(' '.join(f"{w['w']}@{w['t0']:.1f}" for w in W))
