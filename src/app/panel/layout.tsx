import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { MODELO } from '@/lib/semilla';
import { tiendaActual } from '@/lib/sesion';
import { Rotulo } from '@/ui/letras';
import { EmpezarDeNuevo } from '@/ui/Panel';

export const metadata: Metadata = { title: 'Panel', robots: { index: false } };
export default async function Panel({ children }: { children: ReactNode }) {
  const propia = (await tiendaActual()) !== MODELO;
  return (
    <div id="panel">
      <header><Link href="/panel" className="marca"><span className="vh">Esquina Bajo, inicio del panel</span><Rotulo texto="Esquina Bajo" /></Link><Link className="lnk" href="/">Ver la tienda</Link></header>
      <aside className="demo" aria-label="Sobre esta copia de prueba"><p>{propia ? 'Esta copia de la tienda es solo tuya. Se borra sola a las 24 horas.' : 'Prueba lo que quieras: con tu primer cambio se crea una copia solo para ti.'}</p>{propia && <EmpezarDeNuevo />}</aside>
      {children}
    </div>
  );
}
