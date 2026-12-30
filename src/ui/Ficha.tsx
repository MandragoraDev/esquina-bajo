'use client';
import { useState } from 'react';
import { bs, cantidadDe, COLORES, foto, POCO, tallasDe, type Color, type Prenda } from '@/lib/catalogo';
import { useCarro } from './Carro';
import { Rotulo } from './letras';

export function Ficha({ p, inicial }: { p: Prenda; inicial: Color }) {
  const tallas = tallasDe(p.tipo), [color, setColor] = useState(inicial), [elegida, setTalla] = useState(tallas.length === 1 ? tallas[0]! : ''), { enCarro, agregar } = useCarro();
  const hay = (t: string) => cantidadDe(p, color, t), talla = elegida && hay(elegida) ? elegida : '';
  const quedan = talla ? hay(talla) - enCarro(p.id, color, talla) : 0, nada = tallas.every((t) => !hay(t));
  const aviso = nada ? `Agotada en ${COLORES[color].n.toLowerCase()}.` : !talla ? (tallas.some((t) => !hay(t)) ? 'Las tallas tachadas están agotadas.' : '')
    : quedan <= 0 ? 'Ya tienes en tu pedido todas las que quedan.' : quedan === 1 ? 'Queda 1 sola.' : quedan <= POCO ? `Quedan ${quedan}.` : 'Disponible.';
  const elegirColor = (c: Color) => { setColor(c); history.replaceState(null, '', `/prenda/${p.id}?color=${c}`); };
  return (
    <main className="fi" id="contenido" tabIndex={-1}>
      <div className="foto2 foto"><img src={foto(p.estampado, color)} alt={`${p.tipo} ${p.nombre}, color ${COLORES[color].n.toLowerCase()}`} width={1080} height={1350} fetchPriority="high" /></div>
      <div className="dat">
        <h1><span className="vh">{p.nombre}</span><Rotulo texto={p.nombre} /></h1>
        <p className="pz pre">{bs(p.precio)}</p>
        <p>{p.tipo}. {p.descripcion}</p>
        <fieldset><legend>Color</legend><div className="ops">
          {p.colores.map((c) => <label key={c}><input type="radio" name="color" checked={c === color} onChange={() => elegirColor(c)} /><span><i style={{ background: COLORES[c].h }} />{COLORES[c].n}</span></label>)}
        </div></fieldset>
        <fieldset><legend>Talla</legend><div className="ops">
          {tallas.map((t) => <label key={t}><input type="radio" name="talla" checked={t === talla} disabled={!hay(t)} onChange={() => setTalla(t)} /><span>{t}</span></label>)}
        </div></fieldset>
        <p className="quedan" role="status">{aviso}</p>
        <form className="pie" action={() => agregar({ prenda: p.id, color, talla })}><button className="btn" disabled={!talla || quedan <= 0}>{nada ? 'Agotada en este color' : talla ? 'Agregar al pedido' : 'Elige tu talla'}</button></form>
        {p.historia && <section className="hist"><h2>De dónde viene</h2><p>{p.historia}</p></section>}
      </div>
    </main>
  );
}
