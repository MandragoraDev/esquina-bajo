import pg from 'pg';

export type Consulta = <T extends pg.QueryResultRow = pg.QueryResultRow>(sql: string, datos?: unknown[]) => Promise<{ filas: T[]; tocadas: number }>;

const global_ = globalThis as { esquinaPool?: pg.Pool };
function pool() {
  if (!global_.esquinaPool) {
    if (!process.env.DATABASE_URL) throw new Error('Falta DATABASE_URL');
    const p = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 8, idleTimeoutMillis: 10_000, connectionTimeoutMillis: 10_000 });
    p.on('error', (e) => console.error('Conexión perdida con la base', e.message));
    global_.esquinaPool = p;
  }
  return global_.esquinaPool;
}
const envolver = (c: { query: pg.Pool['query'] }): Consulta => async (sql, datos) => {
  const r = await c.query(sql, datos as unknown[]);
  return { filas: r.rows, tocadas: r.rowCount ?? 0 };
};

export const consulta: Consulta = (sql, datos) => envolver(pool())(sql, datos);

/* Todo o nada: si algo falla dentro, no queda ningún cambio. */
export async function transaccion<T>(hacer: (q: Consulta) => Promise<T>): Promise<T> {
  const c = await pool().connect();
  try {
    await c.query('begin');
    const r = await hacer(envolver(c));
    await c.query('commit');
    return r;
  } catch (e) {
    await c.query('rollback').catch(() => {});
    throw e;
  } finally {
    c.release();
  }
}
export const cerrar = async () => { await global_.esquinaPool?.end(); global_.esquinaPool = undefined; };
