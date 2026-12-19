#!/usr/bin/env python3
"""hacer.py <carpeta> compila|ver [tiempos|tomas] [cols]|render|mezcla|todo
 ver tomas  -> hoja.jpg con el medio de CADA toma · ver 0,0.5,1 -> tiempos sueltos"""
import sys,os,json,subprocess,pathlib,shutil,time,math
import concurrent.futures as cf
M=pathlib.Path(__file__).resolve().parent;J=M/'js';RZ=M.parent
P=pathlib.Path(sys.argv[1]).resolve();Q=P/'v';Q.mkdir(exist_ok=True);modo=sys.argv[2]
F=json.load(open(P/'ficha.json')) if (P/'ficha.json').exists() else {}
W=json.load(open(P/'palabras.json'));DUR=round(W[-1]['t1']+F.get('cola',.5),2);FPS=30
def compila():
    e=(J/'e_motor.js').read_text()
    js='\n'.join([(J/'a_core.js').read_text(),(J/'roblox.js').read_text(),(J/'f_assets.js').read_text(),e,(J/'extra.js').read_text(),(J/'calle.js').read_text(),(J/'mundos.js').read_text(),(P/'tomas.js').read_text(),(J/'mundo.js').read_text()])
    if 'const uTm' not in js: js=js.replace("let seed = 11;","const uTm = { value: 0 }; let seed = 11;",1)
    (Q/'m.js').write_text(js)
    r=subprocess.run(['node','-e',"require('esbuild').buildSync({entryPoints:[process.argv[1]],bundle:true,format:'iife',minify:true,outfile:process.argv[2],nodePaths:[process.argv[3]]})",str(Q/'m.js'),str(Q/'m.b.js'),str(RZ/'node_modules')],cwd=RZ,env={**os.environ,'NODE_PATH':str(RZ/'node_modules')},capture_output=True,text=True)
    if r.returncode: sys.exit(r.stderr[:2500])
    import hashlib;MD=F.get('mundo') or int(hashlib.md5(P.name.encode()).hexdigest()[:6],16)%997+1
    E=dict(mundo=MD,dur=DUR,subs=W,claves=F.get('claves',[]),elenco=F.get('elenco',{}),sinsub=modo=='mini')
    (Q/'i.html').write_text('<!doctype html><meta charset=utf8><body style="margin:0;background:#000"><canvas id=gl width=1080 height=1920 style="display:none"></canvas><canvas id=o width=1080 height=1920></canvas><script>window.EDIT='+json.dumps(E,ensure_ascii=False)+'</script><script src="m.b.js"></script><script>'+(M/'pagina.js').read_text()+'</script>')
def nodo(*a):
    return subprocess.run(['node',str(M/'foto.cjs'),str(Q/'i.html'),*map(str,a)],capture_output=True,text=True)
if modo in('compila','ver','render','todo','mini'): compila()
if modo=='mini': # cuadro limpio, sin subtitulo, para la miniatura
    r=nodo('ver',sys.argv[3],Q);shutil.copy(Q/'s0.jpg',P/'mini_base.jpg')
if modo=='ver':
    from PIL import Image,ImageDraw
    q=sys.argv[3] if len(sys.argv)>3 else 'tomas';c=int(sys.argv[4]) if len(sys.argv)>4 else 9
    r=nodo('ver',q,Q);print(r.stdout[-3000:],r.stderr[-1500:]);L=json.load(open(Q/'ver.json'))
    w=int(sys.argv[5]) if len(sys.argv)>5 else 210;h=w*16//9;o=Image.new('RGB',(c*w,-(-len(L)//c)*h));d=ImageDraw.Draw(o)
    for i,(f,t) in enumerate(L): o.paste(Image.open(f).resize((w,h)),(i%c*w,i//c*h));d.text((i%c*w+4,i//c*h+4),t,fill='red')
    o.save(P/'hoja.jpg',quality=88)
if modo in('render','todo'):
    t0=time.time();n=round(DUR*FPS);k=F.get('procesos',4);tr=Q/'tr';shutil.rmtree(tr,ignore_errors=True);tr.mkdir();C=math.ceil(n/k)
    with cf.ThreadPoolExecutor(k) as x: R=list(x.map(lambda i:nodo('render',i*C,min(n,(i+1)*C),tr/f'{i}.mp4'),range(k)))
    for r in R:
        if r.returncode or r.stderr.strip(): print(r.stdout[-500:],r.stderr[-800:])
    (tr/'l.txt').write_text(''.join(f"file '{tr.as_posix()}/{i}.mp4'\n" for i in range(k)))
    subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',str(tr/'l.txt'),'-c','copy',str(Q/'video.mp4')],check=True);print('render',round(time.time()-t0),'s')
if modo in('mezcla','render','todo'): subprocess.run([sys.executable,str(M/'mezcla.py'),str(P),str(DUR)],check=True)
