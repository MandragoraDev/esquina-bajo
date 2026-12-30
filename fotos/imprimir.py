"""Imprime el estampado en la tela: sigue la curva del cuerpo y los pliegues, y recibe la luz y la trama de la foto.
uso: python imprimir.py prenda [color ...]"""
import sys,os,json,subprocess,numpy as np
from scipy import ndimage as nd
from recorte import raw,guarda,mascara,pol,G,SHARP,R
P=json.load(open('impresion.json'))
lin=lambda x:np.where(x<=.04045,x/12.92,((np.maximum(x,0)+.055)/1.055)**2.4)
srgb=lambda x:np.where(x<=.0031308,x*12.92,1.055*np.maximum(x,1e-9)**(1/2.4)-.055)
TELA={'negro':((.0135,.0135,.0155),1.25,.010),'rojo':((.47,.012,.022),1.35,.004),'azul':((.018,.055,.33),1.35,.005),'verde':((.012,.105,.055),1.35,.005)}
def arte(n):
    o=subprocess.run(['node','-e',f"require('{SHARP}')('trabajo/a_{n}.png').trim({{threshold:1}}).ensureAlpha().raw().toBuffer({{resolveWithObject:true}}).then(({{data,info}})=>{{const h=Buffer.alloc(8);h.writeInt32LE(info.width,0);h.writeInt32LE(info.height,4);process.stdout.write(Buffer.concat([h,data]))}})"],capture_output=True,check=True).stdout
    w,h=np.frombuffer(o[:8],np.int32); return np.frombuffer(o[8:],np.uint8).reshape(h,w,4).astype(np.float32)/255
def deforma(A,z,L,W,H):
    h,w=A.shape[:2]; y,x=np.mgrid[0:H,0:W].astype(np.float32)
    a1,a2=G(L,5),G(L,60); gy,gx=np.gradient(a1); q=z.get('pliegue',1)      # el relieve corre el dibujo
    e=a1-a2; f=lambda g:G(np.clip(g*700,-7,7)+e*14,7); x=x+q*f(gx); y=y+q*f(gy)
    t=np.deg2rad(z['giro']); X,Y=x-z['c'][0],y-z['c'][1]; u=X*np.cos(t)+Y*np.sin(t); v=-X*np.sin(t)+Y*np.cos(t)
    u=u-z.get('sesgo',0)*v; k=z['ancho']; r=z.get('radio',1.15)*k            # cilindro del torso
    v=v*(1+z.get('fuga',0)*u/k)+z.get('arco',0)*(u/k)**2*k; u=np.arcsin(np.clip(u/r,-.99,.99))*r
    s=w/k; m=[v*s+h/2,u*s+w/2]; sg=max(.1,s*.42); pre=A.copy(); pre[...,:3]*=pre[...,3:]
    o=np.stack([nd.map_coordinates(nd.gaussian_filter(pre[...,c],sg),m,order=1,cval=0) for c in range(4)],-1)
    o[...,:3]/=np.maximum(o[...,3:],1e-4); return np.clip(o,0,1)
def main(k,cols):
    I=raw(k); H,W=I.shape[:2]; z=P[k]
    if k=='6':                                                              # quita el bordado de otra marca
        x0,x1,y0,y1=618,826,234,296; J=I.copy(); t=np.linspace(0,1,y1-y0)[:,None,None]
        base=G(I,3); f=base[y0-4,x0:x1][None]*(1-t)+base[y1+4,x0:x1][None]*t; tr=I[y0+90:y1+90,x0:x1]-base[y0+90:y1+90,x0:x1]
        m=np.zeros((H,W),np.float32); m[y0+8:y1-8,x0+10:x1-10]=1; m=G(m,4)[...,None]; J[y0:y1,x0:x1]=f+tr; I=I*(1-m)+J*m
    f=f'trabajo/m{k}.npz'
    if any(c in TELA for c in cols):
        if not os.path.exists(f) or os.path.getmtime(f)<max(os.path.getmtime(q) for q in('contornos.json','recorte.py')):
            _,a,B=mascara(k); np.savez(f,a=a.astype(np.float16),B=B.astype(np.float16))
        q=np.load(f); a=q['a'].astype(np.float32); B=q['B'].astype(np.float32); w=np.clip(G((a>.02).astype(np.float32),1.2)*2.2,0,1)[...,None]; fon=I*(1-w)+B*w
    else: a=None
    L=I@np.array([.2126,.7152,.0722],np.float32); A=arte(z['arte']); D=deforma(A,z,L,W,H); al=D[...,3]
    for q in z.get('tapa',[]):                                              # cordones y demás que pasan por encima
        pts=np.array(q['linea'],float); y,x=np.mgrid[0:H,0:W]; d=np.full((H,W),1e9)
        for p0,p1 in zip(pts[:-1],pts[1:]):
            v=p1-p0; t=np.clip(((x-p0[0])*v[0]+(y-p0[1])*v[1])/(v@v),0,1); d=np.minimum(d,np.hypot(x-p0[0]-t*v[0],y-p0[1]-t*v[1]))
        al=al*np.clip((d-q['ancho']/2)/1.5+.5,0,1)
    zona=al>.5; Il=lin(I); Ll=Il@np.array([.2126,.7152,.0722],np.float32); ref=np.percentile(Ll[(a>.95) if a is not None else zona],82)
    s=np.clip(Ll/ref,.02,1.5); ton=G(Il,9); ton=ton/np.maximum(ton.mean(-1,keepdims=True),1e-3)  # color de la luz
    ton=1+(ton-1)*.6; tex=np.clip((L-G(L,2.2))/np.maximum(G(L,2.2),.05),-.25,.25)
    tinta=lin(D[...,:3]); g=tinta@np.array([.2126,.7152,.0722],np.float32); tinta=(tinta*.93+g[...,None]*.07)*.86+.012
    rng=np.random.default_rng(7); n=G(rng.standard_normal((H,W)).astype(np.float32),.8); n/=n.std(); n2=G(rng.standard_normal((H,W)).astype(np.float32),14); n2/=n2.std()
    cob=al*np.clip(.955+tex*z.get('trama',1.6)-.02*np.maximum(n,0)-.018*np.maximum(n2,0),.6,1)
    for c in cols:
        if c in TELA:
            b,ex,br=TELA[c]; sc=np.where(s>.85,.85+.36*np.tanh((s-.85)/.6),s); t=np.array(b,np.float32)*(sc**ex)[...,None]*(1+tex[...,None]*1.1)+br*(sc**2.2)[...,None]
            t=t*ton; base=t; O=lambda F:lin(np.clip(srgb(F)*a[...,None]+fon*(1-a[...,None]),0,1))
            sp=s**1.12
        else: base=Il; O=lambda F:F; sp=s**1.0
        pr=tinta*(sp*(1+tex*1.3))[...,None]*ton+.006*(s**3)[...,None]
        F=base*(1-cob[...,None])+pr*cob[...,None]; o=srgb(O(F))
        guarda(o,f'trabajo/f{k}-{c}.png',100); print(k,c,flush=True)
if __name__=='__main__': main(sys.argv[1],sys.argv[2:] or P[sys.argv[1]]['colores'])
