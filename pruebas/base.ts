import type { TestProject } from 'vitest/node';
import { baseLocal } from '../scripts/base-local.ts';

export default async function (p: TestProject) {
  const base = await baseLocal('pruebas', 54331, false);
  p.provide('url', base.url);
  return base.parar;
}
declare module 'vitest' { export interface ProvidedContext { url: string } }
