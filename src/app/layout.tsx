import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import type { ReactNode } from 'react';
import { Definiciones } from '@/ui/letras';
import './estilos.css';

const archivo = localFont({ src: '../fuentes/archivo-latin-wdth-normal.woff2', variable: '--archivo', weight: '100 900', declarations: [{ prop: 'font-stretch', value: '62% 125%' }] });
const holtwood = localFont({ src: '../fuentes/holtwood-one-sc-latin-400-normal.woff2', variable: '--holtwood', weight: '400' });
const oleo = localFont({ src: '../fuentes/oleo-script-latin-700-normal.woff2', variable: '--oleo', weight: '700' });
const grenze = localFont({ src: '../fuentes/grenze-gotisch-latin-900-normal.woff2', variable: '--grenze', weight: '900', preload: false });

const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const sitio = process.env.NEXT_PUBLIC_SITIO ?? (vercel ? `https://${vercel}` : 'http://localhost:4180');
const descripcion = 'Ropa urbana hecha en Cochabamba, con el arte de los micros antiguos. Elige tu talla y color y pide por WhatsApp.';
export const metadata: Metadata = {
  metadataBase: new URL(sitio),
  title: { default: 'Esquina Bajo, ropa que también habla', template: '%s, Esquina Bajo' },
  description: descripcion,
  openGraph: { type: 'website', locale: 'es_BO', siteName: 'Esquina Bajo', description: descripcion },
};
export const viewport: Viewport = { themeColor: '#86101c' };

export default function Raiz({ children }: { children: ReactNode }) {
  return (
    <html lang="es-BO" className={`${archivo.variable} ${holtwood.variable} ${oleo.variable} ${grenze.variable}`}>
      <body>
        <a className="saltar" href="#contenido">Ir al contenido</a>
        <Definiciones />
        {children}
      </body>
    </html>
  );
}
