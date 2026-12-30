/* Postgres de verdad en la computadora, sin instalar nada aparte. Los datos quedan en .datos/ */
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import EmbeddedPostgres from 'embedded-postgres';

export async function baseLocal(carpeta: string, port: number, persistent: boolean) {
  const databaseDir = resolve('.datos', carpeta);
  const pg = new EmbeddedPostgres({ databaseDir, port, user: 'postgres', password: 'local', persistent, autoRehydrateSymlinks: true,
    initdbFlags: ['--encoding=UTF8', '--locale=C'], onLog: () => {}, onError: (e: unknown) => { if (process.env.VER_BASE) console.error(e); } });
  const nueva = !existsSync(resolve(databaseDir, 'PG_VERSION'));
  if (nueva) await pg.initialise();
  await pg.start();
  if (nueva) await pg.createDatabase('esquina');
  return { url: `postgres://postgres:local@127.0.0.1:${port}/esquina`, parar: () => pg.stop() };
}
