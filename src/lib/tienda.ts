/* Reglas de la tienda. Todo el stock se mueve por aquí; las pantallas solo llaman a estas funciones.
   La parte 2 (vendedor con IA) puede usar catalogo() y crearPedido() tal como están. */
import { detalle, estampadoDe, POCO, tallasDe, type Color, type Entrega, type Existencia, type ItemCarro, type Linea, type Pedido, type Prenda, type Tipo } from './catalogo.ts';
import { consulta, transaccion, type Consulta } from './db.ts';
import { MODELO } from './semilla.ts';

export class Aviso extends Error {} // mensaje pensado para mostrarse a la persona
const HORAS = 24, MAX_TIENDAS = 3000, MAX_PEDIDOS = 200, MAX_PRENDAS = 40;

/* ── Copias por visitante ── */
export async function tiendaViva(id: string | undefined) {
  if (!id || id === MODELO) return false;
  return (await consulta('select 1 from tiendas where id = $1 and vence_en > now()', [id])).filas.length > 0;
}
export async function copiarTienda() {
  const id = crypto.randomUUID();
  await consulta(`delete from tiendas where vence_en < now() or id in (select id from tiendas where vence_en is not null order by creada_en desc offset ${MAX_TIENDAS})`);
  await transaccion(async (q) => {
    await q(`insert into tiendas (id, vence_en) values ($1, now() + interval '${HORAS} hours')`, [id]);
    await q('insert into prendas select $1, id, nombre, tipo, precio, descripcion, historia, estampado, colores, visible from prendas where tienda = $2', [id, MODELO]);
    await q('insert into existencias select $1, prenda, color, talla, cantidad from existencias where tienda = $2', [id, MODELO]);
    await q('insert into pedidos select $1, id, clave, cliente, entrega, estado, total, creado_en, resuelto_en from pedidos where tienda = $2', [id, MODELO]);
    await q('insert into pedido_lineas select $1, pedido, linea, prenda, nombre, tipo, estampado, color, talla, cantidad, precio from pedido_lineas where tienda = $2', [id, MODELO]);
  });
  return id;
}
export const borrarTienda = async (id: string) => { if (id !== MODELO) await consulta('delete from tiendas where id = $1', [id]); };

/* ── Lectura ── */
export async function catalogo(tienda: string, { todas = false } = {}): Promise<Prenda[]> {
  const { filas } = await consulta<Prenda>(`select p.id, p.nombre, p.tipo, p.precio, p.descripcion, p.historia, p.estampado, p.colores, p.visible,
      coalesce((select json_agg(json_build_object('color', e.color, 'talla', e.talla, 'cantidad', e.cantidad))
        from existencias e where e.tienda = p.tienda and e.prenda = p.id and e.color = any(p.colores)), '[]') as existencias
    from prendas p where p.tienda = $1 ${todas ? '' : 'and p.visible'} order by p.id`, [tienda]);
  return filas;
}
export async function pedidos(tienda: string): Promise<Pedido[]> {
  const { filas } = await consulta<Pedido>(`select o.id, o.cliente, o.entrega, o.estado, o.total, o.creado_en as creado,
      (select json_agg(json_build_object('prenda', l.prenda, 'nombre', l.nombre, 'tipo', l.tipo, 'estampado', l.estampado, 'color', l.color, 'talla', l.talla, 'cantidad', l.cantidad, 'precio', l.precio) order by l.linea)
        from pedido_lineas l where l.tienda = o.tienda and l.pedido = o.id) as lineas
    from pedidos o where o.tienda = $1 order by o.estado = 'nuevo' desc, o.id desc`, [tienda]);
  return filas.map((p) => ({ ...p, creado: new Date(p.creado).toISOString() }));
}
export type Vendida = { prenda: number; nombre: string; unidades: number };
export async function masVendidas(tienda: string): Promise<Vendida[]> {
  return (await consulta<Vendida>(`select l.prenda, coalesce(max(p.nombre), max(l.nombre)) as nombre, sum(l.cantidad)::int as unidades
    from pedido_lineas l join pedidos o on o.tienda = l.tienda and o.id = l.pedido
    left join prendas p on p.tienda = l.tienda and p.id = l.prenda
    where l.tienda = $1 and o.estado = 'confirmado' and o.resuelto_en > now() - interval '30 days'
    group by l.prenda order by unidades desc, l.prenda limit 5`, [tienda])).filas;
}
export const porAcabarse = (prendas: Prenda[]) =>
  prendas.filter((p) => p.visible).flatMap((p) => p.existencias.filter((e) => e.cantidad <= POCO).map((e) => ({ prenda: p.id, nombre: p.nombre, ...e })))
    .sort((a, b) => a.cantidad - b.cantidad || a.prenda - b.prenda);

