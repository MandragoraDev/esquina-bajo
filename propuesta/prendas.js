/* Catálogo de la maqueta. Las fotos ya vienen terminadas en fotos/ (se generan con ../fotos/imprimir.py). */
const COLORES = {
  blanco:{n:'Blanco',h:'#f6f6f4'}, negro:{n:'Negro',h:'#26262b'},
  rojo:{n:'Rojo',h:'#d9202c'}, azul:{n:'Azul',h:'#2347b5'}, verde:{n:'Verde',h:'#1c7a4c'}, gris:{n:'Gris',h:'#c3c5c8'}
};
/* a: estampado (ver arte.js) · h: de dónde viene · ancha: tiene versión horizontal */
const PRENDAS = [
 {"id":1,"n":"Esquina bajo","a":"micro","tipo":"Polera","pre":140,"col":["negro","blanco","azul","rojo"],"d":"El micro completo, con visor, tablitas de ruta y placa. Algodón peinado, corte recto.","h":"Los micros Dodge de los 70 y 80 todavía recorren Cochabamba. Cada dueño lo pinta a su gusto, y para bajarse basta avisar.","ancha":1},
 {"id":2,"n":"Chiru Chiru","a":"chiru","tipo":"Polera","pre":140,"col":["azul","negro","blanco","verde"],"d":"El ladrón de Oruro con su poncho, sus velas y su pajarito. Algodón peinado, corte recto.","h":"Cuenta la leyenda que robaba a los ricos para compartir y que era devoto de la Virgen del Socavón. Su apodo viene de un pajarito, o de su pelo de nido: nadie se pone de acuerdo."},
 {"id":3,"n":"Que suene la matraca","a":"quirquincho","tipo":"Canguro","pre":290,"col":["rojo","negro","blanco","azul"],"d":"Un quirquincho de fiesta montado en su manija. Algodón frisado, capucha doble.","h":"La matraca marca el paso de la morenada. Antes se hacía con el caparazón del quirquincho; hoy se copia en madera o lata, sin tocar al animal."},
 {"id":4,"n":"Valiente corazón","a":"corazon","tipo":"Polera","pre":130,"col":["blanco"],"d":"Corazón con alas y fuego, como en los costados del micro. Corte recto a la cintura.","h":"«Tu envidia es mi bendición» es una de las frases que los choferes mandan pintar atrás, para el que viene pegado."},
 {"id":5,"n":"El diablo paga pasaje","a":"diablo","tipo":"Canguro","pre":310,"col":["negro","rojo","blanco"],"d":"La careta va en toda la espalda. Algodón frisado, capucha doble.","h":"En la diablada de Oruro la careta lleva ojos saltones, dientes de espejo y víboras o sapos en la frente. Este, además, hace fila."},
 {"id":6,"n":"No me sigas","a":"golondrinas","tipo":"Polerón","pre":250,"col":["gris"],"d":"Dos golondrinas y una confesión. Cuello redondo, algodón frisado.","h":"Las golondrinas se pintan en los guardabarros. La frase completa sigue: «yo también estoy perdido»."},
 {"id":7,"n":"Línea E","a":"gorra","tipo":"Gorra","pre":95,"col":["blanco"],"d":"La letra de la línea en el escudo. Malla atrás, broche regulable.","h":"La letra gótica en el parabrisas avisa qué línea viene mucho antes que el letrero."},
 {"id":8,"n":"Voy por","a":"ruta","tipo":"Bolsa","pre":75,"col":["blanco"],"d":"Cinco paradas en rojo y azul. Lona gruesa, costura doble.","h":"Las tablitas de ruta alternan colores para que se lean desde la vereda, con el micro en movimiento.","ancha":1},
];
const TALLAS = t => (t==='Gorra'||t==='Bolsa') ? ['Única'] : ['S','M','L','XL'];
const foto = (p,c,v='') => `fotos/${p.id}-${c}${v}.webp`;

/* Letrero: cada línea se estira o se aprieta hasta llenar la tabla, como los pintados a mano */
function encajar(raiz=document,anima=false){
  raiz.querySelectorAll('.lin').forEach(s=>{
    const caja=s.parentElement.clientWidth-(parseFloat(getComputedStyle(s.parentElement).paddingLeft)*2); if(caja<=0)return;
    const viejo=s.style.fontStretch, tv=s.style.transform; s.style.transition='none'; s.style.transform='none';
    s.style.fontStretch='62%'; const a=s.offsetWidth; s.style.fontStretch='125%'; const b=s.offsetWidth;
    const v=Math.max(62,Math.min(125,62+(caja-a)/(b-a)*63)); s.style.fontStretch=v+'%'; const real=s.offsetWidth;
    if(anima&&viejo){s.style.fontStretch=viejo; s.style.transform=tv; s.offsetWidth; s.style.transition=''} s.style.fontStretch=v+'%'; s.style.transform=`scaleX(${(caja/real).toFixed(4)})`;
  });
}
