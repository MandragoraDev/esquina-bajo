import { notFound } from 'next/navigation';
import { tiendaActual } from '@/lib/sesion';
import { catalogo } from '@/lib/tienda';
import { FormPrenda } from '@/ui/FormPrenda';

export const metadata = { title: 'Editar prenda' };
export default async function Editar({ params }: PageProps<'/panel/prendas/[id]'>) {
  const { id } = await params, p = (await catalogo(await tiendaActual(), { todas: true })).find((x) => String(x.id) === id);
  if (!p) notFound();
  return <main className="form" id="contenido"><h1>Editar {p.nombre}</h1><FormPrenda p={p} /></main>;
}
