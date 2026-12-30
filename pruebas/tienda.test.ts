import { afterAll, beforeAll, beforeEach, expect, inject, test } from 'vitest';
import { cantidadDe, type Color, type ItemCarro } from '../src/lib/catalogo.ts';
import { cerrar, consulta } from '../src/lib/db.ts';
import { MODELO } from '../src/lib/semilla.ts';
import * as t from '../src/lib/tienda.ts';

let a = '';
beforeAll(async () => { process.env.DATABASE_URL = inject('url'); await (await import('../scripts/preparar.ts')).preparar(); });
/* Conexiones ya abiertas: si no, los pedidos «a la vez» salen en fila y la prueba no prueba nada. */
beforeEach(async () => { await Promise.all(Array.from({ length: 8 }, () => consulta('select pg_sleep(0.03)'))); a = await t.copiarTienda(); });
afterAll(cerrar);

const hay = async (prenda: number, color: Color, talla: string, tienda = a) => cantidadDe((await t.catalogo(tienda, { todas: true })).find((p) => p.id === prenda)!, color, talla);
let n = 0;
const pedir = (items: ItemCarro[], clave = `k${++n}`) => t.crearPedido(a, { cliente: 'Lucía', entrega: 'recojo', clave, items });
const M: ItemCarro = { prenda: 1, color: 'negro', talla: 'M', cantidad: 1 };
const DATOS: t.DatosPrenda = { nombre: 'Nueva', precio: 100, descripcion: '', historia: '', estampado: 1, colores: ['negro'], visible: true };

