/* Maqueta: fotos de prendas lisas (Unsplash) con estampado y color aplicados en el navegador.
   En la tienda real estas imágenes se generan una sola vez y se guardan listas. */
const COLORES = {
  blanco:{n:'Blanco',h:'#f6f6f4'}, negro:{n:'Negro',h:'#26262b'}, amarillo:{n:'Amarillo',h:'#ffcf1a'},
  rojo:{n:'Rojo',h:'#d9202c'}, azul:{n:'Azul',h:'#2347b5'}, verde:{n:'Verde',h:'#1c7a4c'}, gris:{n:'Gris',h:'#c3c5c8'}
};
const U = i => `https://images.unsplash.com/photo-${i}?w=1500&q=75&auto=format&fit=max`;
/* c: centro x, centro y y ancho del recorte · e: centro x, y, ancho y giro del estampado · s: punto dentro de la tela */
const PRENDAS = [
 {id:1,n:'Esquina bajo',l:['ESQUINA','BAJO'],tipo:'Polera',pre:130,col:['blanco','amarillo','azul','negro'],
  f:'1622445275463-afa2ab738c34',c:[.57,.63,.79],ya:.5,e:[.56,.53,.36,-2],b:[[0.491,0.303],[0.466,0.334],[0.411,0.353],[0.344,0.373],[0.285,0.415],[0.179,0.555],[0.375,0.616],[0.386,0.917],[0.87,0.917],[0.828,0.581],[0.965,0.581],[0.965,0.531],[0.908,0.44],[0.858,0.381],[0.799,0.351],[0.702,0.328],[0.689,0.303]],s:[.55,.72],est:'tabla',tb:['#ffcf1a','#14246e'],tabla:'ama',
  d:'Lo que todos dicen una cuadra antes. Algodón peinado, corte recto.'},
 {id:2,n:'Recórranse al fondo',l:['RECÓRRANSE','AL FONDO'],tipo:'Polera',pre:130,col:['blanco','rojo','verde'],
  f:'1622445272461-c6580cab8755',c:[.58,.73,.66],e:[.588,.62,.3,5],b:[[0.109,0.38],[0.69,0.38],[0.76,0.473],[0.84,0.597],[0.739,0.626],[0.787,0.866],[0.602,0.86],[0.417,0.831],[0.4,0.661],[0.356,0.55],[0.109,0.532]],s:[.6,.72],est:'letras',tb:['','#d9202c'],alt:'#ffffff',tabla:'roj',
  d:'Siempre hay campo, según el chofer. Algodón peinado, corte recto.'},
 {id:3,n:'Último carro',l:['ÚLTIMO','CARRO'],tipo:'Canguro',pre:280,col:['azul','negro','blanco'],
  f:'1738486260203-dbd8afd27862',c:[.565,.6,.41],e:[.56,.5,.17,1],b:[[0.504,0.182],[0.486,0.208],[0.438,0.26],[0.431,0.294],[0.448,0.318],[0.429,0.366],[0.422,0.52],[0.414,0.682],[0.417,0.846],[0.422,0.896],[0.465,0.908],[0.472,0.826],[0.492,0.764],[0.503,0.896],[0.51,0.9],[0.605,0.892],[0.659,0.836],[0.673,0.81],[0.704,0.81],[0.704,0.852],[0.755,0.83],[0.752,0.714],[0.754,0.622],[0.731,0.438],[0.721,0.346],[0.7,0.264],[0.632,0.226],[0.625,0.182],[0.598,0.15],[0.588,0.214],[0.516,0.254],[0.506,0.182]],s:[.6,.7],est:'tabla',tb:['#ffffff','#d9202c'],tabla:'azu',
  d:'Para la vuelta a casa después de las diez. Algodón frisado, capucha doble.'},
 {id:4,n:'Cóbrese dos',l:['CÓBRESE','DOS'],tipo:'Polera',pre:120,col:['amarillo','blanco','negro'],
  f:'1622445270936-5dcb604970e7',c:[.53,.725,.65],e:[.545,.63,.27,1],s2:[.306,.594],b:[[0.409,0.465],[0.326,0.508],[0.28,0.619],[0.28,0.647],[0.332,0.654],[0.377,0.68],[0.322,0.765],[0.322,0.813],[0.487,0.824],[0.671,0.834],[0.68,0.664],[0.778,0.655],[0.744,0.508],[0.719,0.482],[0.609,0.449],[0.551,0.482],[0.474,0.484]],s:[.56,.76],est:'letras',tb:['','#14246e'],alt:'#ffcf1a',tabla:'bla',
  d:'Hoy invitas tú. Algodón peinado, corte recto a la cintura.'},
 {id:5,n:'No tengo cambio',l:['NO TENGO','CAMBIO'],tipo:'Canguro',pre:290,col:['rojo','negro','blanco'],
  f:'1738486260141-f9a2561323c4',c:[.5,.5,.5],e:[.5,.45,.17,0],b:[[0.392,0.176],[0.432,0.158],[0.445,0.204],[0.439,0.232],[0.413,0.252],[0.477,0.272],[0.462,0.186],[0.496,0.136],[0.553,0.15],[0.62,0.186],[0.614,0.278],[0.644,0.294],[0.621,0.266],[0.655,0.254],[0.686,0.294],[0.714,0.386],[0.705,0.408],[0.617,0.46],[0.595,0.55],[0.583,0.686],[0.572,0.73],[0.538,0.734],[0.405,0.674],[0.4,0.646],[0.405,0.528],[0.405,0.39],[0.394,0.374],[0.32,0.272],[0.318,0.244],[0.333,0.214]],s:[.5,.66],est:'tabla',tb:['#ffcf1a','#14246e'],tabla:'ama',
  d:'El estampado va en la espalda, para el que viene atrás. Algodón frisado.'},
 {id:6,n:'A la Cancha',l:['A LA','CANCHA'],tipo:'Polerón',pre:240,col:['gris'],
  f:'1649114383220-c4f0f0dbafbe',c:[.5,.7,.6],e:[.5,.63,.24,0],s:[.5,.7],est:'tabla',tb:['#1c7a4c','#ffffff'],tabla:'ver',
  d:'Todos los micros llegan ahí. Cuello redondo, algodón frisado.'},
 {id:7,n:'Maestro',l:['MAESTRO'],tipo:'Gorra',pre:95,col:['blanco'],
  f:'1588850561407-ed78c282e89b',c:[.5,.5,.98],e:[.485,.4,.33,-5],s:[.5,.4],est:'tabla',tb:['#d9202c','#ffffff'],tabla:'roj',
  d:'Como se le dice al que maneja. Malla atrás, broche regulable.'},
 {id:8,n:'Voy con bulto',l:['VOY CON','BULTO'],tipo:'Bolsa',pre:70,col:['blanco'],
  f:'1630381260512-e3fe55c11973',c:[.5,.52,.5],e:[.5,.6,.18,0],s:[.5,.8],est:'letras',tb:['','#14246e'],tabla:'azu',
  d:'Entra el mercado de la semana. Lona gruesa, costura doble.'}
];
const TALLAS = t => (t==='Gorra'||t==='Bolsa') ? ['Única'] : ['S','M','L','XL'];
const _img = {};
const carga = id => _img[id] ||= new Promise((ok,no)=>{const i=new Image;i.crossOrigin='anonymous';i.onload=()=>ok(i);i.onerror=no;i.src=U(id)});
const rgb = h => [1,3,5].map(k=>parseInt(h.slice(k,k+2),16));

