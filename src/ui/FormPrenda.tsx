'use client';
import Link from 'next/link';
import { startTransition, useActionState, useState, type FormEvent } from 'react';
import { guardarPrenda } from '@/app/acciones';
import { COLORES, ESTAMPADOS, estampadoDe, foto, type Color, type Prenda } from '@/lib/catalogo';

export function FormPrenda({ p }: { p?: Prenda }) {
  const [error, guardar, esperando] = useActionState(guardarPrenda.bind(null, p?.id ?? null), null);
  const [estampado, setEstampado] = useState(p?.estampado ?? 1), e = estampadoDe(estampado)!;
  const [colores, setColores] = useState<Color[]>(p?.colores ?? [e.colores[0]!]);
  const elegir = (id: number) => { setEstampado(id); setColores([estampadoDe(id)!.colores[0]!]); };
  /* A mano y no con action=: así, si hay un error, no se pierde lo escrito. */
  const enviar = (ev: FormEvent<HTMLFormElement>) => { ev.preventDefault(); const f = new FormData(ev.currentTarget); if (!esperando) startTransition(() => guardar(f)); };
  return (
    <form onSubmit={enviar} noValidate>
      {p ? <input type="hidden" name="estampado" value={estampado} /> : <fieldset><legend>Foto</legend><small>La foto define si es polera, canguro, gorra o bolsa. En esta demo eliges entre las que ya están listas.</small>
        <div className="fotos">{ESTAMPADOS.map((x) => <label key={x.id}><input type="radio" name="estampado" value={x.id} checked={x.id === estampado} onChange={() => elegir(x.id)} /><img src={foto(x.id, x.colores[0]!, '-mini')} alt="" width={160} height={200} />{x.nombre}, {x.tipo.toLowerCase()}</label>)}</div></fieldset>}
      <label className="cam">Nombre<small>Sale pintado en el letrero. Hasta 28 letras.</small><input name="nombre" defaultValue={p?.nombre} maxLength={28} autoComplete="off" /></label>
      <label className="cam corto">Precio en bolivianos<input name="precio" inputMode="numeric" defaultValue={p?.precio} autoComplete="off" /></label>
      <fieldset><legend>Colores a la venta</legend><div className="ops">
        {e.colores.map((c) => <label key={c}><input type="checkbox" name="colores" value={c} checked={colores.includes(c)} onChange={(x) => setColores(x.target.checked ? [...colores, c] : colores.filter((k) => k !== c))} /><span><i style={{ background: COLORES[c].h }} />{COLORES[c].n}</span></label>)}
      </div></fieldset>
      <label className="cam">Descripción<small>Tela, corte y lo que ayude a elegir.</small><textarea name="descripcion" defaultValue={p?.descripcion} maxLength={200} /></label>
      <label className="cam">De dónde viene<small>La historia del dibujo. Puedes dejarlo vacío.</small><textarea name="historia" defaultValue={p?.historia} maxLength={300} /></label>
      <label className="si"><input type="checkbox" name="visible" defaultChecked={p?.visible ?? true} />Mostrar en la tienda</label>
      {error && <p className="err" role="alert" style={{ marginTop: 18 }}>{error}</p>}
      <div className="acc"><button className="btn" aria-busy={esperando}>{esperando ? 'Guardando' : 'Guardar prenda'}</button><Link className="lnk" href={p ? `/panel?prenda=${p.id}#stock` : '/panel#stock'}>Cancelar</Link></div>
    </form>
  );
}