test('el pedido no toca el stock; confirmar lo baja', async () => {
  const p = await pedir([{ ...M, cantidad: 2 }]);
  expect(await hay(1, 'negro', 'M')).toBe(2);
  await t.confirmarPedido(a, p.id);
  expect(await hay(1, 'negro', 'M')).toBe(0);
});
test('confirmar dos veces descuenta una sola', async () => {
  const p = await pedir([M]);
  await t.confirmarPedido(a, p.id); await t.confirmarPedido(a, p.id);
  expect(await hay(1, 'negro', 'M')).toBe(1);
});
test('diez confirmaciones a la vez del mismo pedido descuentan una sola', async () => {
  await t.moverStock(a, { ...M, cambio: 100 });
  for (let ronda = 1; ronda <= 5; ronda++) {
    const p = await pedir([M]);
    await Promise.all(Array.from({ length: 10 }, () => t.confirmarPedido(a, p.id)));
    expect(await hay(1, 'negro', 'M')).toBe(102 - ronda);
  }
});
test('seis pedidos distintos a la vez por dos unidades: solo dos pasan', async () => {
  const ps = []; for (let i = 0; i < 6; i++) ps.push(await pedir([M]));
  const r = await Promise.allSettled(ps.map((p) => t.confirmarPedido(a, p.id)));
  expect(r.filter((x) => x.status === 'fulfilled')).toHaveLength(2);
  expect(await hay(1, 'negro', 'M')).toBe(0);
});
test('pedidos cruzados a la vez no se traban entre sí', async () => {
  const x: ItemCarro = { prenda: 1, color: 'azul', talla: 'S', cantidad: 1 }, y: ItemCarro = { prenda: 5, color: 'negro', talla: 'S', cantidad: 1 };
  for (const i of [x, y]) await t.moverStock(a, { ...i, cambio: 20 });
  const [x0, y0] = [await hay(1, 'azul', 'S'), await hay(5, 'negro', 'S')];
  const ps = []; for (let i = 0; i < 10; i++) ps.push(await pedir(i % 2 ? [x, y] : [y, x]));
  await Promise.all(ps.map((p) => t.confirmarPedido(a, p.id)));
  expect([await hay(1, 'azul', 'S'), await hay(5, 'negro', 'S')]).toEqual([x0 - 10, y0 - 10]);
});
test('si una prenda no alcanza, no se descuenta ninguna', async () => {
  const p = await pedir([{ prenda: 1, color: 'negro', talla: 'M', cantidad: 1 }, { prenda: 3, color: 'rojo', talla: 'L', cantidad: 1 }]);
  await t.moverStock(a, { prenda: 3, color: 'rojo', talla: 'L', cambio: -1 });
  await expect(t.confirmarPedido(a, p.id)).rejects.toThrow('No alcanza');
  expect(await hay(1, 'negro', 'M')).toBe(2);
  expect((await t.pedidos(a)).find((o) => o.id === p.id)!.estado).toBe('nuevo');
});
test('anular no toca el stock y ya no se puede confirmar', async () => {
  const p = await pedir([M]);
  await t.anularPedido(a, p.id);
  await expect(t.confirmarPedido(a, p.id)).rejects.toThrow('anulado');
  expect(await hay(1, 'negro', 'M')).toBe(2);
});
test('una venta confirmada no se anula', async () => {
  const p = await pedir([M]); await t.confirmarPedido(a, p.id);
  await expect(t.anularPedido(a, p.id)).rejects.toThrow(t.Aviso);
});
test('confirmar y anular a la vez: gana uno y el stock cuadra', async () => {
  await t.moverStock(a, { ...M, cambio: 100 });
  let espero = 102;
  for (let ronda = 0; ronda < 6; ronda++) {
    const p = await pedir([M]), dos = [() => t.confirmarPedido(a, p.id), () => t.anularPedido(a, p.id)];
    await Promise.allSettled((ronda % 2 ? dos : dos.reverse()).map((f) => f()));
    if ((await t.pedidos(a)).find((o) => o.id === p.id)!.estado === 'confirmado') espero--;
    expect(await hay(1, 'negro', 'M')).toBe(espero);
  }
});
test('enviar dos veces el mismo pedido crea uno solo', async () => {
  const [x, y] = await Promise.all([pedir([M], 'doble'), pedir([M], 'doble')]);
  expect(x.id).toBe(y.id);
});
test('pedidos a la vez reciben números distintos', async () => {
  const ps = await Promise.all(Array.from({ length: 5 }, () => pedir([M])));
  expect(new Set(ps.map((p) => p.id)).size).toBe(5);
});
test('no deja pedir más de lo que hay, ni partido en dos líneas', async () => {
  await expect(pedir([{ ...M, cantidad: 3 }])).rejects.toThrow('Solo quedan 2');
  await expect(pedir([{ ...M, cantidad: 2 }, M])).rejects.toThrow('Solo quedan 2');
});
test('el total sale de la base', async () => { expect((await pedir([{ ...M, cantidad: 2 }])).total).toBe(280); });
test('cambiar el precio no cambia pedidos viejos', async () => {
  const p = await pedir([M]);
  await t.guardarPrenda(a, 1, { ...DATOS, precio: 999 });
  expect((await t.pedidos(a)).find((o) => o.id === p.id)!.total).toBe(140);
});
test('el stock nunca baja de cero', async () => {
  await expect(t.moverStock(a, { prenda: 1, color: 'negro', talla: 'M', cambio: -3 })).rejects.toThrow(t.Aviso);
  await expect(consulta("update existencias set cantidad = -1 where tienda = $1 and prenda = 1", [a])).rejects.toThrow();
});
test('cada visitante ve solo su copia', async () => {
  const b = await t.copiarTienda();
  const p = await pedir([M]); await t.confirmarPedido(a, p.id);
  expect([await hay(1, 'negro', 'M', b), await hay(1, 'negro', 'M', MODELO)]).toEqual([2, 2]);
  await expect(t.confirmarPedido(b, p.id)).rejects.toThrow('No encontramos');
});
test('las copias vencidas se borran con todo', async () => {
  await consulta("update tiendas set vence_en = now() - interval '1 minute' where id = $1", [a]);
  expect(await t.tiendaViva(a)).toBe(false);
  await t.copiarTienda();
  expect((await consulta('select 1 from existencias where tienda = $1', [a])).filas).toHaveLength(0);
  expect(await t.catalogo(MODELO)).toHaveLength(8);
});
test('prenda nueva empieza en cero, y oculta no se vende', async () => {
  const id = await t.guardarPrenda(a, null, DATOS);
  expect(await hay(id, 'negro', 'L')).toBe(0);
  await t.moverStock(a, { prenda: id, color: 'negro', talla: 'L', cambio: 5 });
  const i: ItemCarro = { prenda: id, color: 'negro', talla: 'L', cantidad: 1 };
  await pedir([i]);
  await t.guardarPrenda(a, id, { ...DATOS, visible: false });
  await expect(pedir([i])).rejects.toThrow('ya no está a la venta');
  expect((await t.catalogo(a)).some((p) => p.id === id)).toBe(false);
});
test('quitar un color y devolverlo conserva su stock', async () => {
  await t.guardarPrenda(a, 1, { ...DATOS, colores: ['blanco'] });
  await expect(pedir([M])).rejects.toThrow(t.Aviso);
  await t.guardarPrenda(a, 1, { ...DATOS, colores: ['negro', 'blanco'] });
  expect(await hay(1, 'negro', 'M')).toBe(2);
});
test('no acepta colores sin foto', async () => {
  await expect(t.guardarPrenda(a, null, { ...DATOS, estampado: 6, colores: ['rojo'] })).rejects.toThrow('color');
});
test('más vendidas cuenta solo ventas confirmadas del mes', async () => {
  const antes = (await t.masVendidas(a)).find((v) => v.prenda === 1)!.unidades;
  const p = await pedir([M]); await pedir([M]); await t.confirmarPedido(a, p.id);
  expect((await t.masVendidas(a)).find((v) => v.prenda === 1)!.unidades).toBe(antes + 1);
});
