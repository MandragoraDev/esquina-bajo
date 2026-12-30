'use client';
import { useRouter } from 'next/navigation';
import { useActionState, useEffect, useRef, useState, useTransition } from 'react';
import { anular, confirmar, empezarDeNuevo, moverStock, type Resultado } from '@/app/acciones';
import { cantidadDe, COLORES, POCO, tallasDe, type Color, type Prenda } from '@/lib/catalogo';

/* Son formularios a propósito: si se tocan antes de que la página termine de cargar, React guarda el toque y lo cumple después. */
export function BotonesPedido({ id, cliente }: { id: number; cliente: string }) {
  const [error, accion, esperando] = useActionState(async (_: string, f: FormData) => {
    const r: Resultado | null = await (f.get('que') === 'anular' ? anular : confirmar)(id).catch(() => null);
    return r?.ok ? '' : (r?.error ?? 'No se pudo guardar. Revisa tu conexión y prueba otra vez.');
  }, '');
  return <>
    {error && <p className="err" role="alert">{error}</p>}
    <form className="bs" action={accion} onSubmit={(e) => { if (esperando) e.preventDefault(); }}><button className="btn" name="que" value="confirmar" aria-busy={esperando}>Confirmar venta<span className="vh"> de {cliente}, pedido {id}</span></button>
      <button className="btn ot" name="que" value="anular" aria-busy={esperando}>Anular<span className="vh"> pedido {id} de {cliente}</span></button></form>
  </>;
}
export function EmpezarDeNuevo() {
  const [esperando, empezar] = useTransition();
  return <button className="lnk" aria-busy={esperando} onClick={() => { if (confirm('Se borran tus cambios y pedidos, y la tienda vuelve a como estaba. ¿Empezar de nuevo?')) empezar(() => empezarDeNuevo()); }}>Empezar de nuevo</button>;
}
export function ElegirPrenda({ prendas, actual }: { prendas: { id: number; texto: string }[]; actual: number }) {
  const router = useRouter();
  return <select className="sel" aria-label="Elegir prenda" value={actual} onChange={(e) => router.push(`/panel?prenda=${e.target.value}`, { scroll: false })}>{prendas.map((p) => <option key={p.id} value={p.id}>{p.texto}</option>)}</select>;
}

/* Junta los toques seguidos y manda un solo cambio. Se manda la diferencia, no el total: así no pisa una venta. */
function Celda({ prenda, color, talla, cantidad, alFallar }: { prenda: number; color: Color; talla: string; cantidad: number; alFallar: (e: string) => void }) {
  const [cambio, setCambio] = useState(0), [texto, setTexto] = useState<string | null>(null), [, empezar] = useTransition();
  const espera = useRef(0), reloj = useRef<ReturnType<typeof setTimeout>>(undefined);
  const mandar = () => {
    clearTimeout(reloj.current); const d = espera.current; espera.current = 0; if (!d) return;
    empezar(async () => {
      const r = await moverStock({ prenda, color, talla, cambio: d }).catch(() => null);
      alFallar(r?.ok ? '' : (r?.error ?? 'No se guardó el stock. Revisa tu conexión y prueba otra vez.'));
      empezar(() => setCambio((c) => c - d));
    });
  };
  const ultimo = useRef(mandar); useEffect(() => { ultimo.current = mandar; });
  useEffect(() => { const f = () => ultimo.current(); addEventListener('pagehide', f); return () => { removeEventListener('pagehide', f); f(); }; }, []);
  const n = Math.max(0, cantidad + cambio), que = `${COLORES[color].n}, talla ${talla}`;
  const mover = (d: number) => { if (n + d < 0 || n + d > 9999 || !d) return; setCambio((c) => c + d); espera.current += d; clearTimeout(reloj.current); reloj.current = setTimeout(() => ultimo.current(), 600); };
  const fijar = () => { if (texto === null) return; const v = Number(texto); setTexto(null); if (texto.trim() && Number.isInteger(v) && v >= 0 && v <= 9999) mover(v - n); };
  return (
    <td data-t={talla} className={n === 0 ? 'cero' : n <= POCO ? 'bajo' : ''}><div className="pasos">
      <button aria-label={`Quitar una de ${que}`} disabled={!n} onClick={() => mover(-1)}>−</button>
      <input inputMode="numeric" aria-label={`Cantidad de ${que}`} value={texto ?? n} onFocus={(e) => e.target.select()} onChange={(e) => setTexto(e.target.value.replace(/\D/g, '').slice(0, 4))} onBlur={fijar} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); if (e.key === 'Escape') setTexto(null); }} />
      <button aria-label={`Sumar una de ${que}`} onClick={() => mover(1)}>+</button>
    </div></td>
  );
}
export function TablaStock({ p }: { p: Prenda }) {
  const [error, setError] = useState(''), tallas = tallasDe(p.tipo);
  return <>
    <div className="mx"><table className="mat"><caption className="vh">Stock de {p.nombre} por color y talla</caption>
      <thead><tr><th scope="col">Color</th>{tallas.map((t) => <th scope="col" key={t}>{t}</th>)}</tr></thead>
      <tbody>{p.colores.map((c) => <tr key={c}><th scope="row">{COLORES[c].n}</th>{tallas.map((t) => <Celda key={t} prenda={p.id} color={c} talla={t} cantidad={cantidadDe(p, c, t)} alFallar={setError} />)}</tr>)}</tbody></table></div>
    {error && <p className="err" role="alert">{error}</p>}
  </>;
}
