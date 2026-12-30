"""Máscara suave de cada prenda: contorno a mano -> ajuste al borde real por color -> alfa y fondo limpio."""
import sys,json,subprocess,numpy as np
from scipy import ndimage as nd
R=json.load(open('recortes.json'))
SHARP="E:/Proyectos/Portfolio/node_modules/sharp"
def raw(k):
    W,H=R[k][4:]; return np.fromfile(f'trabajo/{k}.raw',np.uint8).reshape(H,W,3).astype(np.float32)/255
def guarda(a,f,q=90):
    a=np.clip(a*255+.5,0,255).astype(np.uint8); H,W=a.shape[:2]; c=1 if a.ndim==2 else a.shape[2]
    subprocess.run(['node','-e',f"const s=require('{SHARP}'),b=[];process.stdin.on('data',d=>b.push(d)).on('end',()=>s(Buffer.concat(b),{{raw:{{width:{W},height:{H},channels:{c}}}}}).toFormat('{f.split('.')[-1].replace('jpg','jpeg')}',{{quality:{q}}}).toFile('{f}'))"],input=a.tobytes(),check=True)
def pol(ps,W,H):
    """relleno par-impar con suavizado x3"""
    s=2; m=np.zeros((H*s,W*s),bool); X=np.arange(W*s)+.5
    p=np.array(ps,float)*s
    for y in range(max(0,int(p[:,1].min())),min(H*s,int(p[:,1].max())+1)):
        yy=y+.5; a=p; b=np.roll(p,-1,0); c=(a[:,1]<=yy)!=(b[:,1]<=yy)
        xs=np.sort(a[c,0]+(yy-a[c,1])*(b[c,0]-a[c,0])/(b[c,1]-a[c,1]))
        for x0,x1 in zip(xs[::2],xs[1::2]): m[y,max(0,int(np.ceil(x0-.5))):max(0,int(np.ceil(x1-.5)))]=1
    return m.reshape(H,s,W,s).mean((1,3)).astype(np.float32)
G=lambda a,s:nd.gaussian_filter(a,(s,s,0) if a.ndim==3 else s,truncate=3)
def local(I,m,s):
    m=m.astype(np.float32); n=G(I*m[...,None],s); d=G(m,s)
    n2=G(I*m[...,None],s*4); d2=G(m,s*4)
    return (n+n2*.002)/(d+d2*.002+1e-7)[...,None]
Z=json.load(open('contornos.json'))
def mascara(k):
    I=raw(k); H,W=I.shape[:2]; z=Z[k]
    P=np.zeros((H,W),np.float32)
    for q in z['mas']: P=np.maximum(P,pol(q,W,H))
    for q in z.get('menos',[]): P=P*(1-pol(q,W,H))
    a=P
    for r,s in ((z.get('r',16),12),(9,7),(4,4)):
        d=np.where(a>.5,nd.distance_transform_edt(a>.5),-nd.distance_transform_edt(a<=.5))
        F=local(I,d>r,s); B=local(I,d<-r,s); v=F-B; n=(v**2).sum(-1)
        t=np.clip(((I-B)*v).sum(-1)/(n+1e-4),0,1)
        u0=z.get('umbral',.05); fia=np.clip((n-u0)/.08,0,1)                       # donde tela y fondo se parecen manda el contorno
        duro=np.clip(G(d.astype(np.float32),2)/2+.5,0,1); t=t*fia+duro*(1-fia)
        t=np.where(d>r,1,np.where(d<-r,0,t))
        if r>4: t=nd.gaussian_filter(t,1.6); lab,_=nd.label(t>.5); c=np.bincount(lab.ravel()); c[0]=0; ok=c[lab]>4000; h,_=nd.label(~ok); c=np.bincount(h.ravel()); ok|=(c[h]<900)&~ok; t=np.where(ok,np.maximum(t,.51),np.minimum(t,.49))
        a=t.astype(np.float32)
    a=np.clip((a-.06)/.86,0,1)
    for q in z.get('fijo',[]): a=np.maximum(a,G(pol(q,W,H),.8))
    d=nd.distance_transform_edt(a>.02); B=local(I,(a<.02)&(nd.distance_transform_edt(a<.02)>2),4)
    return I,a,B
if __name__=='__main__':
    for k in sys.argv[1:]:
        I,a,B=mascara(k); np.savez(f'trabajo/m{k}.npz',a=a.astype(np.float16),B=B.astype(np.float16))
        v=I*(1-a[...,None])+a[...,None]*np.array([.1,.1,.11])*(.3+I.mean(-1,keepdims=True)*.9)
        v=B*(1-a[...,None])+a[...,None]*np.array([.85,.1,.1])*(I.mean(-1,keepdims=True)); guarda(v,f'trabajo/v{k}.jpg')
