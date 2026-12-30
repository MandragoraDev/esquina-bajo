/* npm run dev / npm run local: levanta la base local y encima la app. */
import { spawn } from 'node:child_process';
import { baseLocal } from './base-local.ts';

const base = await baseLocal('dev', 54330, true);
process.env.DATABASE_URL = base.url;
await (await import('./preparar.ts')).preparar();
const app = spawn(process.execPath, ['node_modules/next/dist/bin/next', process.argv[2] ?? 'dev', '-p', '4180'], { stdio: 'inherit', env: process.env });
let saliendo = false;
const salir = async (codigo = 0) => { if (saliendo) return; saliendo = true; app.kill(); await base.parar(); process.exit(codigo); };
app.on('exit', (c) => void salir(c ?? 0));
for (const s of ['SIGINT', 'SIGTERM'] as const) process.on(s, () => void salir());
