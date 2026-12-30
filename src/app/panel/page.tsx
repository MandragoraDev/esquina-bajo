import Link from 'next/link';
import { bs, COLORES, foto, type Pedido } from '@/lib/catalogo';
import { tiendaActual } from '@/lib/sesion';
import { catalogo, masVendidas, pedidos as traerPedidos, porAcabarse } from '@/lib/tienda';
import { BotonesPedido, ElegirPrenda, TablaStock } from '@/ui/Panel';

const fecha = new Intl.DateTimeFormat('es-BO', { day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit', timeZone: 'America/La_Paz' });
function Orden({ o }: { o: Pedido }) {
  return (
    <article className={o.estado === 'nuevo' ? 'or' : 'or ok'} aria-label={`Pedido ${o.id} de ${o.cliente}`}>
      <div className="a"><h3>{o.cliente}, n.º {o.id}</h3><span>{bs(o.total)}</span></div>
      <p className="cu">{o.entrega === 'envio' ? 'Envío a domicilio' : 'Pasa a recoger'}, {fecha.format(new Date(o.creado))}</p>
      <ul>{o.lineas.map((l, i) => <li key={i}><img src={foto(l.estampado, l.color, '-mini')} alt="" width={46} height={56} loading="lazy" />{l.cantidad} × {l.nombre}, {COLORES[l.color].n.toLowerCase()}, {l.talla === 'Única' ? 'talla única' : l.talla}</li>)}</ul>
      {o.estado === 'nuevo' ? <BotonesPedido id={o.id} cliente={o.cliente} /> : <p className={o.estado === 'anulado' ? 'est no' : 'est'}>{o.estado === 'anulado' ? 'Pedido anulado' : 'Venta confirmada, stock descontado'}</p>}
    </article>
  );
}
export default async function Pagina({ searchParams }: PageProps<'/panel'>) {
  const q = await searchParams, tienda = await tiendaActual();
  const [prendas, pedidos, vendidas] = await Promise.all([catalogo(tienda, { todas: true }), traerPedidos(tienda), masVendidas(tienda)]);
  const nuevos = pedidos.filter((o) => o.estado === 'nuevo'), viejos = pedidos.filter((o) => o.estado !== 'nuevo');
  const poco = porAcabarse(prendas), p = prendas.find((x) => String(x.id) === q.prenda) ?? prendas[0]!, max = vendidas[0]?.unidades ?? 1;
  const fila = (e: (typeof poco)[number]) => (
    <li key={`${e.prenda}${e.color}${e.talla}`}><Link href={`/panel?prenda=${e.prenda}#stock`}>{e.nombre}, {COLORES[e.color].n.toLowerCase()}, {e.talla}</Link><b className={e.cantidad ? '' : 'cero'}>{e.cantidad ? (e.cantidad === 1 ? 'Queda 1' : `Quedan ${e.cantidad}`) : 'Agotada'}</b></li>
  );
  return (
    <main className="pan" id="contenido" tabIndex={-1}>
      <h1 className="full">{nuevos.length ? `Tienes ${nuevos.length} ${nuevos.length === 1 ? 'pedido' : 'pedidos'} por confirmar` : 'No hay pedidos por confirmar'}</h1>
      <section aria-labelledby="t-pedidos"><h2 id="t-pedidos">Pedidos</h2>
        {nuevos.length ? nuevos.map((o) => <Orden key={o.id} o={o} />) : <p className="vacio">Cuando alguien pida desde la tienda, aparece aquí.</p>}
        {viejos.length > 0 && <details><summary>Ver pedidos anteriores ({viejos.length})</summary>{viejos.map((o) => <Orden key={o.id} o={o} />)}</details>}
      </section>
      <div>
        <section className="av" aria-labelledby="t-poco"><h2 id="t-poco">Se está acabando</h2>
          {poco.length ? <ul>{poco.slice(0, 6).map(fila)}</ul> : <p className="vacio">Hay stock de sobra en todo.</p>}
          {poco.length > 6 && <details><summary>Ver {poco.length - 6} más</summary><ul>{poco.slice(6).map(fila)}</ul></details>}
        </section>
        <section className="ven" aria-labelledby="t-ven" style={{ marginTop: 36 }}><h2 id="t-ven">Lo que más salió en 30 días</h2>
          {vendidas.length ? <ul>{vendidas.map((v) => <li key={v.prenda}><span>{v.nombre}</span><b>{v.unidades} {v.unidades === 1 ? 'vendida' : 'vendidas'}</b><i style={{ '--v': `${(v.unidades / max) * 100}%` } as React.CSSProperties} /></li>)}</ul> : <p className="vacio">Todavía no hay ventas confirmadas.</p>}
        </section>
      </div>
      <section className="full" id="stock" aria-labelledby="t-stock">
        <div className="cabst"><h2 id="t-stock">Prendas y stock</h2><Link className="btn sec" href="/panel/prendas/nueva">Agregar prenda</Link></div>
        {q.guardada && <p className="guardado" role="status">«{p.nombre}» quedó guardada. Anota abajo cuántas tienes de cada talla.</p>}
        <div className="elige"><ElegirPrenda actual={p.id} prendas={prendas.map((x) => ({ id: x.id, texto: `${x.nombre} (${x.tipo.toLowerCase()}${x.visible ? '' : ', oculta'})` }))} /><Link className="lnk" href={`/panel/prendas/${p.id}`}>Editar {p.nombre}</Link></div>
        <TablaStock key={p.id} p={p} />
      </section>
    </main>
  );
}
