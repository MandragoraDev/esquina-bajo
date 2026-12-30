/* Tienda modelo: la que ve todo visitante al entrar y de la que sale su copia. */
import { tallasDe, type Color, type Tipo } from './catalogo.ts';
import type { Consulta } from './db.ts';

export const MODELO = 'modelo';
type Fila = [id: number, nombre: string, tipo: Tipo, precio: number, colores: Color[], descripcion: string, historia: string];
const PRENDAS: Fila[] = [
  [1, 'Esquina bajo', 'Polera', 140, ['negro', 'blanco', 'azul', 'rojo'], 'El micro completo, con visor, tablitas de ruta y placa. Algodón peinado, corte recto.', 'Los micros Dodge de los 70 y 80 todavía recorren Cochabamba. Cada dueño lo pinta a su gusto, y para bajarse basta avisar.'],
  [2, 'Chiru Chiru', 'Polera', 140, ['azul', 'negro', 'blanco', 'verde'], 'El ladrón de Oruro con su poncho, sus velas y su pajarito. Algodón peinado, corte recto.', 'Cuenta la leyenda que robaba a los ricos para compartir y que era devoto de la Virgen del Socavón. Su apodo viene de un pajarito, o de su pelo de nido: nadie se pone de acuerdo.'],
  [3, 'Que suene la matraca', 'Canguro', 290, ['rojo', 'negro', 'blanco', 'azul'], 'Un quirquincho de fiesta montado en su manija. Algodón frisado, capucha doble.', 'La matraca acompaña el paso de la morenada. En esta, el quirquincho va completo y de fiesta: suena sin molestar al animal.'],
  [4, 'Valiente corazón', 'Polera', 130, ['blanco'], 'Corazón con alas y fuego, como en los costados del micro. Corte recto a la cintura.', '«Tu envidia es mi bendición» es una de las frases que los choferes mandan pintar atrás, para el que viene pegado.'],
  [5, 'El diablo paga pasaje', 'Canguro', 310, ['negro', 'rojo', 'blanco'], 'La careta va en toda la espalda. Algodón frisado, capucha doble.', 'En la diablada de Oruro la careta lleva ojos saltones, dientes de espejo y víboras o sapos en la frente. Este, además, hace fila.'],
  [6, 'No me sigas', 'Polerón', 250, ['gris'], 'Dos golondrinas y una confesión. Cuello redondo, algodón frisado.', 'Las golondrinas se pintan en los guardabarros. La frase completa sigue: «yo también estoy perdido».'],
  [7, 'Línea E', 'Gorra', 95, ['blanco'], 'La letra de la línea en el escudo. Malla atrás, broche regulable.', 'La letra gótica en el parabrisas avisa qué línea viene mucho antes que el letrero.'],
  [8, 'Voy por', 'Bolsa', 75, ['blanco'], 'Cinco paradas en rojo y azul. Lona gruesa, costura doble.', 'Las tablitas de ruta alternan colores para que se lean desde la vereda, con el micro en movimiento.'],
];
const FIJAS: Record<string, number> = { '1,negro,M': 2, '3,rojo,L': 1, '3,rojo,M': 4, '7,blanco,Única': 5 };
type L = [prenda: number, color: Color, talla: string, cantidad: number];
type P = [cliente: string, entrega: 'recojo' | 'envio', estado: 'nuevo' | 'confirmado' | 'anulado', horas: number, lineas: L[]];
const PEDIDOS: P[] = [
  ['Rodrigo A.', 'recojo', 'confirmado', 620, [[1, 'negro', 'L', 3], [2, 'azul', 'M', 1]]],
  ['Valeria C.', 'envio', 'confirmado', 585, [[3, 'rojo', 'S', 2]]],
  ['Mauricio T.', 'recojo', 'confirmado', 540, [[1, 'negro', 'M', 4], [8, 'blanco', 'Única', 2]]],
  ['Daniela Q.', 'envio', 'confirmado', 498, [[5, 'negro', 'L', 3]]],
  ['Jhonny P.', 'recojo', 'confirmado', 450, [[3, 'negro', 'M', 4], [1, 'blanco', 'M', 2]]],
  ['Carla S.', 'envio', 'confirmado', 402, [[2, 'negro', 'S', 3], [4, 'blanco', 'S', 1]]],
  ['Limber F.', 'recojo', 'confirmado', 351, [[1, 'rojo', 'L', 3], [5, 'rojo', 'M', 2]]],
  ['Noelia G.', 'envio', 'confirmado', 296, [[3, 'rojo', 'M', 3], [8, 'blanco', 'Única', 1]]],
  ['Sergio B.', 'recojo', 'anulado', 250, [[6, 'gris', 'XL', 1]]],
  ['Fabiola M.', 'recojo', 'confirmado', 204, [[1, 'negro', 'S', 4], [7, 'blanco', 'Única', 1]]],
  ['Edson V.', 'envio', 'confirmado', 148, [[5, 'negro', 'M', 3], [2, 'azul', 'L', 2]]],
  ['Lizeth R.', 'recojo', 'confirmado', 96, [[1, 'azul', 'M', 2], [3, 'azul', 'L', 2]]],
  ['Marco I.', 'envio', 'confirmado', 52, [[8, 'blanco', 'Única', 3], [6, 'gris', 'M', 1]]],
  ['Andrea V.', 'recojo', 'nuevo', 20, [[1, 'negro', 'M', 1]]],
  ['Diego M.', 'recojo', 'nuevo', 6, [[3, 'rojo', 'L', 1], [7, 'blanco', 'Única', 1]]],
  ['Camila R.', 'envio', 'nuevo', 1, [[1, 'negro', 'M', 2]]],
];

export async function sembrar(q: Consulta) {
  await q('delete from tiendas where id = $1', [MODELO]);
  await q('insert into tiendas (id) values ($1)', [MODELO]);
  for (const [id, nombre, tipo, precio, colores, descripcion, historia] of PRENDAS) {
    await q('insert into prendas (tienda, id, nombre, tipo, precio, colores, descripcion, historia, estampado) values ($1,$2,$3,$4,$5,$6,$7,$8,$2)', [MODELO, id, nombre, tipo, precio, colores, descripcion, historia]);
    for (const [ci, color] of colores.entries()) for (const [ti, talla] of tallasDe(tipo).entries()) {
      const cantidad = FIJAS[`${id},${color},${talla}`] ?? [4, 6, 2, 1, 5, 0, 3, 7][(id * 3 + ci * 5 + ti * 2) % 8]!;
      await q('insert into existencias values ($1,$2,$3,$4,$5)', [MODELO, id, color, talla, cantidad]);
    }
  }
  for (const [i, [cliente, entrega, estado, horas, lineas]] of PEDIDOS.entries()) {
    const n = 1028 + i, de = (p: number) => PRENDAS.find((x) => x[0] === p)!;
    const total = lineas.reduce((s, l) => s + de(l[0])[3] * l[3], 0);
    await q(`insert into pedidos (tienda, id, cliente, entrega, estado, total, creado_en, resuelto_en)
      values ($1,$2,$3,$4,$5,$6, now() - $7::int * interval '1 hour', case when $5 = 'nuevo' then null else now() - $7::int * interval '1 hour' end)`, [MODELO, n, cliente, entrega, estado, total, horas]);
    for (const [k, [prenda, color, talla, cantidad]] of lineas.entries()) {
      const p = de(prenda);
      await q('insert into pedido_lineas values ($1,$2,$3,$4,$5,$6,$4,$7,$8,$9,$10)', [MODELO, n, k + 1, prenda, p[1], p[2], color, talla, cantidad, p[3]]);
    }
  }
}
