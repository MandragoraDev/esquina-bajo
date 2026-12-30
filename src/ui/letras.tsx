/* Letras de visor y dibujos del micro. */
import { DEFS, GOLON, MICRO } from './dibujos';

const partir = (t: string) => {
  const p = t.toLocaleUpperCase('es').split(/\s+/).filter(Boolean);
  if (p.length < 2 || p.join(' ').length <= 13) return [p.join(' ')];
  const opciones = p.slice(1).map((_, i) => [p.slice(0, i + 1).join(' '), p.slice(i + 1).join(' ')]);
  return opciones.reduce((a, b) => (Math.max(...b.map((x) => x.length)) < Math.max(...a.map((x) => x.length)) ? b : a));
};
function Visor({ t, y, s, w }: { t: string; y: number; s: number; w: number }) {
  const pr = 13, ancho = Math.min(w, t.length * s * 0.95), c = { textLength: ancho, lengthAdjust: 'spacingAndGlyphs' as const };
  return (
    <g transform={`translate(500 ${y}) scale(1 ${Math.min(1.75, 150 / s)})`} className="visor-l" fontSize={s} textAnchor="middle">
      <text {...c} x={pr * 0.55} y={pr * 0.55} fill="#1a0d18" stroke="#1a0d18" strokeWidth={pr * 2.2} strokeLinejoin="round">{t}</text>
      {Array.from({ length: pr }, (_, i) => <text {...c} key={i} x={pr - i} y={pr - i} fill="#86101c">{t}</text>)}
      <text {...c} x={0} y={0} fill="url(#oro)" stroke="#1a0d18" strokeWidth={pr * 0.75} paintOrder="stroke" strokeLinejoin="round">{t}</text>
    </g>
  );
}
/* Decorativo: quien lo usa pone el texto real al lado, en .vh */
export function Rotulo({ texto, ancho = 940 }: { texto: string; ancho?: number }) {
  let y = 0;
  const lineas = partir(texto).map((t) => { const alto = /[ÁÉÍÓÚÑ]/.test(t) ? 196 : 166; y += alto; return { t, y: y - 8 }; });
  return (
    <svg viewBox={`0 0 1000 ${y + 24}`} aria-hidden="true">
      {lineas.map((l) => <Visor key={l.y} t={l.t} y={l.y} s={Math.min(150, 1330 / l.t.length)} w={ancho} />)}
    </svg>
  );
}
const FRANJAS = [['#1c5fae', '#fff8e8', '#ffc91f'], ['#fff8e8', '#1c5fae', '#f2701d'], ['#14204f', '#58b6e6', '#ffc91f'], ['#1c5fae', '#ffc91f', '#fff8e8']];
export function Franjas({ n }: { n: number }) {
  const c = FRANJAS[n % 4]!;
  return (
    <svg className="fr" viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden="true">
      <rect width="1000" height="400" fill="#86101c" />
      <g stroke="#1a0d18" strokeWidth="5">
        <path d="M-10,70 C260,40 420,190 640,170 C800,156 900,80 1010,60 V200 C860,210 760,290 560,280 C360,270 240,170 -10,190Z" fill={c[0]} />
        <path d="M-10,190 C240,170 360,270 560,280 C760,290 860,210 1010,200 V262 C860,272 760,340 560,332 C360,324 240,240 -10,252Z" fill={c[1]} />
        <path d="M-10,252 C240,240 360,324 560,332 C760,340 860,272 1010,262 V290 C860,300 760,366 560,358 C360,350 240,272 -10,282Z" fill={c[2]} />
      </g>
      <path d="M-10,58 C260,28 420,178 640,158 C800,144 900,68 1010,48" fill="none" stroke="#ffc91f" strokeWidth="5" />
    </svg>
  );
}
/* Dibujos fijos nuestros, sin datos de nadie dentro. */
export const Definiciones = () => <svg className="oculto-defs" aria-hidden="true" dangerouslySetInnerHTML={{ __html: DEFS }} />;
export const Micro = () => <svg viewBox="-6 34 1012 1410" aria-hidden="true" dangerouslySetInnerHTML={{ __html: MICRO }} />;
export const Guardabarro = ({ espejo }: { espejo?: boolean }) => (
  <div className="barro"><svg viewBox="-330 -300 660 560" aria-hidden="true"><g transform={espejo ? 'scale(-1 1)' : undefined} dangerouslySetInnerHTML={{ __html: GOLON }} /></svg></div>
);
