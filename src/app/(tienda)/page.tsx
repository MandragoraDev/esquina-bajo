import { esColor, TALLAS, TIPOS } from '@/lib/catalogo';
import { prendasEnVenta } from '@/lib/sesion';
import { Catalogo } from '@/ui/Catalogo';
import { Micro } from '@/ui/letras';

export default async function Pagina({ searchParams }: PageProps<'/'>) {
  const q = await searchParams, uno = (k: string) => (typeof q[k] === 'string' ? q[k] : '');
  const inicial = { tipo: Object.hasOwn(TIPOS, uno('tipo')) ? uno('tipo') : '', talla: (TALLAS as readonly string[]).includes(uno('talla')) ? uno('talla') : '', color: esColor(uno('color')) ? uno('color') : '' };
  return <Catalogo prendas={await prendasEnVenta()} inicial={inicial} micro={<Micro />} />;
}
