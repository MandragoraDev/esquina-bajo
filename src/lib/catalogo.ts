/* Datos fijos de la marca: colores, tipos y estampados disponibles. Sirve en el servidor y en el navegador. */
export const COLORES = {
  negro: { n: 'Negro', h: '#26262b' },
  blanco: { n: 'Blanco', h: '#f6f6f4' },
  rojo: { n: 'Rojo', h: '#d9202c' },
  azul: { n: 'Azul', h: '#2347b5' },
  verde: { n: 'Verde', h: '#1c7a4c' },
  gris: { n: 'Gris', h: '#c3c5c8' },
} as const;
export type Color = keyof typeof COLORES;
export const esColor = (c: string): c is Color => Object.hasOwn(COLORES, c);

export const TIPOS = { Polera: 'Poleras', Canguro: 'Canguros', 'Polerón': 'Polerones', Gorra: 'Gorras', Bolsa: 'Bolsas' } as const;
export type Tipo = keyof typeof TIPOS;
export const TALLAS = ['S', 'M', 'L', 'XL', 'Única'] as const;
export const tallasDe = (tipo: string): string[] => (tipo === 'Gorra' || tipo === 'Bolsa' ? ['Única'] : ['S', 'M', 'L', 'XL']);
export const POCO = 2; // con esta cantidad o menos, avisa que se acaba

/* Cada estampado tiene su foto lista en public/fotos/<id>-<color>.webp */
export type Estampado = { id: number; nombre: string; tipo: Tipo; colores: Color[]; ancha?: boolean };
export const ESTAMPADOS: Estampado[] = [
  { id: 1, nombre: 'Micro Dodge', tipo: 'Polera', colores: ['negro', 'blanco', 'azul', 'rojo'], ancha: true },
  { id: 2, nombre: 'Chiru Chiru', tipo: 'Polera', colores: ['azul', 'negro', 'blanco', 'verde'] },
  { id: 3, nombre: 'Quirquincho matraca', tipo: 'Canguro', colores: ['rojo', 'negro', 'blanco', 'azul'] },
  { id: 4, nombre: 'Corazón con alas', tipo: 'Polera', colores: ['blanco'] },
  { id: 5, nombre: 'Careta de diablada', tipo: 'Canguro', colores: ['negro', 'rojo', 'blanco'] },
  { id: 6, nombre: 'Golondrinas', tipo: 'Polerón', colores: ['gris'] },
  { id: 7, nombre: 'Escudo de la línea', tipo: 'Gorra', colores: ['blanco'] },
  { id: 8, nombre: 'Tablitas de ruta', tipo: 'Bolsa', colores: ['blanco'], ancha: true },
];
export const estampadoDe = (id: number) => ESTAMPADOS.find((e) => e.id === id);
export const foto = (estampado: number, color: string, version: '' | '-mini' | '-ancha' = '') => `/fotos/${estampado}-${color}${version}.webp`;

export type Existencia = { color: Color; talla: string; cantidad: number };
export type Prenda = {
  id: number; nombre: string; tipo: Tipo; precio: number; descripcion: string; historia: string;
  estampado: number; colores: Color[]; visible: boolean; existencias: Existencia[];
};
export type Linea = { prenda: number; nombre: string; tipo: string; estampado: number; color: Color; talla: string; cantidad: number; precio: number };
export type Entrega = 'recojo' | 'envio';
export type Pedido = { id: number; cliente: string; entrega: Entrega; estado: 'nuevo' | 'confirmado' | 'anulado'; total: number; creado: string; lineas: Linea[] };
/* Lo que manda el navegador: nunca precios, esos los pone el servidor. */
export type ItemCarro = { prenda: number; color: Color; talla: string; cantidad: number };

export const bs = (n: number) => 'Bs ' + n.toLocaleString('es-BO');
export const cantidadDe = (p: Prenda, color: string, talla: string) => p.existencias.find((e) => e.color === color && e.talla === talla)?.cantidad ?? 0;
export const detalle = (l: { nombre: string; color: Color; talla: string }) => `${l.nombre}, ${COLORES[l.color].n.toLowerCase()}, talla ${l.talla.toLowerCase() === 'única' ? 'única' : l.talla}`;

export function mensajeWhatsApp(p: Pedido) {
  return `Hola, quiero hacer este pedido (n.º ${p.id}):\n\n${p.lineas.map((l) => `${l.cantidad} × ${l.tipo} «${l.nombre}», ${COLORES[l.color].n.toLowerCase()}, talla ${l.talla.toLowerCase() === 'única' ? 'única' : l.talla}: ${bs(l.precio * l.cantidad)}`).join('\n')}\n\nTotal: ${bs(p.total)}\nEntrega: ${p.entrega === 'envio' ? 'a domicilio' : 'paso a recoger'}\nNombre: ${p.cliente}`;
}
