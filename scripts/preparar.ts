/* Crea las tablas y (re)carga la tienda modelo. No toca las copias de los visitantes. */
import { cerrar, transaccion } from '../src/lib/db.ts';
import { ESQUEMA } from '../src/lib/esquema.ts';
import { sembrar } from '../src/lib/semilla.ts';

export const preparar = () => transaccion(async (q) => { await q(ESQUEMA); await sembrar(q); });
if (import.meta.main) { await preparar(); await cerrar(); console.log('Base lista.'); }
