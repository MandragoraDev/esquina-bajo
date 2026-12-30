import { cookies } from 'next/headers';
import { cache } from 'react';
import { MODELO } from './semilla.ts';
import { catalogo, copiarTienda, tiendaViva } from './tienda.ts';

const GALLETA = 'tienda';
/* Para mirar: la copia del visitante, o la tienda modelo si todavía no cambió nada. */
export const tiendaActual = cache(async () => {
  const id = (await cookies()).get(GALLETA)?.value;
  return (await tiendaViva(id)) ? id! : MODELO;
});
/* Para cambiar algo: la primera vez se crea la copia. Solo desde acciones. */
export async function tiendaPropia() {
  const c = await cookies(), id = c.get(GALLETA)?.value;
  if (await tiendaViva(id)) return id!;
  const nueva = await copiarTienda();
  c.set(GALLETA, nueva, { httpOnly: true, sameSite: 'lax', secure: !!process.env.VERCEL, path: '/', maxAge: 60 * 60 * 24 });
  return nueva;
}
export const olvidarTienda = async () => (await cookies()).delete(GALLETA);
export const prendasEnVenta = cache(async () => catalogo(await tiendaActual()));
