import Link from 'next/link';
import type { ReactNode } from 'react';
import { prendasEnVenta } from '@/lib/sesion';
import { Carro, Placa } from '@/ui/Carro';
import { Guardabarro, Rotulo } from '@/ui/letras';

export default async function Tienda({ children }: { children: ReactNode }) {
  return (
    <Carro prendas={await prendasEnVenta()}>
      <header><Link href="/" className="marca"><span className="vh">Esquina Bajo, ir al catálogo</span><Rotulo texto="Esquina Bajo" /></Link><Placa /></header>
      {children}
      <footer><Guardabarro /><Guardabarro espejo />
        <div className="creditos">
          <p><b>Esquina Bajo.</b> Ropa urbana con el arte de los micros de Cochabamba.</p>
          <p>© 2026 Esquina Bajo. Marca, dibujos y diseño propios. Todos los derechos reservados.</p>
          <p><Link className="lnk" href="/panel">Panel de la tienda</Link></p>
          <p>Desarrollado por <a href="https://mandragoradev.com">MandragoraDev</a></p>
        </div>
      </footer>
    </Carro>
  );
}
