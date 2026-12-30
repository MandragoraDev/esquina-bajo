/* Crea las tablas y (re)carga la tienda modelo. No toca las copias de los visitantes. */
import { cerrar, transaccion } from '../src/lib/db.ts';
import { ESQUEMA } from '../src/lib/esquema.ts';
import { sembrar } from '../src/lib/semilla.ts';

export const preparar = () => transaccion(async (q) => { await q(ESQUEMA); await sembrar(q); });
if (import.meta.main) {
  process.env.DATABASE_URL = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL || ''; // para crear tablas, Neon pide la conexión directa
  if (process.env.DATABASE_URL) { await preparar(); await cerrar(); console.log('Base lista.'); }
  else console.warn('Falta DATABASE_URL: conecta la base de datos y vuelve a publicar.');
}
