#!/usr/bin/env python3
"""mezcla.py <carpeta> <dur>: voz + musica (2x y mas chillona) + efectos -> final.mp4"""
import sys,json,subprocess,pathlib,os
import numpy as np
P=pathlib.Path(sys.argv[1]);D=float(sys.argv[2]);Q=P/'v';SR=48000;N=int(D*SR)+SR//10;F=json.load(open(P/'ficha.json'))
MUS=os.path.expanduser(F.get('musica',str(pathlib.Path(__file__).with_name('musica')/'fondo-editada.mp3')));VELM=F.get('musica_vel',1.0);DB=F.get('musica_db',-7.5) # musica opcional: ruta a una cancion libre de derechos
def lee(f,af='anull',o=[]): 
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error',*o,'-i',str(f),'-af',af,'-ar',str(SR),'-ac','2','-t',str(D+.1),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float);y=np.zeros((N,2));k=min(N,len(x));y[:k]=x[:k];return y
voz=lee(P/'voz.wav','loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000')
# asetrate x2 = doble de rapido y una octava mas aguda; luego brillo extra
mus=np.zeros((N,2)) if not (MUS and os.path.exists(MUS)) else lee(MUS,f'aresample=48000,asetrate={int(48000*VELM)},aresample=48000,highpass=f=180,equalizer=f=3200:t=q:w=1:g=3,treble=g=4:f=6000,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000',['-stream_loop','3'])
t=lambda d:np.arange(int(d*SR))/SR;rg=np.random.default_rng(4)
def ruido(d,a,b):
    x=rg.standard_normal(int(d*SR));X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);X[(f<a)|(f>b)]=0;y=np.fft.irfft(X,len(x));return y/np.abs(y).max()
def fuuu():
    q=t(.55);e=np.sin(np.pi*(q/.55)**.7)**2;return (ruido(.55,300,1600)*(1-q/.55)+ruido(.55,1400,6000)*(q/.55))*e*.34
def bum(): q=t(1.3);return (np.sin(2*np.pi*(38*q+30*(1-np.exp(-q*9))/9*2))*np.exp(-q*3.2)*.75+ruido(1.3,30,170)*np.exp(-q*2.6)*.35)
def golpe(): q=t(.7);return np.sin(2*np.pi*(60*q+90*(1-np.exp(-q*22))/22*2))*np.exp(-q*7)*.8+ruido(.7,200,3500)*np.exp(-q*28)*.35
def pop(): q=t(.12);return np.sin(2*np.pi*(420*q+3200*q*q))*np.exp(-q*30)*.5
def tic(): q=t(.16);return (np.sin(2*np.pi*1900*q)+.5*np.sin(2*np.pi*2850*q))*np.exp(-q*45)*.42
def tics(): y=np.zeros(int(2.4*SR));[y.__setitem__(slice(int(i*.29*SR),int(i*.29*SR)+len(tic())),tic()*.8) for i in range(8)];return y
fx=np.zeros((N,2))
for s,n,v in json.load(open(Q/'sfx.json')):
    y=globals()[n]()*v*.55;i=int(s*SR);k=min(len(y),N-i)
    if k>0: fx[i:i+k]+=y[:k,None]
# HUS HUS HUS del usuario: donde el guion dice {HUS}. Nivel medido en los virales: ~4 dB por encima de la voz
HU=[w['t0'] for w in json.load(open(P/'palabras.json')) if w.get('hus')];act=lambda q:(lambda e:20*np.log10(np.sqrt((e[e>e.max()*.12]**2).mean())+1e-9))(np.array([np.sqrt((q[i:i+480]**2).mean()) for i in range(0,len(q)-480,480)]))
hus=np.zeros((N,2));mh=np.zeros(N)
if HU:
    z=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',str(pathlib.Path(__file__).with_name('sonidos')/'hus.wav'),'-ar',str(SR),'-ac','2','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float)
    ref=act(voz) if np.abs(voz).max()>.01 else -15.;G=10**((ref+F.get('hus_db',4.)-act(z))/20);z=np.tanh(z*G*1.0)
    for s in HU: i=int(s*SR);k=min(len(z),N-i);hus[i:i+k]+=z[:k];mh[max(0,i-2400):i+k]=1
    mh=np.convolve(mh,np.ones(2400)/2400,'same')
    print('HUS',HU,'nivel',round(act(z),1),'voz',round(ref,1))
# la musica baja un poco solo mientras hay voz
h=480;e=np.array([np.sqrt((voz[i:i+h]**2).mean()) for i in range(0,N,h)]);g=np.zeros(len(e));c=0
for i,a in enumerate(e): z=1. if a>.02 else 0.;c+=(z-c)*(.25 if z>c else .035);g[i]=c
du=10**(-3.0*np.interp(np.arange(N)/h,np.arange(len(g)),g)/20);k=np.clip((D-np.arange(N)/SR)/.35,0,1)
y=voz+mus*10**(DB/20)*du[:,None]*k[:,None]*(10**(-5*mh/20))[:,None]+fx+hus
p=P/'v/mezcla.wav';subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','volume=2.5dB,alimiter=limit=0.84:attack=4:release=60:level=false',str(p)],input=y.astype(np.float32).tobytes(),check=True)
subprocess.run(['ffmpeg','-v','error','-y','-i',str(Q/'video.mp4'),'-i',str(p),'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','256k','-t',str(D),'-movflags','+faststart',str(P/'final.mp4')],check=True)
rms=lambda q:20*np.log10(np.sqrt((q**2).mean())+1e-9);print('LISTO',P/'final.mp4','| voz',round(rms(voz),1),'musica',round(rms(mus*10**(DB/20)*du[:,None]),1),'dB')
