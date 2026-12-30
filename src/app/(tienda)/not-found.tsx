import Link from 'next/link';
export default function NoEsta() {
  return <main className="suelta" id="contenido"><h1>Esa prenda ya no está</h1><p>Puede que la hayan quitado de la venta o que el enlace esté mal escrito.</p><Link className="btn" href="/">Ver las prendas</Link></main>;
}
