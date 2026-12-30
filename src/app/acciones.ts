'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { COLORES, TALLAS, type Color, type Pedido } from '@/lib/catalogo';
import { MODELO } from '@/lib/semilla';
import { olvidarTienda, tiendaActual, tiendaPropia } from '@/lib/sesion';
import * as t from '@/lib/tienda';

export type Resultado<T = null> = { ok: true; dato: T } | { ok: false; error: string };
const color = z.enum(Object.keys(COLORES) as [Color, ...Color[]]), id = z.number().int().positive();
const variante = { prenda: id, color, talla: z.enum(TALLAS) };

async function hacer<T>(f: (tienda: string) => Promise<T>): Promise<Resultado<T>> {
  try {
    const dato = await f(await tiendaPropia());
    return { ok: true, dato };
  } catch (e) {
    if (e instanceof t.Aviso) return { ok: false, error: e.message };
    if (e instanceof z.ZodError) return { ok: false, error: e.issues[0]?.message ?? 'Revisa los datos.' };
    console.error(e);
    return { ok: false, error: 'No se pudo guardar. Revisa tu conexión y prueba otra vez.' };
  } finally {
    revalidatePath('/', 'layout');
  }
}
const Pedir = z.object({
  cliente: z.string().trim().min(1, 'Escribe tu nombre para saber de quién es el pedido.').max(40, 'Tu nombre es muy largo.'),
  entrega: z.enum(['recojo', 'envio']), clave: z.uuid(),
  items: z.array(z.object({ ...variante, cantidad: z.number().int().min(1).max(99) })).min(1, 'Tu pedido está vacío.').max(30),
});
export async function pedir(datos: unknown): Promise<Resultado<Pedido>> { return hacer((tienda) => t.crearPedido(tienda, Pedir.parse(datos))); }
export async function confirmar(pedido: number) { return hacer(async (tienda) => { await t.confirmarPedido(tienda, id.parse(pedido)); return null; }); }
export async function anular(pedido: number) { return hacer(async (tienda) => { await t.anularPedido(tienda, id.parse(pedido)); return null; }); }

const Mover = z.object({ ...variante, cambio: z.number().int().min(-9999).max(9999) });
export async function moverStock(datos: unknown) { return hacer(async (tienda) => { await t.moverStock(tienda, Mover.parse(datos)); return null; }); }

const Prenda = z.object({
  nombre: z.string().trim().min(2, 'Ponle un nombre a la prenda.').max(28, 'El nombre puede tener hasta 28 letras, para que entre en el letrero.'),
  precio: z.coerce.number('Escribe el precio en números.').int('Escribe el precio en bolivianos, sin centavos.').min(1, 'Escribe el precio.').max(9999, 'El precio más alto es Bs 9999.'),
  descripcion: z.string().trim().max(200, 'La descripción puede tener hasta 200 letras.'),
  historia: z.string().trim().max(300, 'La historia puede tener hasta 300 letras.'),
  estampado: z.coerce.number('Elige una foto.').int(), colores: z.array(color).min(1, 'Elige al menos un color.'), visible: z.boolean(),
});
export async function guardarPrenda(prenda: number | null, _: string | null, f: FormData): Promise<string | null> {
  const r = await hacer((tienda) => t.guardarPrenda(tienda, prenda === null ? null : id.parse(prenda), Prenda.parse({
    nombre: f.get('nombre'), precio: f.get('precio') || undefined, descripcion: f.get('descripcion') ?? '', historia: f.get('historia') ?? '',
    estampado: f.get('estampado') ?? undefined, colores: f.getAll('colores'), visible: f.get('visible') === 'on' })));
  if (!r.ok) return r.error;
  redirect(`/panel?prenda=${r.dato}&guardada=1#stock`);
}
export async function empezarDeNuevo() {
  const actual = await tiendaActual();
  if (actual !== MODELO) await t.borrarTienda(actual);
  await olvidarTienda();
  revalidatePath('/', 'layout');
  redirect('/panel');
}
