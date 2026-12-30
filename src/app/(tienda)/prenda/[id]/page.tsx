import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { bs, foto } from '@/lib/catalogo';
import { prendasEnVenta } from '@/lib/sesion';
import { Ficha } from '@/ui/Ficha';

const buscar = async (id: string) => (await prendasEnVenta()).find((p) => String(p.id) === id);
export async function generateMetadata({ params }: PageProps<'/prenda/[id]'>): Promise<Metadata> {
  const p = await buscar((await params).id);
  if (!p) return { title: 'Prenda no encontrada' };
  const description = `${p.tipo}, ${bs(p.precio)}. ${p.descripcion}`;
  return { title: p.nombre, description, openGraph: { title: p.nombre, description, images: [foto(p.estampado, p.colores[0]!)] } };
}
export default async function Pagina({ params, searchParams }: PageProps<'/prenda/[id]'>) {
  const p = await buscar((await params).id), { color } = await searchParams;
  if (!p) notFound();
  return <Ficha key={p.id} p={p} inicial={p.colores.find((c) => c === color) ?? p.colores[0]!} />;
}