async function pintar(cv, p, color, razon=.8, ancho=820){
  const vez = cv._v = (cv._v||0)+1;
  let im; try{ [im] = await Promise.all([carga(p.f), document.fonts.load('900 40px Archivo')]); }catch{ cv.classList.add('sinfoto'); return }
  if(vez!==cv._v) return;
  const W=ancho,H=Math.round(W/razon),IW=im.naturalWidth,IH=im.naturalHeight;
  let sw=p.c[2]*IW, sh=sw/razon; if(sh>IH){sh=IH;sw=sh*razon} if(sw>IW){sw=IW;sh=sw/razon}
  const sx=Math.max(0,Math.min(IW-sw,p.c[0]*IW-sw/2)), sy=Math.max(0,Math.min(IH-sh,(razon>1&&p.ya||p.c[1])*IH-sh/2)), k=W/sw;
  const o=new OffscreenCanvas(W,H), g=o.getContext('2d',{willReadFrequently:true}); g.drawImage(im,sx,sy,sw,sh,0,0,W,H);
  const D=g.getImageData(0,0,W,H), d=D.data, N=W*H, L=new Float32Array(N);
  for(let i=0;i<N;i++) L[i]=(d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11)/255;
  const X=f=>(f*IW-sx)*k, Y=f=>(f*IH-sy)*k;
  if(p.col.length>1 && color!=='blanco'){           // tinte: se rellena la tela desde un punto
    const m=new Uint8Array(N), pila=[p.s,p.s2].filter(Boolean).map(s=>(Y(s[1])|0)*W+(X(s[0])|0));
    let lim; if(p.b){const z=new OffscreenCanvas(W,H),gz=z.getContext('2d');p.b.forEach(([x,y])=>gz.lineTo(X(x),Y(y)));gz.closePath();gz.fill();gz.lineWidth=W*.022;gz.lineJoin='round';gz.stroke();lim=gz.getImageData(0,0,W,H).data}
    const tela=i=>{const r=d[i*4],v=d[i*4+1],b=d[i*4+2],M=Math.max(r,v,b),n=Math.min(r,v,b);return L[i]>.36&&(r-b)<30&&(M-n)<M*.24};
    while(pila.length){const i=pila.pop(); if(i<0||i>=N||m[i]||(lim&&!lim[i*4+3])||!tela(i))continue; m[i]=1; const x=i%W; if(x)pila.push(i-1); if(x<W-1)pila.push(i+1); pila.push(i-W,i+W)}
    const a=new OffscreenCanvas(W,H), ga=a.getContext('2d',{willReadFrequently:true}), A=ga.createImageData(W,H); for(let i=0;i<N;i++)A.data[i*4+3]=m[i]*255; ga.putImageData(A,0,0);
    const cierra=(r,u)=>{const b=new OffscreenCanvas(W,H),gb=b.getContext('2d',{willReadFrequently:true});gb.filter=`blur(${r}px)`;gb.drawImage(a,0,0);const q=gb.getImageData(0,0,W,H);for(let i=0;i<N;i++)q.data[i*4+3]=Math.max(0,Math.min(255,(q.data[i*4+3]-u)*4));ga.putImageData(q,0,0)};
    cierra(3,60); cierra(1.5,110);
    const q=ga.getImageData(0,0,W,H).data, c=rgb(COLORES[color].h), osc=color==='negro'?.16:0;
    for(let i=0;i<N;i++){const t=q[i*4+3]/255; if(!t)continue; const s=Math.min(1.12,Math.pow(L[i]/.86,1.15)); for(let z=0;z<3;z++)d[i*4+z]=d[i*4+z]*(1-t)+Math.min(255,c[z]*s+osc*255*Math.max(0,s-.7))*t}
  }
  const e=new OffscreenCanvas(W,H), q=e.getContext('2d',{willReadFrequently:true}); q.translate(X(p.e[0]),Y(p.e[1])); q.rotate(p.e[3]*Math.PI/180);
  const w=p.e[2]*IW*k, al=w*(p.l.length>1?.25:.28), pad=w*.055, tabla=p.est==='tabla', oscura=!['blanco','amarillo','gris'].includes(color);
  const tinta=(!tabla&&oscura&&p.alt)||p.tb[1], ac=/[ÁÉÍÓÚ]/.test(p.l[0])?al*.2:0, h=al*p.l.length+pad*(p.l.length+1)+ac;
  if(tabla){q.fillStyle=color==='amarillo'&&p.tb[0]==='#ffcf1a'?'#ffffff':p.tb[0]; q.beginPath(); q.roundRect(-w/2,-h/2,w,h,w*.025); q.fill()}
  q.fillStyle=tinta; q.textBaseline='alphabetic'; q.font=`900 ${al*1.38}px Archivo`;
  p.l.forEach((t,i)=>{const mw=q.measureText(t).width; q.save(); q.translate(-w/2+pad,-h/2+ac+pad+al*(i+1)+pad*i); q.scale((w-pad*2)/mw,1); q.fillText(t,0,0); q.restore()});
  const P=q.getImageData(0,0,W,H).data; let ref=0,n=0; for(let i=0;i<N;i++) if(P[i*4+3]>200){ref+=L[i];n++} ref=(ref/n)||.8;
  for(let i=0;i<N;i++){const t=P[i*4+3]/255*.96; if(!t)continue; const s=Math.max(.45,Math.min(1.12,.25+.75*L[i]/ref)); for(let z=0;z<3;z++)d[i*4+z]=d[i*4+z]*(1-t)+Math.min(255,P[i*4+z]*s*.97)*t}
  g.putImageData(D,0,0); cv.width=W; cv.height=H; cv.getContext('2d').drawImage(o,0,0); cv.classList.add('lista');
}

/* Letrero: cada línea se estira o se aprieta hasta llenar la tabla, como los pintados a mano */
function encajar(raiz=document,anima=false){
  raiz.querySelectorAll('.lin').forEach(s=>{
    const caja=s.parentElement.clientWidth-(parseFloat(getComputedStyle(s.parentElement).paddingLeft)*2); if(caja<=0)return;
    const viejo=s.style.fontStretch, tv=s.style.transform; s.style.transition='none'; s.style.transform='none';
    s.style.fontStretch='62%'; const a=s.offsetWidth; s.style.fontStretch='125%'; const b=s.offsetWidth;
    const v=Math.max(62,Math.min(125,62+(caja-a)/(b-a)*63)); s.style.fontStretch=v+'%'; const real=s.offsetWidth;
    if(anima&&viejo){s.style.fontStretch=viejo; s.style.transform=tv; s.offsetWidth; s.style.transition=''} s.style.fontStretch=v+'%'; s.style.transform=`scaleX(${(caja/real).toFixed(4)})`;
  });
}
