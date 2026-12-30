'use client';
import Link from 'next/link';
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { bs, cantidadDe, COLORES, esColor, estampadoDe, foto, TALLAS, tallasDe, TIPOS, type Prenda, type Tipo } from '@/lib/catalogo';
import { Franjas, Rotulo } from './letras';

export type Filtro = { tipo: string; talla: string; color: string };
/* Cada línea del letrero se estira o se aprieta hasta llenar la tablita, como los pintados a mano. */
function encajar(raiz: HTMLElement) {
  raiz.querySelectorAll<HTMLElement>('.lin').forEach((s) => {
    const caja = s.parentElement!.clientWidth - parseFloat(getComputedStyle(s.parentElement!).paddingLeft) * 2;
    if (caja <= 0) return;
    const antes = [s.style.fontStretch, s.style.transform] as const;
    const medir = (v: number) => { s.style.fontStretch = `${v}%`; return s.offsetWidth; };
    s.style.transition = 'none'; s.style.transform = 'none';
    const a = medir(62), b = medir(125), v = Math.max(62, Math.min(125, 62 + ((caja - a) / (b - a)) * 63)), real = medir(v);
    if (antes[0]) { [s.style.fontStretch, s.style.transform] = antes; void s.offsetWidth; }
    s.style.transition = ''; s.style.fontStretch = `${v}%`; s.style.transform = `scaleX(${(caja / real).toFixed(4)})`;
  });
}
const useDibujar = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export function Catalogo({ prendas, inicial, micro }: { prendas: Prenda[]; inicial: Filtro; micro: ReactNode }) {
  const [f, setF] = useState(inicial), [guino, setGuino] = useState(0), frente = useRef<HTMLDivElement>(null);
  const cambiar = (n: Filtro) => {
    setF(n); setGuino((g) => g + 1);
    const q = new URLSearchParams(Object.entries(n).filter(([, v]) => v));
    history.replaceState(null, '', q.size ? `/?${q}` : '/');
  };
  useDibujar(() => { if (frente.current) encajar(frente.current); }, [f]);
  useEffect(() => {
    const v = frente.current!; let ancho = v.clientWidth;
    /* Un filtro elegido antes de que cargue la página queda marcado en la tablita: se aplica al llegar. */
    const [tipo, talla, color] = [...v.querySelectorAll('select')].map((x) => x.value) as [string, string, string];
    if (tipo !== inicial.tipo || talla !== inicial.talla || color !== inicial.color) cambiar({ tipo, talla, color });
    const ro = new ResizeObserver(() => { if (v.clientWidth !== ancho) { ancho = v.clientWidth; encajar(v); } });
    ro.observe(v); void document.fonts.ready.then(() => encajar(v));
    return () => ro.disconnect();
  }, []);

  const hay = (p: Prenda, c: string, t: string) => cantidadDe(p, c, t) > 0;
  const lista = prendas.flatMap((p) => {
    if (f.tipo && p.tipo !== f.tipo) return [];
    const c = p.colores.find((k) => (!f.color || k === f.color) && tallasDe(p.tipo).some((t) => (!f.talla || t === f.talla) && hay(p, k, t)));
    /* Sin filtro, una prenda agotada igual se muestra, con todas sus tallas tachadas. */
    return c ? [{ p, c }] : !f.talla && !f.color ? [{ p, c: p.colores[0]! }] : [];
  });
  const tablitas: { k: keyof Filtro; etiqueta: string; letrero: string; ops: [string, string][] }[] = [
    { k: 'tipo', etiqueta: 'Prenda', letrero: f.tipo ? TIPOS[f.tipo as Tipo] : 'Todo', ops: [['', 'Todo'], ...Object.keys(TIPOS).map((t) => [t, t] as [string, string])] },
    { k: 'talla', etiqueta: 'Talla', letrero: f.talla ? (f.talla === 'Única' ? 'Talla única' : `Talla ${f.talla}`) : 'Cada talla', ops: [['', 'Todas las tallas'], ...TALLAS.map((t) => [t, t] as [string, string])] },
    { k: 'color', etiqueta: 'Color', letrero: esColor(f.color) ? `En ${COLORES[f.color].n}` : 'Todo color', ops: [['', 'Todos los colores'], ...Object.entries(COLORES).map(([k, c]) => [k, c.n] as [string, string])] },
  ];
  const filtrado = f.tipo || f.talla || f.color;

  return (
    <main id="cat">
      <section id="filtro" aria-label="Filtrar prendas">
        <div className="calle"><div className="frente" ref={frente}>
          <div key={guino} className={guino ? 'guino' : undefined}>{micro}</div>
          <div className="vidrio">
            <h1><span className="vh">Esquina Bajo</span><Rotulo texto="Esquina Bajo" ancho={960} /></h1>
            <p className="lema">Ropa que también habla</p>
            <div className="tabl"><span className="got" aria-hidden="true">E</span><div>
              {tablitas.map(({ k, etiqueta, letrero, ops }) => (
                <label key={k}><span className="lin" aria-hidden="true">{letrero}</span>
                  <select aria-label={etiqueta} value={f[k]} onChange={(e) => cambiar({ ...f, [k]: e.target.value })}>{ops.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
                </label>
              ))}
            </div></div>
          </div>
        </div></div>
        <div className="cebra" />
        <p className="ayuda"><span role="status">{lista.length === 1 ? '1 prenda' : `${lista.length} prendas`}</span>
          {filtrado ? <button className="lnk" onClick={() => cambiar({ tipo: '', talla: '', color: '' })}>Ver todo</button> : <span>Toca una tablita para filtrar</span>}</p>
      </section>
      <section id="lista" aria-label="Prendas"><span id="contenido" tabIndex={-1} className="vh" />
        {lista.map(({ p, c }, n) => {
          const doble = n === 0 || (n === lista.length - 1 && n % 2 === 1), e = estampadoDe(p.estampado);
          const libres = tallasDe(p.tipo).filter((t) => p.colores.some((k) => (!f.color || k === f.color) && hay(p, k, t)));
          return (
            <Link key={p.id} href={`/prenda/${p.id}?color=${c}`} className={doble ? 'pr doble' : 'pr'}>
              <span className="vent"><picture>
                {doble && e?.ancha && <source media="(min-width:900px)" srcSet={foto(p.estampado, c, '-ancha')} />}
                <img src={foto(p.estampado, c)} alt="" width={1080} height={1350} loading={n < 2 ? 'eager' : 'lazy'} fetchPriority={n === 0 ? 'high' : 'auto'} />
              </picture></span>
              <span className="lado"><Franjas n={n} /><span className="vh">{p.tipo} {p.nombre}, </span><span className="nom"><Rotulo texto={p.nombre} /></span>
                <span className="inf"><span className="pz">{bs(p.precio)}</span><span className="vh">. {libres.length ? `Tallas: ${libres.join(', ')}` : 'Agotada'}</span><span className="tl" aria-hidden="true">
                  {tallasDe(p.tipo).map((t) => <span key={t} className={libres.includes(t) ? '' : 'no'}>{t}</span>)}</span></span>
              </span>
            </Link>
          );
        })}
        {!lista.length && <p className="nada">No queda nada con esa combinación. Cambia la talla o el color en las tablitas del parabrisas.</p>}
      </section>
    </main>
  );
}
