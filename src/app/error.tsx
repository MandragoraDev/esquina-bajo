'use client';
export default function Fallo({ reset }: { reset: () => void }) {
  return <main className="suelta" id="contenido"><h1>No pudimos cargar la página</h1><p>Revisa tu conexión y prueba otra vez. Tu pedido sigue guardado en este dispositivo.</p><button className="btn" onClick={() => { reset(); location.reload(); }}>Probar otra vez</button></main>;
}
