import Link from 'next/link';
import type { ReactNode } from 'react';
import { prendasEnVenta } from '@/lib/sesion';
import { Carro, Placa } from '@/ui/Carro';
import { Guardabarro, Rotulo } from '@/ui/letras';

export default async function Tienda({ children }: { children: ReactNode }) {
  return (
    <Carro prendas={await prendasEnVenta()}>
      <aside className="pronto" aria-label="Próximamente"><span><b>Próximamente,</b> mi propia marca de ropa</span></aside>
      <header><Link href="/" className="marca"><span className="vh">Esquina Bajo, ir al catálogo</span><Rotulo texto="Esquina Bajo" /></Link><Placa /></header>
      {children}
      <footer><Guardabarro /><Guardabarro espejo />
        <div className="creditos">
          <p className="idea">Una idea mía que pronto vas a poder usar</p>
          <p>Esquina Bajo va a ser mi propia marca de ropa urbana, con el arte de los micros de Cochabamba. Mientras la preparo, puedes recorrer la tienda completa: la pensé y la desarrollé yo.</p>
          <p>¿Quieres una así para tu negocio? <a href="https://mandragoradev.com">Escríbeme</a></p>
          <p><Link className="lnk" href="/panel">Panel de la tienda</Link></p>
          <p>© 2026 Esquina Bajo. Desarrollado por <a href="https://mandragoradev.com">MandragoraDev</a></p>
        </div>
      </footer>
    </Carro>
  );
}