/* ── Pedidos ── */
/* Un pedido nuevo NO toca el stock. `clave` identifica el intento: repetirlo devuelve el mismo pedido. */
export async function crearPedido(tienda: string, datos: { cliente: string; entrega: Entrega; clave: string; items: ItemCarro[] }): Promise<Pedido> {
  const juntos = new Map<string, ItemCarro>();
  for (const i of datos.items) {
    const k = `${i.prenda}|${i.color}|${i.talla}`, ya = juntos.get(k);
    juntos.set(k, { ...i, cantidad: i.cantidad + (ya?.cantidad ?? 0) });
  }
  if (!juntos.size) throw new Aviso('Tu pedido está vacío.');
  const id = await transaccion(async (q) => {
    await q('select 1 from tiendas where id = $1 for update', [tienda]); // un número de pedido a la vez
    const previo = (await q<{ id: number }>('select id from pedidos where tienda = $1 and clave = $2', [tienda, datos.clave])).filas[0];
    if (previo) return previo.id;
    const { n, cuantos } = (await q<{ n: number; cuantos: number }>('select coalesce(max(id), 1000) + 1 as n, count(*)::int as cuantos from pedidos where tienda = $1', [tienda])).filas[0]!;
    if (cuantos >= MAX_PEDIDOS) throw new Aviso('Esta copia de la tienda ya tiene muchos pedidos. Empieza de nuevo desde el panel.');
    const lineas: Linea[] = [];
    for (const i of juntos.values()) {
      const p = (await q<Omit<Linea, 'prenda' | 'color' | 'talla' | 'cantidad'> & { hay: number }>(`select p.nombre, p.tipo, p.estampado, p.precio, e.cantidad as hay
        from prendas p join existencias e on e.tienda = p.tienda and e.prenda = p.id and e.color = $3 and e.talla = $4
        where p.tienda = $1 and p.id = $2 and p.visible and $3 = any(p.colores)`, [tienda, i.prenda, i.color, i.talla])).filas[0];
      if (!p) throw new Aviso('Una prenda de tu pedido ya no está a la venta. Quítala para continuar.');
      if (p.hay < i.cantidad) throw new Aviso(`${p.hay ? `Solo ${p.hay === 1 ? 'queda 1' : `quedan ${p.hay}`}` : 'Ya no queda'} de ${detalle({ nombre: p.nombre, color: i.color, talla: i.talla })}. Ajusta tu pedido.`);
      lineas.push({ prenda: i.prenda, nombre: p.nombre, tipo: p.tipo, estampado: p.estampado, color: i.color, talla: i.talla, cantidad: i.cantidad, precio: p.precio });
    }
    await q('insert into pedidos (tienda, id, clave, cliente, entrega, total) values ($1,$2,$3,$4,$5,$6)', [tienda, n, datos.clave, datos.cliente, datos.entrega, lineas.reduce((s, l) => s + l.precio * l.cantidad, 0)]);
    for (const [k, l] of lineas.entries()) await q('insert into pedido_lineas values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)', [tienda, n, k + 1, l.prenda, l.nombre, l.tipo, l.estampado, l.color, l.talla, l.cantidad, l.precio]);
    return n;
  });
  return (await pedidos(tienda)).find((p) => p.id === id)!;
}

