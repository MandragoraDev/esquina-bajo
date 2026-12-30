'use client';
import { useRouter } from 'next/navigation';
import { createContext, useContext, useEffect, useRef, useState, useTransition, type FormEvent, type ReactNode } from 'react';
import { pedir } from '@/app/acciones';
import { bs, cantidadDe, COLORES, foto, mensajeWhatsApp, type ItemCarro, type Pedido, type Prenda } from '@/lib/catalogo';

type Ctx = { unidades: number; enCarro: (p: number, c: string, t: string) => number; agregar: (i: Omit<ItemCarro, 'cantidad'>) => void; abrir: () => void };
const Contexto = createContext<Ctx | null>(null);
export const useCarro = () => useContext(Contexto)!;
const LLAVE = 'esquina-carro', mismo = (a: ItemCarro, p: number, c: string, t: string) => a.prenda === p && a.color === c && a.talla === t;
const leer = (): ItemCarro[] => { try { const v = JSON.parse(localStorage.getItem(LLAVE) ?? '[]'); return Array.isArray(v) ? v.filter((i) => i && i.cantidad > 0) : []; } catch { return []; } };

export function Carro({ prendas, children }: { prendas: Prenda[]; children: ReactNode }) {
  const [items, setItems] = useState<ItemCarro[]>([]), [cliente, setCliente] = useState(''), [entrega, setEntrega] = useState<'recojo' | 'envio'>('recojo');
  const [error, setError] = useState(''), [enviado, setEnviado] = useState<Pedido | null>(null), [esperando, empezar] = useTransition();
  const dlg = useRef<HTMLDialogElement>(null), nombre = useRef<HTMLInputElement>(null), clave = useRef(''), ultimo = useRef<ItemCarro[]>(undefined), router = useRouter();

  useEffect(() => { const cargar = () => setItems(ultimo.current = leer()), f = (e: StorageEvent) => { if (e.key === LLAVE) cargar(); }; cargar(); addEventListener('storage', f); return () => removeEventListener('storage', f); }, []);
  /* Cualquier cambio en el carro es otro pedido: nueva clave. */
  const poner = (n: ItemCarro[]) => { setItems(ultimo.current = n); clave.current = ''; setError(''); try { localStorage.setItem(LLAVE, JSON.stringify(n)); } catch { /* sin almacenamiento: vive en memoria */ } };

  const lineas = items.flatMap((i) => { const p = prendas.find((x) => x.id === i.prenda); return p?.colores.includes(i.color) ? [{ i, p, hay: cantidadDe(p, i.color, i.talla) }] : []; });
  const total = lineas.reduce((s, l) => s + l.p.precio * l.i.cantidad, 0), falta = lineas.some((l) => l.i.cantidad > l.hay);
  const enCarro = (p: number, c: string, t: string) => items.find((i) => mismo(i, p, c, t))?.cantidad ?? 0;
  const cambiar = (x: ItemCarro, n: number) => poner(items.flatMap((i) => (i !== x ? [i] : n > 0 ? [{ ...i, cantidad: n }] : [])));
  const abrir = () => { setEnviado(null); setError(''); if (!dlg.current?.open) dlg.current?.showModal(); };
  const agregar: Ctx['agregar'] = (n) => {
    const base = ultimo.current ?? leer(); // un toque muy temprano no debe pisar el carro guardado
    const ya = base.find((i) => mismo(i, n.prenda, n.color, n.talla));
    poner(ya ? base.map((i) => (i === ya ? { ...i, cantidad: i.cantidad + 1 } : i)) : [...base, { ...n, cantidad: 1 }]); abrir();
  };
  const cerrar = () => dlg.current?.close();
  const enviar = (e: FormEvent) => {
    e.preventDefault();
    if (esperando) return;
    if (!cliente.trim()) { setError('Escribe tu nombre para saber de quién es el pedido.'); nombre.current?.focus(); return; }
    clave.current ||= crypto.randomUUID(); setError('');
    empezar(async () => {
      const r = await pedir({ cliente, entrega, clave: clave.current, items: lineas.map((l) => l.i) }).catch(() => null);
      if (r?.ok) { poner([]); setEnviado(r.dato); } else setError(r?.error ?? 'No se pudo enviar. Revisa tu conexión y prueba otra vez.');
    });
  };

  return (
    <Contexto value={{ unidades: lineas.reduce((s, l) => s + l.i.cantidad, 0), enCarro, agregar, abrir }}>
      {children}
      <dialog ref={dlg} aria-labelledby="titulo-pedido" onClick={(e) => { if (e.target === dlg.current) cerrar(); }}>
        <form className="dl" onSubmit={enviar} noValidate>
          <div className="cab"><h2 id="titulo-pedido">{enviado ? 'Así llega a WhatsApp' : 'Tu pedido'}</h2><button type="button" className="lnk" onClick={cerrar}>Cerrar</button></div>
          {enviado ? <>
            <p role="status">Pedido n.º {enviado.id} registrado. La tienda abre próximamente: por ahora este mensaje no se envía.</p>
            <p className="msj">{mensajeWhatsApp(enviado)}</p>
            <button type="button" className="btn sec" onClick={() => { cerrar(); router.push('/panel'); }}>Ver el pedido en el panel</button>
          </> : lineas.length ? <>
            {lineas.map(({ i, p, hay }) => {
              const que = `${p.nombre}, ${COLORES[i.color].n.toLowerCase()}, ${i.talla}`;
              return (
                <div className="it" key={`${i.prenda}${i.color}${i.talla}`}>
                  <img src={foto(p.estampado, i.color, '-mini')} alt="" width={72} height={90} />
                  <div><b>{p.nombre}</b><br />{COLORES[i.color].n}, talla {i.talla === 'Única' ? 'única' : i.talla}<br />{bs(p.precio * i.cantidad)}</div>
                  <div className="pasos">
                    <button type="button" aria-label={`Quitar una de ${que}`} onClick={() => cambiar(i, i.cantidad - 1)}>−</button><b>{i.cantidad}</b>
                    <button type="button" aria-label={`Agregar una de ${que}`} disabled={i.cantidad >= hay} onClick={() => cambiar(i, i.cantidad + 1)}>+</button>
                  </div>
                  {i.cantidad > hay && <p className="err">{hay ? `Ahora solo ${hay === 1 ? 'queda 1' : `quedan ${hay}`}.` : 'Se agotó mientras elegías.'} <button type="button" className="lnk" onClick={() => cambiar(i, hay)}>{hay ? `Dejar ${hay}` : 'Quitar'}</button></p>}
                </div>
              );
            })}
            <label className="cam">Tu nombre<input ref={nombre} type="text" autoComplete="given-name" maxLength={40} value={cliente} onChange={(e) => { setCliente(e.target.value); setError(''); clave.current = ''; }} aria-invalid={!!error && !cliente.trim()} aria-describedby={error ? 'error-pedido' : undefined} /></label>
            <fieldset><legend>Entrega</legend><div className="ops">
              {([['recojo', 'Paso a recoger'], ['envio', 'Envío a domicilio']] as const).map(([v, l]) => <label key={v}><input type="radio" name="entrega" checked={entrega === v} onChange={() => { setEntrega(v); clave.current = ''; }} /><span>{l}</span></label>)}
            </div></fieldset>
            <div className="tot"><span>Total</span><span>{bs(total)}</span></div>
            <button className="btn" disabled={falta} aria-busy={esperando}>{esperando ? 'Enviando' : 'Enviar pedido por WhatsApp'}</button>
            {error && <p className="err" id="error-pedido" role="alert">{error}</p>}
            <p className="nota">Pagas después, con el QR que te mandan por WhatsApp.</p>
          </> : <><p style={{ marginBottom: 20 }}>Todavía no elegiste nada.</p><button type="button" className="btn sec" onClick={cerrar}>Ver las prendas</button></>}
        </form>
      </dialog>
    </Contexto>
  );
}
export function Placa() {
  const { unidades, abrir } = useCarro();
  return <form action={abrir} style={{ display: 'contents' }}><button className="placa"><small>Tu pedido</small><b>{unidades}<span className="vh"> {unidades === 1 ? 'prenda' : 'prendas'}</span></b></button></form>;
}