/* Bloquea el pedido mientras lo revisa: si llegan dos confirmaciones juntas, la segunda espera y ya no lo encuentra nuevo. */
async function tomarNuevo(q: Consulta, tienda: string, id: number) {
  const o = (await q<{ estado: string }>('select estado from pedidos where tienda = $1 and id = $2 for update', [tienda, id])).filas[0];
  if (!o) throw new Aviso('No encontramos ese pedido.');
  return o.estado;
}
export async function confirmarPedido(tienda: string, id: number) {
  await transaccion(async (q) => {
    const estado = await tomarNuevo(q, tienda, id);
    if (estado === 'confirmado') return; // ya se descontó una vez
    if (estado === 'anulado') throw new Aviso('Ese pedido ya estaba anulado.');
    const { filas } = await q<Linea>('select prenda, nombre, color, talla, cantidad from pedido_lineas where tienda = $1 and pedido = $2 order by prenda, color, talla', [tienda, id]);
    for (const l of filas) {
      const { tocadas } = await q('update existencias set cantidad = cantidad - $5 where tienda = $1 and prenda = $2 and color = $3 and talla = $4 and cantidad >= $5', [tienda, l.prenda, l.color, l.talla, l.cantidad]);
      if (!tocadas) {
        const hay = (await q<Existencia>('select cantidad from existencias where tienda = $1 and prenda = $2 and color = $3 and talla = $4', [tienda, l.prenda, l.color, l.talla])).filas[0]?.cantidad ?? 0;
        throw new Aviso(`No alcanza: piden ${l.cantidad} y ${hay ? `solo ${hay === 1 ? 'queda 1' : `quedan ${hay}`}` : 'no queda ninguna'} de ${detalle(l)}. Suma stock o anula el pedido.`);
      }
    }
    await q("update pedidos set estado = 'confirmado', resuelto_en = now() where tienda = $1 and id = $2", [tienda, id]);
  });
}
export async function anularPedido(tienda: string, id: number) {
  await transaccion(async (q) => {
    const estado = await tomarNuevo(q, tienda, id);
    if (estado === 'confirmado') throw new Aviso('Esa venta ya está confirmada.');
    if (estado === 'nuevo') await q("update pedidos set estado = 'anulado', resuelto_en = now() where tienda = $1 and id = $2", [tienda, id]);
  });
}

/* ── Prendas y stock ── */
/* Se suma o resta sobre lo que haya en la base, así una venta en el mismo momento no se pierde. */
export async function moverStock(tienda: string, d: { prenda: number; color: Color; talla: string; cambio: number }) {
  const { tocadas } = await consulta('update existencias set cantidad = cantidad + $5 where tienda = $1 and prenda = $2 and color = $3 and talla = $4 and cantidad + $5 between 0 and 9999', [tienda, d.prenda, d.color, d.talla, d.cambio]);
  if (!tocadas) throw new Aviso('El stock cambió mientras lo editabas. Revisa la cantidad y prueba otra vez.');
}
export type DatosPrenda = { nombre: string; precio: number; descripcion: string; historia: string; estampado: number; colores: Color[]; visible: boolean };
export async function guardarPrenda(tienda: string, id: number | null, d: DatosPrenda): Promise<number> {
  return transaccion(async (q) => {
    await q('select 1 from tiendas where id = $1 for update', [tienda]);
    let estampado = d.estampado;
    if (id !== null) {
      const ya = (await q<{ estampado: number }>('select estampado from prendas where tienda = $1 and id = $2', [tienda, id])).filas[0];
      if (!ya) throw new Aviso('No encontramos esa prenda.');
      estampado = ya.estampado; // la foto define el tipo y las tallas: no cambia después de crear
    }
    const e = estampadoDe(estampado);
    if (!e) throw new Aviso('Elige una foto.');
    const colores = e.colores.filter((c) => d.colores.includes(c));
    if (!colores.length) throw new Aviso('Elige al menos un color.');
    let n = id;
    if (n === null) {
      const r = (await q<{ n: number; cuantas: number }>('select coalesce(max(id), 0) + 1 as n, count(*)::int as cuantas from prendas where tienda = $1', [tienda])).filas[0]!;
      if (r.cuantas >= MAX_PRENDAS) throw new Aviso(`Esta demo llega hasta ${MAX_PRENDAS} prendas.`);
      n = r.n;
      await q('insert into prendas (tienda, id, nombre, tipo, precio, descripcion, historia, estampado, colores, visible) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)', [tienda, n, d.nombre, e.tipo satisfies Tipo, d.precio, d.descripcion, d.historia, estampado, colores, d.visible]);
    } else {
      await q('update prendas set nombre = $3, precio = $4, descripcion = $5, historia = $6, colores = $7, visible = $8 where tienda = $1 and id = $2', [tienda, n, d.nombre, d.precio, d.descripcion, d.historia, colores, d.visible]);
    }
    /* Color nuevo: empieza en cero. Color quitado: su stock se conserva por si vuelve. */
    await q('insert into existencias select $1, $2, c, t, 0 from unnest($3::text[]) c cross join unnest($4::text[]) t on conflict do nothing', [tienda, n, colores, tallasDe(e.tipo)]);
    return n;
  });
}
