// ============================================================================
//  GEOMETRÍA DEL PLANO · Villas del Sur · Vivienda 04
//  Medida sobre el PDF vectorial "UA19_VILLAS DEL SUR_4D PLUS_V04.pdf" (escala 1:125,
//  22,677 pt por metro). Coordenadas: x → derecha del plano, z → abajo del plano.
//  Cada muro: {x0,z0,x1,z1}; open = huecos [desde, hasta, yInf, ySup] medidos a lo largo
//  del eje largo del muro. Las caras exteriores se detectan solas (ver INTERIOR).
// ============================================================================

const W = (id, x0, z0, x1, z1, open) => ({ id, x0, z0, x1, z1, open });
const T = { dorm: 'dorm', bath: 'bath', kitchen: 'kitchen' };
// alto de los huecos de puerta (para que wallPieces deje el dintel)
const DP = 2.03, DE = 2.20, DS = 2.20;

// ---------------------------------------------------------------------------
//  DISTRIBUCIÓN INTERIOR elegida: 'actual' (plano de la promotora) o las alternativas
//  'op1' (planta_01) y 'op2' (planta_02). Se elige en el menú (recarga la página) o con
//  ?dist=op1 en la dirección; se recuerda en este navegador.
// ---------------------------------------------------------------------------
export const LAYOUTS = [
  { id: 'actual', name: 'Actual (plano de la promotora)', short: 'Actual' },
  { id: 'op1', name: 'Opción 1 · cocina-comedor 19,58 m²', short: 'Opción 1' },
  { id: 'op2', name: 'Opción 2 · cocina 17,42 m² + armarios en el recibidor', short: 'Opción 2' },
  { id: 'op3', name: 'Opción 3 · como la 2 con baño principal más grande', short: 'Opción 3' },
  { id: 'op4', name: 'Opción 4 · plano definitivo V4 UA19 OP1 (nov. 2026)', short: 'Opción 4' },
];
function pickLayout() {
  const ok = (v) => LAYOUTS.some((l) => l.id === v);
  let q = null, saved = null;
  try { q = new URLSearchParams(globalThis.location?.search || '').get('dist'); } catch (e) { /* */ }
  try { saved = globalThis.localStorage?.getItem('villa04-dist'); } catch (e) { /* */ }
  if (saved === 'op3b') saved = 'op3';    // la 3B se retiró: quien la tenía guardada pasa a la 3
  const v = ok(q) ? q : ok(saved) ? saved : 'actual';
  try { globalThis.localStorage?.setItem('villa04-dist', v); } catch (e) { /* */ }
  return v;
}
export const LAYOUT = pickLayout();
const ALT = LAYOUT !== 'actual';     // opciones 1 y 2 (comparten casi todo)
const OP3 = LAYOUT === 'op3';
const OP4 = LAYOUT === 'op4';     // plano definitivo de la promotora tras los cambios del cliente
const OP2 = LAYOUT === 'op2' || OP3;   // la opción 3 parte de la 2 (misma cocina y recibidor)
// opción 3: dormitorio 3 10 cm más corto; vestidor 2,01 m y baño principal 1,70 m con lavabo doble
const ZV = OP3 ? 27.515 : 27.616, XVB = OP3 ? 8.40 : 8.59;
// hueco de las correderas del vestidor (dormitorio ↔ vestidor ↔ baño principal)
const VA = 28.50, VB = 29.40;

// Ventanas: eje del muro ('x' = muro horizontal en el plano), tramo [a,b], grosor [t0,t1],
// tipo (config.win.types) y normal hacia el interior (in: [nx,nz]).
const WINDOWS0 = [
  { id: 'v-cocina-n', room: 'cocina', axis: 'x', a: 7.926, b: 9.526, t0: 14.484, t1: 14.754, type: T.kitchen, in: [0, 1] },
  { id: 'v-cocina-e', room: 'cocina', axis: 'z', a: 17.466, b: 18.165, t0: 10.726, t1: 10.996, type: T.kitchen, in: [-1, 0] },
  { id: 'v-d4', room: 'dorm4', axis: 'z', a: 22.417, b: 23.615, t0: 10.726, t1: 10.996, type: T.dorm, in: [-1, 0] },
  { id: 'v-d3', room: 'dorm3', axis: 'z', a: 25.666, b: 26.867, t0: 10.726, t1: 10.996, type: T.dorm, in: [-1, 0] },
  { id: 'v-d1', room: 'dorm1', axis: 'x', a: 3.127, b: 4.326, t0: 30.418, t1: 30.687, type: T.dorm, in: [0, -1] },
  { id: 'v-d2', room: 'dorm2', axis: 'x', a: 8.125, b: 9.327, t0: 30.418, t1: 30.687, type: T.dorm, in: [0, -1] },
  { id: 'v-b2', room: 'bano2', axis: 'z', a: 21.816, b: 22.417, t0: 1.905, t1: 2.175, type: T.bath, in: [1, 0] },
  { id: 'v-b1', room: 'bano1', axis: 'z', a: 23.515, b: 24.115, t0: 1.905, t1: 2.175, type: T.bath, in: [1, 0] },
  { id: 'v-aseo', room: 'aseo', axis: 'x', a: 0.257, b: 0.857, t0: 18.112, t1: 18.384, type: T.bath, in: [0, -1] },
];
// Corredera del salón al porche: 3,00 m (medida de Fernando; el plano dibuja 2,50), mismo eje
// (en la opción 4, la posición del plano definitivo: x 3,81..6,81)
export const SLIDER = { axis: 'x', a: OP4 ? 3.81 : 3.976, b: OP4 ? 6.81 : 6.976, t0: 14.484, t1: 14.754 };

const winOpen = (id) => { const w = WINDOWS0.find((q) => q.id === id); return [w.a, w.b, 'WIN', w.type]; };

const WALLS0 = [
  // ---------------- fachadas de la casa ----------------
  W('n', 1.905, 14.484, 10.996, 14.754, [[SLIDER.a, SLIDER.b, 0, DS], winOpen('v-cocina-n')]),
  W('e-a', 10.726, 14.754, 10.996, 20.345, [winOpen('v-cocina-e')]),
  W('e-b', 10.726, 21.546, 10.996, 27.785, [winOpen('v-d4'), winOpen('v-d3')]),
  W('e-step', 10.126, 27.515, 10.726, 27.785),
  W('e-d2', 10.126, 27.785, 10.396, 30.687),
  W('s', 1.905, 30.418, 10.126, 30.687, [winOpen('v-d1'), winOpen('v-d2')]),
  W('w', 1.905, 14.754, 2.175, 30.418, [[19.816, 20.715, 0, DE], winOpen('v-b2'), winOpen('v-b1')]),
  // ---------------- nicho de entrada (fachada este) ----------------
  W('ent-n', 10.298, 20.075, 10.726, 20.345),
  W('ent-s', 10.298, 21.546, 10.726, 21.816),
  W('ent-w', 9.946, 20.075, 10.298, 21.816, [[20.517, 21.416, 0, DE]]),
  // ---------------- engrosados y esquinas ----------------
  W('p-nw', 2.175, 14.754, 2.326, 14.905), W('p-n', 7.125, 14.754, 7.527, 14.905), W('p-ne', 10.575, 14.754, 10.726, 14.905),
  W('p-k', 10.575, 19.115, 10.726, 20.345), W('p-k2', 10.298, 20.075, 10.575, 20.345),
  W('p-w1', 2.175, 19.115, 2.326, 19.517), W('p-w2', 2.175, 24.515, 2.326, 24.867),
  W('p-sw', 2.175, 30.267, 2.326, 30.418), W('p-s1', 6.326, 30.267, 6.726, 30.418), W('p-s2', 9.978, 30.267, 10.126, 30.418),
  // ---------------- cocina ----------------
  W('k-s', 7.527, 20.075, 9.946, 20.176),
  W('k-pier', 7.125, 19.115, 7.527, 20.176),
  // ---------------- baños y dormitorio 1 ----------------
  W('salon-b2', 2.175, 21.017, 5.326, 21.115),
  W('b2-b1', 2.175, 22.716, 5.226, 22.816),
  W('b1-d1', 2.175, 24.417, 5.226, 24.515, [[3.352, 4.051, 0, DP]]),
  W('dist-w', 5.226, 21.115, 5.326, 30.418, [[21.916, 22.615, 0, DP], [26.467, 27.266, 0, DP]]),
  W('d1-pier', 4.927, 27.367, 5.226, 27.766),
  // ---------------- distribuidor y dormitorios 2-4 ----------------
  W('dist-e', 6.326, 21.715, 6.427, 27.616, [[23.591, 24.390, 0, DP], [24.941, 25.740, 0, DP]]),
  W('d4-n', 6.427, 21.715, 9.946, 21.816),
  W('p-d4', 10.298, 21.546, 10.726, 21.816),
  W('d43-pier', 6.427, 24.467, 6.726, 24.867),
  W('d4-d3', 6.726, 24.615, 10.726, 24.716),
  W('d43-pier-e', 10.575, 24.467, 10.726, 24.867),
  W('d3-d2', 5.326, 27.515, 10.126, 27.616, [[5.427, 6.226, 0, DP]]),
  W('d32-pier-e', 10.575, 27.367, 10.726, 27.515),
  // ---------------- aseo exterior (junto al porche) ----------------
  W('as-w', -0.09, 15.484, 0.056, 18.384),
  W('as-n', 0.056, 15.484, 1.905, 15.760, [[0.230, 1.032, 0, DP]]),
  W('as-s', 0.056, 18.112, 1.905, 18.384, [winOpen('v-aseo')]),
  // ---------------- lavadero y trastero (patio) ----------------
  W('lv-w', -0.09, 25.097, 0.056, 29.396),
  W('lv-n', 0.056, 25.097, 1.905, 25.245, [[1.005, 1.807, 0, DP]]),
  W('lv-m', 0.056, 27.195, 1.905, 27.295, [[1.005, 1.807, 0, DP]]),
  W('lv-s', 0.056, 29.245, 1.905, 29.396, [[1.005, 1.807, 0, DP]]),
];

// Rectángulos interiores (para saber qué caras de muro son exteriores y dónde va techo)
export const INTERIOR = [
  [2.175, 14.754, 10.726, 30.418],
  [9.946, 20.075, 10.298, 21.816],   // jamba de la puerta de entrada
  [0.056, 15.760, 1.905, 18.112],    // aseo
  [0.056, 25.245, 1.905, 29.245],    // lavadero + trastero
];
// Huella de las cubiertas (planta de cada volumen)
export const ROOFS = [
  { id: 'casa', pts: [[1.905, 14.484], [10.996, 14.484], [10.996, 27.785], [10.396, 27.785], [10.396, 30.687], [1.905, 30.687]] },
  { id: 'aseo', pts: [[-0.09, 15.484], [1.905, 15.484], [1.905, 18.384], [-0.09, 18.384]] },
  { id: 'lavadero', pts: [[-0.09, 25.097], [1.905, 25.097], [1.905, 29.396], [-0.09, 29.396]] },
];
// Zona de fachada con aplacado vertical gris (render de la promotora: alrededor de la entrada)
export const CLADDING = [{ x0: 9.9, x1: 11.1, z0: 18.3, z1: 21.9 }];

// ---------------------------------------------------------------------------
//  Puertas abatibles. hinge = eje; closed/open = vectores unitarios de la hoja
// ---------------------------------------------------------------------------
const DOORS0 = [
  { id: 'd-entrada', name: 'Puerta de entrada', hinge: [9.946, 21.40], closed: [0, -1], open: [-1, 0], L: 0.86, h: DE, frame: [9.946, 20.517, 10.298, 21.416], entry: true },
  { id: 'd-patio', name: 'Puerta del salón al patio', hinge: [2.175, 20.69], closed: [0, -1], open: [1, 0], L: 0.85, h: DE, frame: [1.905, 19.816, 2.175, 20.715], glass: true },
  { id: 'd-bano2', name: 'Puerta baño 2', hinge: [5.226, 22.595], closed: [0, -1], open: [-1, 0], L: 0.66, h: DP, frame: [5.226, 21.916, 5.326, 22.615] },
  { id: 'd-dorm1', name: 'Puerta dormitorio 1', hinge: [5.226, 26.487], closed: [0, 1], open: [-1, 0], L: 0.76, h: DP, frame: [5.226, 26.467, 5.326, 27.266] },
  { id: 'd-bano1', name: 'Puerta baño 1 (en suite)', hinge: [3.372, 24.417], closed: [1, 0], open: [0, -1], L: 0.66, h: DP, frame: [3.352, 24.417, 4.051, 24.515] },
  { id: 'd-dorm4', name: 'Puerta dormitorio 4', hinge: [6.427, 23.611], closed: [0, 1], open: [1, 0], L: 0.76, h: DP, frame: [6.326, 23.591, 6.427, 24.390] },
  { id: 'd-dorm3', name: 'Puerta dormitorio 3', hinge: [6.427, 25.720], closed: [0, -1], open: [1, 0], L: 0.76, h: DP, frame: [6.326, 24.941, 6.427, 25.740] },
  { id: 'd-dorm2', name: 'Puerta dormitorio 2', hinge: [5.447, 27.616], closed: [1, 0], open: [0, 1], L: 0.76, h: DP, frame: [5.427, 27.515, 6.226, 27.616] },
  { id: 'd-aseo', name: 'Puerta del aseo exterior', hinge: [0.250, 15.760], closed: [1, 0], open: [0, 1], L: 0.76, h: DP, frame: [0.230, 15.484, 1.032, 15.760] },
  { id: 'd-lav', name: 'Puerta del lavadero', hinge: [1.787, 25.245], closed: [-1, 0], open: [0, 1], L: 0.76, h: DP, frame: [1.005, 25.097, 1.807, 25.245] },
  { id: 'd-lav-tr', name: 'Puerta lavadero-trastero', hinge: [1.787, 27.195], closed: [-1, 0], open: [0, -1], L: 0.76, h: DP, frame: [1.005, 27.195, 1.807, 27.295] },
  { id: 'd-trastero', name: 'Puerta del trastero', hinge: [1.787, 29.245], closed: [-1, 0], open: [0, -1], L: 0.76, h: DP, frame: [1.005, 29.245, 1.807, 29.396] },
];

// Armarios empotrados (dibujados en el plano). front = hacia dónde se abren las hojas.
const WARDROBES0 = [
  { id: 'a-d1a', name: 'Armario dormitorio 1 (izq.)', x0: 2.326, x1: 2.78, z0: 24.515, z1: 26.12, front: 'e', leaves: 2 },
  { id: 'a-d1b', name: 'Armario dormitorio 1 (dcha.)', x0: 4.63, x1: 5.226, z0: 24.515, z1: 26.32, front: 'w', leaves: 2 },
  { id: 'a-d2', name: 'Armario dormitorio 2', x0: 5.326, x1: 5.93, z0: 28.85, z1: 30.418, front: 'e', leaves: 2 },
  { id: 'a-d3', name: 'Armario dormitorio 3', x0: 6.427, x1: 7.0, z0: 25.92, z1: 27.515, front: 'e', leaves: 2 },
  { id: 'a-d4', name: 'Armario dormitorio 4', x0: 6.427, x1: 7.0, z0: 21.816, z1: 23.42, front: 'e', leaves: 2 },
];

// ---------------------------------------------------------------------------
//  Suelos. 'main' cambia entre porcelánico y tarima; 'wet' siempre porcelánico.
// ---------------------------------------------------------------------------
const FLOORS0 = [
  { kind: 'main', r: [2.175, 14.754, 10.726, 30.418] },
  { kind: 'main', r: [9.946, 20.517, 10.298, 21.416] },
  { kind: 'kitchen', r: [7.527, 14.754, 10.726, 20.075] },
  { kind: 'wet', r: [2.175, 21.115, 5.226, 22.716] },   // baño 2
  { kind: 'wet', r: [2.175, 22.816, 5.226, 24.417] },   // baño 1
  { kind: 'wet', r: [0.056, 15.760, 1.905, 18.112] },   // aseo
  { kind: 'wet', r: [0.056, 25.245, 1.905, 29.245] },   // lavadero y trastero
];
// Estancias con alicatado hasta el techo (memoria: cocina, baños y aseos)
const TILED0 = [
  { r: [2.175, 21.115, 5.226, 22.716], mat: 'tileB2' },
  { r: [2.175, 22.816, 5.226, 24.417], mat: 'tileB1' },
  { r: [0.056, 15.760, 1.905, 18.112], mat: 'tileB2' },
  { r: [0.056, 25.245, 1.905, 27.195], mat: 'tileB2' },
];
// Paredes de acento (zona de prueba delante de la cara del muro): pared de la TV del salón
// y paredes de los cabeceros de los dormitorios
const ACCENTS0 = [
  { name: 'Salón · pared de la TV', r: [2.18, 15.0, 2.30, 21.0] },
  { name: 'Dormitorio 1 · cabecero', r: [2.18, 26.2, 2.30, 30.4] },
  { name: 'Dormitorio 2 · cabecero', r: [10.00, 27.62, 10.12, 30.41] },
  { name: 'Dormitorio 3 · cabecero', r: [7.0, 27.40, 10.72, 27.51] },
  { name: 'Dormitorio 4 · cabecero', r: [7.0, 21.82, 10.72, 21.93] },
];
// Techo normal (2,70) y falso techo (2,50)
export const CEILINGS = [{ r: [2.175, 14.754, 10.726, 30.418], low: false }];
const LOW_CEILINGS0 = [
  [2.175, 21.115, 5.226, 24.417],   // baños
  [5.326, 21.017, 6.326, 27.515],   // distribuidor
  [6.326, 20.176, 9.946, 21.715],   // vestíbulo
  [7.527, 14.754, 10.726, 20.075],  // cocina
  [0.056, 15.760, 1.905, 18.112],   // aseo
  [0.056, 25.245, 1.905, 29.245],   // lavadero y trastero
];
// Faldones (bajada del falso techo donde queda abierto): [x0,z0,x1,z1]
const FASCIAS0 = [
  [7.517, 14.905, 7.537, 19.115],   // cocina ↔ salón
  [5.326, 20.166, 7.125, 20.186],   // vestíbulo ↔ salón
  [5.326, 21.007, 6.326, 21.027],
];

const ROOMS0 = [
  { id: 'salon', name: 'Salón-comedor', c: [4.6, 17.6], spawn: [5.4, 19.6, 0], note: '39,49 m²' },
  { id: 'cocina', name: 'Cocina', c: [9.0, 17.3], spawn: [7.0, 17.3, 270], note: '16,86 m²' },
  { id: 'vestibulo', name: 'Vestíbulo', c: [8.2, 20.95], spawn: [9.4, 20.95, 90], note: '' },
  { id: 'distrib', name: 'Distribuidor', c: [5.8, 24.3], spawn: [5.8, 22.0, 180], note: '5,80 m²' },
  { id: 'dorm1', name: 'Dormitorio 1', c: [3.7, 27.9], spawn: [4.6, 26.9, 90], note: '17,80 m²' },
  { id: 'dorm2', name: 'Dormitorio 2', c: [8.0, 29.0], spawn: [5.8, 28.1, 270], note: '13,36 m²' },
  { id: 'dorm3', name: 'Dormitorio 3', c: [8.6, 26.1], spawn: [6.9, 25.3, 270], note: '11,95 m²' },
  { id: 'dorm4', name: 'Dormitorio 4', c: [8.6, 23.2], spawn: [6.9, 24.0, 270], note: '11,97 m²' },
  { id: 'bano1', name: 'Baño 1', c: [3.7, 23.6], spawn: [3.7, 24.1, 0], note: '4,88 m²' },
  { id: 'bano2', name: 'Baño 2', c: [3.7, 21.9], spawn: [4.8, 22.25, 90], note: '4,88 m²' },
  { id: 'aseo', name: 'Aseo exterior', c: [1.0, 16.9], spawn: [0.65, 16.3, 180], note: '4,17 m²' },
  { id: 'lavadero', name: 'Lavadero', c: [1.0, 26.2], spawn: [1.4, 25.6, 180], note: '3,56 m²' },
  { id: 'trastero', name: 'Trastero', c: [1.0, 28.3], spawn: [1.4, 28.8, 0], note: '3,56 m²' },
  { id: 'porche', name: 'Porche', c: [5.5, 13.0], spawn: [5.5, 13.6, 0], note: '34,64 m²' },
  { id: 'jardin', name: 'Jardín y piscina', c: [8.0, 6.0], spawn: [8.5, 9.5, 180], note: '235,19 m²' },
  { id: 'patio', name: 'Patio', c: [0.9, 21.8], spawn: [0.9, 23.5, 0], note: '12,08 m²' },
  { id: 'acceso', name: 'Acceso y aparcamiento', c: [13.5, 28.0], spawn: [11.5, 31.5, 0], note: '102,76 m²' },
];

// ---------------------------------------------------------------------------
//  Focos empotrados (propuesta) y rejillas de climatización (propuesta)
// ---------------------------------------------------------------------------
const SPOTS0 = [
  ['salon', 3.4, 16.0], ['salon', 5.4, 16.0], ['salon', 3.4, 18.2], ['salon', 5.4, 18.2], ['salon', 3.6, 20.0], ['salon', 6.4, 17.0], ['salon', 6.4, 19.2],
  ['cocina', 8.4, 16.0], ['cocina', 9.6, 16.0], ['cocina', 8.4, 18.4], ['cocina', 9.6, 18.4],
  ['pasillo', 7.4, 20.95], ['pasillo', 9.2, 20.95], ['pasillo', 5.8, 22.4], ['pasillo', 5.8, 24.3], ['pasillo', 5.8, 26.4],
  ['dorm1', 3.7, 27.9], ['dorm2', 8.0, 29.0], ['dorm3', 8.6, 26.1], ['dorm4', 8.6, 23.2],
  ['bano1', 3.7, 23.6], ['bano2', 3.7, 21.9], ['aseo', 1.0, 16.9],
];
const LOW_SPOT_ROOMS0 = ['cocina', 'pasillo', 'bano1', 'bano2', 'aseo'];
const GRILLES0 = [
  // [x, z, largo, orientación 'x'|'z']
  [4.4, 15.2, 1.2, 'x'], [6.6, 18.0, 1.2, 'z'],
  [3.7, 29.6, 0.8, 'x'], [8.0, 29.9, 0.8, 'x'], [9.7, 26.1, 0.8, 'z'], [9.7, 23.2, 0.8, 'z'],
];
const ROOM_LIGHT_GROUPS0 = [
  ['salon', 'Salón-comedor'], ['cocina', 'Cocina'], ['pasillo', 'Vestíbulo y distribuidor'], ['dorm1', 'Dormitorio 1'],
  ['dorm2', 'Dormitorio 2'], ['dorm3', 'Dormitorio 3'], ['dorm4', 'Dormitorio 4'], ['bano1', 'Baño 1'], ['bano2', 'Baño 2'], ['aseo', 'Aseo exterior'],
];

// ---------------------------------------------------------------------------
//  Parcela
// ---------------------------------------------------------------------------
export const PARCEL = { x0: -0.09, z0: 0.02, x1: 16.07, z1: 34.18 };
export const POOL = {
  x0: 0.51, z0: 0.52, z1: 3.52, coping: 0.5,
  // medidas a comparar (la del plano y la memoria es 6 × 3). Crece hacia la derecha del plano.
  sizes: [{ id: '6x3', L: 6.0, name: '6 × 3 m (plano)' }, { id: '7.5x3', L: 7.5, name: '7,5 × 3 m' }],
};
export const PORCH = {
  x0: -0.09, x1: 10.996, z0: 11.53, z1: 14.484,
  pillars: [[-0.09, 0.16], [3.35, 3.61], [7.23, 7.48], [10.70, 10.95]],   // x0,x1 (z 11.53..11.79)
  pz0: 11.53, pz1: 11.79,
};
export const GRASS = [[7.01, 0.02, 16.07, 4.02], [-0.09, 4.02, 16.07, 11.48], [12.0, 11.48, 16.07, 21.55]];
export const DRIVE = [12.07, 21.55, 16.07, 34.18];                  // hormigón impreso
export const WOODLOOK = [[-0.09, 11.48, 12.0, 14.484], [-0.09, 14.484, 1.905, 15.484], [10.996, 14.484, 12.07, 34.18], [8.07, 30.687, 9.57, 34.18]];
export const PLANTER = [0.21, 31.89, 7.87, 33.74];
export const GATES = {
  ped: { x0: 8.57, x1: 9.57 },             // puerta peatonal (frente de la parcela, z = 34.18)
  car: { x0: 12.07, x1: 16.07 },           // corredera de vehículos
};

// Límite de la casa (para la cámara y las sombras)
export const BUILDING = { x0: -0.09, x1: 10.996, z0: 11.53, z1: 30.687 };

// ============================================================================
//  DISTRIBUCIONES ALTERNATIVAS (planta_01 y planta_02, dibujadas por Fernando)
//  Misma envolvente (fachadas, entrada, porche y cubierta); cambia el interior:
//  sala grande abierta con recibidor de 8 m, cocina-comedor con mesa de 6, baño junto
//  al recibidor, dormitorio/despacho, dormitorio principal al fondo con vestidor y baño,
//  y los dos dormitorios de la derecha como en el plano actual.
//  Las cotas de los dibujos se han encajado en la envolvente medida del PDF (sale un
//  2-3 % más pequeño que las cotas escritas). Ventanas de fachada: se mantienen las del
//  plano salvo las que caían sobre un tabique nuevo (ver ESTIMATES).
// ============================================================================
const KS = OP2 ? 18.90 : 19.474;     // cara norte del frente sur de la cocina
const WINDOWS1 = [
  ...WINDOWS0.filter((w) => !['v-d2', 'v-b1'].includes(w.id)).map((w) => (w.id === 'v-b2' ? { ...w, room: 'bano2' } : w)),
  { id: 'v-dd', room: 'dorm2', axis: 'z', a: 23.80, b: 25.00, t0: 1.905, t1: 2.175, type: T.dorm, in: [1, 0] },
  { id: 'v-bp', room: 'bano1', axis: 'x', a: 8.85, b: 9.45, t0: 30.418, t1: 30.687, type: T.bath, in: [0, -1] },
];
const winOpen1 = (id) => { const w = WINDOWS1.find((q) => q.id === id); return [w.a, w.b, 'WIN', w.type]; };
const keepWalls = ['n', 'e-a', 'e-b', 'e-step', 'e-d2', 'ent-n', 'ent-s', 'ent-w', 'p-nw', 'p-n', 'p-ne', 'p-k', 'p-k2',
  'p-w1', 'p-sw', 'p-s1', 'p-s2', 'd1-pier', 'd4-n', 'p-d4', 'd43-pier', 'd4-d3', 'd43-pier-e', ...(OP3 ? [] : ['d3-d2']), 'd32-pier-e',
  'as-w', 'as-n', 'as-s', 'lv-w', 'lv-n', 'lv-m', 'lv-s'];
const WALLS1 = [
  ...WALLS0.filter((w) => keepWalls.includes(w.id)),
  W('s', 1.905, 30.418, 10.126, 30.687, [winOpen1('v-d1'), winOpen1('v-bp')]),
  W('w', 1.905, 14.754, 2.175, 30.418, [[20.70, 21.60, 0, DE], winOpen1('v-b2'), winOpen1('v-dd')]),
  // cocina: en la opción 1 el muro de siempre; en la 2 el frente sur sube 0,57 m y detrás van armarios hacia el recibidor
  ...(OP2 ? [
    W('k-back', 7.527, 19.50, 10.575, 19.55),
    W('k-fill', 9.946, 19.55, 10.575, 20.075),
    W('k-pier', 7.125, 18.90, 7.527, 20.176),
  ] : [
    W('k-s', 7.527, 20.075, 9.946, 20.176),
    W('k-pier', 7.125, 19.115, 7.527, 20.176),
  ]),
  // recibidor ↔ baño, baño ↔ dormitorio/despacho ↔ dormitorio principal
  W('rec-b', 2.175, 21.715, 5.326, 21.816),
  W('b-dd', 2.175, 23.42, 5.226, 23.52),
  W('dd-d1', 2.175, 27.267, 5.226, 27.367),
  // pasillo (1,00 m libre)
  W('dist-w', 5.226, 21.816, 5.326, 27.616, [[22.55, 23.30, 0, DP], [26.40, 27.20, 0, DP]]),
  W('dist-e', 6.326, 21.715, 6.427, 30.418, [[23.591, 24.390, 0, DP], OP3 ? [26.55, 27.35, 0, DP] : [26.60, 27.40, 0, DP], [VA, VB, 0, DP]]),
  ...(OP3 ? [
    W('d3-d2', 5.326, 27.515, 6.427, 27.616, [[5.427, 6.226, 0, DP]]),   // fondo del pasillo (puerta del principal)
    W('d3-vest', 6.427, 27.415, 10.126, 27.515),                         // dormitorio 3 ↔ vestidor y baño
  ] : []),
  // boca del pasillo de la zona de noche: dintel sobre la corredera empotrada
  W('pas-n', 5.326, 21.715, 6.326, 21.816, [[5.326, 6.326, 0, DP]]),
  // vestidor ↔ baño principal
  W('v-b', XVB, ZV, XVB + 0.10, 30.418, [[VA, VB, 0, DP]]),
];
const DOORS1 = [
  ...DOORS0.filter((d) => ['d-entrada', 'd-dorm4', 'd-aseo', 'd-lav', 'd-lav-tr', 'd-trastero'].includes(d.id)),
  { id: 'd-patio', name: 'Puerta del recibidor al patio', hinge: [2.175, 21.58], closed: [0, -1], open: [1, 0], L: 0.85, h: DE, frame: [1.905, 20.70, 2.175, 21.60], glass: true },
  { id: 'd-bano2', name: 'Puerta del baño', hinge: [5.226, 23.28], closed: [0, -1], open: [-1, 0], L: 0.70, h: DP, frame: [5.226, 22.55, 5.326, 23.30] },
  { id: 'd-dorm2', name: 'Puerta dormitorio / despacho', hinge: [5.226, 27.18], closed: [0, -1], open: [-1, 0], L: 0.76, h: DP, frame: [5.226, 26.40, 5.326, 27.20] },
  { id: 'd-dorm3', name: 'Puerta dormitorio 3', hinge: [6.427, OP3 ? 27.33 : 27.38], closed: [0, -1], open: [1, 0], L: 0.76, h: DP, frame: OP3 ? [6.326, 26.55, 6.427, 27.35] : [6.326, 26.60, 6.427, 27.40] },
  { id: 'd-dorm1', name: 'Puerta dormitorio principal', hinge: [5.447, 27.616], closed: [1, 0], open: [0, 1], L: 0.76, h: DP, frame: [5.427, 27.515, 6.226, 27.616] },
  // corredera empotrada al inicio del pasillo de la zona de noche: se mete en el muro del dormitorio 2
  { id: 'd-pasillo', name: 'Corredera del pasillo (zona de noche)', slide: { side: 1, dir: 1, pocket: true }, L: 1.00, h: DP, frame: [5.326, 21.715, 6.326, 21.816] },
  // correderas del vestidor: empotradas (casoneto), con el hueco en el centro del tabique; la hoja
  // se mete dentro del tramo de tabique que llega a la fachada (como el dibujo)
  { id: 'd-vest', name: 'Corredera del vestidor', slide: { side: 1, dir: 1, pocket: true }, L: 0.90, h: DP, frame: [6.326, VA, 6.427, VB] },
  { id: 'd-bano1', name: 'Corredera del baño principal', slide: { side: -1, dir: 1, pocket: true }, L: 0.90, h: DP, frame: [XVB, VA, XVB + 0.10, VB] },
];
const WARDROBES1 = [
  ...WARDROBES0.filter((w) => w.id === 'a-d4'),
  { id: 'a-d3', name: 'Armario dormitorio 3', x0: 6.427, x1: 7.0, z0: 24.716, z1: 26.32, front: 'e', leaves: 2 },
  { id: 'a-dd', name: 'Armario dormitorio / despacho', x0: 2.175, x1: 4.20, z0: 26.67, z1: 27.267, front: 'n', leaves: 4 },
  { id: 'a-vest', name: 'Armarios del vestidor (lado del dormitorio 3)', x0: 6.427, x1: XVB, z0: ZV, z1: 28.25, front: 's', leaves: 4 },
  // segunda fila contra la fachada: el vestidor queda como un pasillo entre las dos correderas
  { id: 'a-vest-s', name: 'Armarios del vestidor (lado de la fachada)', x0: 6.427, x1: XVB, z0: 29.80, z1: 30.418, front: 'n', leaves: 4, optional: true, bench: true },
  ...(OP2 ? [{ id: 'a-rec', name: 'Armarios del recibidor', x0: 7.527, x1: 9.946, z0: 19.55, z1: 20.176, front: 's', leaves: 4 }] : []),
];
const R_BANO = [2.175, 21.816, 5.226, 23.42], R_BANOP = [XVB + 0.10, ZV, 10.126, 30.418];
const FLOORS1 = [
  { kind: 'main', r: [2.175, 14.754, 10.726, 30.418] },
  { kind: 'main', r: [9.946, 20.517, 10.298, 21.416] },
  { kind: 'kitchen', r: [7.527, 14.754, 10.726, OP2 ? 19.50 : 20.075] },
  { kind: 'wet', r: R_BANO },
  { kind: 'wet', r: R_BANOP },
  { kind: 'wet', r: [0.056, 15.760, 1.905, 18.112] },
  { kind: 'wet', r: [0.056, 25.245, 1.905, 29.245] },
];
const TILED1 = [
  { r: R_BANO, mat: 'tileB2' },
  { r: R_BANOP, mat: 'tileB1' },
  { r: [0.056, 15.760, 1.905, 18.112], mat: 'tileB2' },
  { r: [0.056, 25.245, 1.905, 27.195], mat: 'tileB2' },
];
const ACCENTS1 = [
  { name: 'Sala · pared de la TV', r: [2.18, 15.0, 2.30, 20.6] },
  { name: 'Dormitorio principal · cabecero', r: [2.18, 27.37, 2.30, 30.4] },
  { name: 'Dormitorio / despacho · cabecero', r: [2.18, 23.52, 5.22, 23.64] },
  { name: 'Dormitorio 3 · cabecero', r: OP3 ? [7.0, 27.30, 10.72, 27.41] : [7.0, 27.40, 10.72, 27.51] },
  { name: 'Dormitorio 2 · cabecero', r: [7.0, 21.82, 10.72, 21.93] },
];
const LOW_CEILINGS1 = [
  R_BANO, R_BANOP,
  [5.326, 21.715, 6.326, 27.515],   // pasillo
  [6.427, ZV, XVB, 30.418],         // vestidor
  [7.527, 14.754, 10.726, 20.075],  // cocina
  [0.056, 15.760, 1.905, 18.112],
  [0.056, 25.245, 1.905, 29.245],
];
const FASCIAS1 = [
  [7.517, 14.905, 7.537, OP2 ? 18.90 : 19.115],   // cocina ↔ sala
  [7.527, 20.075, 9.946, 20.095],                 // cocina ↔ recibidor (bajada del falso techo)
  [5.326, 21.715, 6.326, 21.735],                 // boca del pasillo
];
const ROOMS1 = [
  { id: 'salon', name: 'Sala', c: [4.4, 17.6], spawn: [6.6, 19.6, 45], note: '24,84 m²' },
  { id: 'cocina', name: 'Cocina-comedor', c: [9.0, 17.8], spawn: [7.0, 17.3, 270], note: OP2 ? '17,42 m²' : '19,58 m²' },
  { id: 'vestibulo', name: 'Recibidor', c: [4.0, 20.95], spawn: [9.4, 20.95, 90], note: '4,59 m²' },
  { id: 'distrib', name: 'Pasillo', c: [5.8, 24.6], spawn: [5.8, 22.0, 180], note: '5,98 m²' },
  { id: 'dorm1', name: 'Dormitorio principal', c: [3.9, 28.9], spawn: [5.8, 28.3, 90], note: '12,92 m²' },
  { id: 'dorm2', name: 'Dormitorio / despacho', c: [3.7, 25.4], spawn: [4.7, 26.3, 0], note: '12,10 m²' },
  { id: 'dorm3', name: 'Dormitorio 3', c: [8.6, 26.1], spawn: [6.9, 26.9, 270], note: OP3 ? '12,19 m²' : '12,63 m²' },
  { id: 'dorm4', name: 'Dormitorio 2', c: [8.6, 23.2], spawn: [6.9, 24.0, 270], note: '12,63 m²' },
  { id: 'vestidor', name: 'Vestidor', c: [7.5, 29.0], spawn: [6.8, 29.75, 270], note: OP3 ? '5,94 m²' : '6,31 m²' },
  { id: 'bano1', name: 'Baño principal', c: [9.4, 29.0], spawn: [8.85, 29.75, 270], note: OP3 ? '5,05 m²' : '4,30 m²' },
  { id: 'bano2', name: 'Baño', c: [3.7, 22.6], spawn: [4.9, 22.9, 90], note: '5,18 m²' },
  ...ROOMS0.filter((r) => ['aseo', 'lavadero', 'trastero', 'porche', 'jardin', 'patio', 'acceso'].includes(r.id)),
];
const SPOTS1 = [
  ['salon', 3.4, 16.0], ['salon', 5.4, 16.0], ['salon', 3.4, 18.2], ['salon', 5.4, 18.2], ['salon', 6.4, 17.1],
  ['cocina', 8.4, 16.0], ['cocina', 9.6, 16.0], ['cocina', 8.4, OP2 ? 18.2 : 18.8], ['cocina', 9.6, OP2 ? 18.2 : 18.8],
  ['pasillo', 3.6, 20.95], ['pasillo', 5.8, 20.95], ['pasillo', 8.0, 20.95], ['pasillo', 5.8, 22.6], ['pasillo', 5.8, 24.6], ['pasillo', 5.8, 26.6],
  ['dorm1', 3.9, 28.9], ['dorm2', 3.7, 25.1], ['dorm3', 8.6, 26.1], ['dorm4', 8.6, 23.2],
  ['bano1', 9.4, 29.0], ['bano2', 3.7, 22.6], ['vestidor', 7.5, 29.0], ['aseo', 1.0, 16.9],
];
const GRILLES1 = [
  [4.4, 15.2, 1.2, 'x'], [6.6, 18.0, 1.2, 'z'],
  [3.7, 30.0, 0.8, 'x'], [3.7, 26.3, 0.8, 'x'], [9.7, 26.1, 0.8, 'z'], [9.7, 23.2, 0.8, 'z'],
];
const ROOM_LIGHT_GROUPS1 = [
  ['salon', 'Sala'], ['cocina', 'Cocina-comedor'], ['pasillo', 'Recibidor y pasillo'], ['dorm1', 'Dormitorio principal'],
  ['vestidor', 'Vestidor'], ['bano1', 'Baño principal'], ['dorm2', 'Dormitorio / despacho'], ['dorm4', 'Dormitorio 2'],
  ['dorm3', 'Dormitorio 3'], ['bano2', 'Baño'], ['aseo', 'Aseo exterior'],
];

// ============================================================================
//  OPCIÓN 4 · «V4 UA19_OP1.pdf» (Villas del Sur, pre-ejecución, noviembre 2026):
//  planimetría definitiva tras la modificación del cliente, escala 1:100, medida sobre el
//  PDF vectorial (28,35 pt por metro). La envolvente coincide con la del plano original
//  (±1,5 cm), así que las fachadas se conservan; cambian tabiques, puertas y huecos.
//  - Salón-comedor abierto a la cocina (isla 1,50 × 2,25), preinstalación de chimenea.
//  - Cocina en L (frente este con fregadero y placa, frente sur) y armarios de 0,60 hacia el recibidor.
//  - Baño junto al recibidor; dormitorio con salida al patio; dormitorio principal al fondo
//    con vestidor (armarios a ambos lados) y baño con lavabo doble y ducha.
//  - Dos dormitorios a la derecha con armario y dos camas de 90.
// ============================================================================
const WINDOWS4 = [
  { id: 'v-cocina-n', room: 'cocina', axis: 'x', a: 8.01, b: 9.61, t0: 14.484, t1: 14.754, type: T.kitchen, in: [0, 1] },
  { id: 'v-d4', room: 'dorm4', axis: 'z', a: 22.60, b: 23.81, t0: 10.726, t1: 10.996, type: T.dorm, in: [-1, 0] },
  { id: 'v-d3', room: 'dorm3', axis: 'z', a: 25.50, b: 26.71, t0: 10.726, t1: 10.996, type: T.dorm, in: [-1, 0] },
  { id: 'v-d1', room: 'dorm1', axis: 'x', a: 3.06, b: 4.26, t0: 30.418, t1: 30.687, type: T.dorm, in: [0, -1] },
  // ventana de 1,20 m del baño principal (sobre la ducha): antepecho como la de la cocina (estimado)
  { id: 'v-bp', room: 'bano1', axis: 'x', a: 8.06, b: 9.25, t0: 30.418, t1: 30.687, type: T.kitchen, in: [0, -1] },
  { id: 'v-b2', room: 'bano2', axis: 'z', a: 22.51, b: 23.10, t0: 1.905, t1: 2.175, type: T.bath, in: [1, 0] },
  WINDOWS0.find((w) => w.id === 'v-aseo'),
];
const winOpen4 = (id) => { const w = WINDOWS4.find((q) => q.id === id); return [w.a, w.b, 'WIN', w.type]; };
const keepWalls4 = ['e-step', 'e-d2', 'ent-n', 'ent-s', 'ent-w', 'p-nw', 'p-ne', 'p-k2', 'p-sw', 'p-s2', 'p-d4', 'd43-pier-e', 'd32-pier-e',
  'as-w', 'as-n', 'as-s', 'lv-w', 'lv-n', 'lv-m', 'lv-s'];
const WALLS4 = [
  ...WALLS0.filter((w) => keepWalls4.includes(w.id)),
  // ---------------- fachadas (huecos del plano definitivo) ----------------
  W('n', 1.905, 14.484, 10.996, 14.754, [[SLIDER.a, SLIDER.b, 0, DS], winOpen4('v-cocina-n')]),
  W('e-a', 10.726, 14.754, 10.996, 20.345),                                   // la cocina ya no tiene ventana al este
  W('e-b', 10.726, 21.546, 10.996, 27.785, [winOpen4('v-d4'), winOpen4('v-d3')]),
  W('s', 1.905, 30.418, 10.126, 30.687, [winOpen4('v-d1'), winOpen4('v-bp')]),
  W('w', 1.905, 14.754, 2.175, 30.418, [[20.70, 21.60, 0, DE], winOpen4('v-b2'), [23.56, 24.36, 0, DE]]),
  // ---------------- pilares ----------------
  W('p-n', 7.07, 14.754, 7.50, 14.92), W('p-k', 10.575, 18.99, 10.726, 20.345),
  W('p-w1', 2.175, 18.99, 2.34, 19.42), W('p-w2', 2.175, 24.40, 2.34, 24.87), W('p-s1', 6.39, 30.25, 6.82, 30.418),
  W('d43-pier', 6.51, 24.45, 6.81, 24.86),
  // ---------------- cocina: frente sur, tabique y armarios hacia el recibidor ----------------
  W('k-pier', 7.09, 18.82, 7.50, 20.14),
  W('k-back', 7.50, 19.45, 10.575, 19.54),
  W('k-fill', 9.946, 19.54, 10.575, 20.075),
  // ---------------- zona de noche ----------------
  W('rec-b', 2.175, 21.71, 5.41, 21.80),                                       // recibidor ↔ baño
  W('pas-n', 5.41, 21.71, 6.41, 21.80, [[5.41, 6.41, 0, DP]]),                  // boca del pasillo (sin puerta en el plano)
  W('d4-n', 6.41, 21.71, 9.946, 21.80),                                        // recibidor ↔ dormitorio 2
  W('b-dd', 2.175, 23.40, 5.31, 23.51),                                        // baño ↔ dormitorio / despacho
  W('dd-d1', 2.175, 26.41, 5.31, 26.51),                                       // dormitorio / despacho ↔ principal
  W('dist-w', 5.31, 21.80, 5.41, 30.418, [[22.60, 23.31, 0, DP], [23.60, 24.31, 0, DP], [26.60, 27.40, 0, DP], [28.71, 29.32, 0, DP]]),
  W('dist-e', 6.41, 21.80, 6.51, 27.51, [[23.58, 24.38, 0, DP], [26.60, 27.40, 0, DP]]),
  W('d4-d3', 6.81, 24.61, 10.726, 24.70),
  W('d3-d2', 5.41, 27.51, 10.126, 27.60),                                      // fondo del pasillo ↔ vestidor y baño
  W('v-b', 7.81, 27.60, 7.91, 30.418, [[28.71, 29.32, 0, DP]]),                 // vestidor ↔ baño principal
];
const DOORS4 = [
  ...DOORS0.filter((d) => ['d-entrada', 'd-aseo', 'd-lav', 'd-lav-tr', 'd-trastero'].includes(d.id)),
  { id: 'd-patio', name: 'Puerta del salón al patio', hinge: [2.175, 21.58], closed: [0, -1], open: [1, 0], L: 0.85, h: DE, frame: [1.905, 20.70, 2.175, 21.60], glass: true },
  { id: 'd-patio2', name: 'Puerta del dormitorio al patio', hinge: [2.175, 23.58], closed: [0, 1], open: [1, 0], L: 0.78, h: DE, frame: [1.905, 23.56, 2.175, 24.36], glass: true },
  { id: 'd-bano2', name: 'Puerta del baño', hinge: [5.31, 23.29], closed: [0, -1], open: [-1, 0], L: 0.69, h: DP, frame: [5.31, 22.60, 5.41, 23.31] },
  { id: 'd-dorm2', name: 'Puerta dormitorio / despacho', hinge: [5.31, 23.62], closed: [0, 1], open: [-1, 0], L: 0.69, h: DP, frame: [5.31, 23.60, 5.41, 24.31] },
  { id: 'd-dorm1', name: 'Puerta dormitorio principal', hinge: [5.31, 26.62], closed: [0, 1], open: [-1, 0], L: 0.78, h: DP, frame: [5.31, 26.60, 5.41, 27.40] },
  { id: 'd-dorm4', name: 'Puerta dormitorio 2', hinge: [6.51, 24.36], closed: [0, -1], open: [1, 0], L: 0.78, h: DP, frame: [6.41, 23.58, 6.51, 24.38] },
  { id: 'd-dorm3', name: 'Puerta dormitorio 3', hinge: [6.51, 27.38], closed: [0, -1], open: [1, 0], L: 0.78, h: DP, frame: [6.41, 26.60, 6.51, 27.40] },
  { id: 'd-vest', name: 'Puerta del vestidor', hinge: [5.41, 28.73], closed: [0, 1], open: [1, 0], L: 0.59, h: DP, frame: [5.31, 28.71, 5.41, 29.32] },
  { id: 'd-bano1', name: 'Puerta del baño principal', hinge: [7.91, 28.73], closed: [0, 1], open: [1, 0], L: 0.59, h: DP, frame: [7.81, 28.71, 7.91, 29.32] },
];
const WARDROBES4 = [
  { id: 'a-d4', name: 'Armario dormitorio 2', x0: 6.51, x1: 7.08, z0: 21.80, z1: 23.51, front: 'e', leaves: 2 },
  { id: 'a-d3', name: 'Armario dormitorio 3', x0: 6.51, x1: 7.08, z0: 24.70, z1: 26.30, front: 'e', leaves: 2 },
  { id: 'a-vest', name: 'Armarios del vestidor (lado del pasillo)', x0: 5.41, x1: 7.81, z0: 27.60, z1: 28.20, front: 's', leaves: 4 },
  { id: 'a-vest-s', name: 'Armarios del vestidor (lado de la fachada)', x0: 5.41, x1: 7.81, z0: 29.80, z1: 30.418, front: 'n', leaves: 4, optional: true, bench: true },
  { id: 'a-rec', name: 'Armarios del recibidor (bajo la cocina)', x0: 7.50, x1: 9.946, z0: 19.54, z1: 20.14, front: 's', leaves: 4 },
];
const R_BANO4 = [2.175, 21.80, 5.31, 23.40], R_BANOP4 = [7.91, 27.60, 10.126, 30.418];
const FLOORS4 = [
  { kind: 'main', r: [2.175, 14.754, 10.726, 30.418] },
  { kind: 'main', r: [9.946, 20.517, 10.298, 21.416] },
  { kind: 'kitchen', r: [7.50, 14.754, 10.726, 19.45] },
  { kind: 'wet', r: R_BANO4 },
  { kind: 'wet', r: R_BANOP4 },
  { kind: 'wet', r: [0.056, 15.760, 1.905, 18.112] },
  { kind: 'wet', r: [0.056, 25.245, 1.905, 29.245] },
];
const TILED4 = [
  { r: R_BANO4, mat: 'tileB2' },
  { r: R_BANOP4, mat: 'tileB1' },
  { r: [0.056, 15.760, 1.905, 18.112], mat: 'tileB2' },
  { r: [0.056, 25.245, 1.905, 27.195], mat: 'tileB2' },
];
const ACCENTS4 = [
  { name: 'Salón · pared de la TV', r: [2.18, 15.0, 2.30, 18.95] },
  { name: 'Dormitorio principal · cabecero', r: [2.18, 26.52, 2.30, 30.4] },
  { name: 'Dormitorio / despacho · cabecero', r: [2.35, 26.29, 5.30, 26.40] },
  { name: 'Dormitorio 2 · cabecero', r: [7.09, 21.81, 10.72, 21.92] },
  { name: 'Dormitorio 3 · cabecero', r: [7.09, 24.71, 10.72, 24.82] },
];
const LOW_CEILINGS4 = [
  R_BANO4, R_BANOP4,
  [5.41, 21.71, 6.41, 27.51],       // pasillo
  [5.41, 27.60, 7.81, 30.418],      // vestidor
  [7.50, 14.754, 10.726, 19.45],    // cocina
  [0.056, 15.760, 1.905, 18.112],
  [0.056, 25.245, 1.905, 29.245],
];
const FASCIAS4 = [
  [7.49, 14.92, 7.51, 18.82],       // cocina ↔ salón
  [5.41, 21.71, 6.41, 21.73],       // boca del pasillo
];
const ROOMS4 = [
  { id: 'salon', name: 'Salón-comedor', c: [4.3, 17.6], spawn: [6.6, 20.6, 45], note: '≈ 35 m² (con el comedor)' },
  { id: 'cocina', name: 'Cocina', c: [9.0, 17.3], spawn: [7.0, 17.3, 270], note: '15,15 m²' },
  { id: 'vestibulo', name: 'Recibidor', c: [8.2, 20.9], spawn: [9.4, 20.95, 90], note: '≈ 5 m²' },
  { id: 'distrib', name: 'Pasillo', c: [5.9, 24.6], spawn: [5.9, 22.0, 180], note: '5,71 m²' },
  { id: 'dorm1', name: 'Dormitorio principal', c: [3.7, 28.5], spawn: [4.8, 27.0, 90], note: '12,25 m²' },
  { id: 'dorm2', name: 'Dormitorio / despacho', c: [3.7, 25.0], spawn: [4.8, 24.0, 90], note: '9,09 m²' },
  { id: 'dorm3', name: 'Dormitorio 3', c: [8.6, 26.1], spawn: [6.9, 27.0, 270], note: '11,85 m²' },
  { id: 'dorm4', name: 'Dormitorio 2', c: [8.6, 23.2], spawn: [6.9, 24.0, 270], note: '11,85 m²' },
  { id: 'vestidor', name: 'Vestidor', c: [6.6, 29.0], spawn: [5.7, 29.0, 270], note: '6,76 m²' },
  { id: 'bano1', name: 'Baño principal', c: [9.0, 28.8], spawn: [8.2, 29.0, 270], note: '6,24 m²' },
  { id: 'bano2', name: 'Baño', c: [3.7, 22.6], spawn: [4.9, 22.95, 90], note: '5,02 m²' },
  ...ROOMS0.filter((r) => ['aseo', 'lavadero', 'trastero', 'porche', 'jardin', 'patio', 'acceso'].includes(r.id)),
];
const SPOTS4 = [
  ['salon', 3.4, 16.0], ['salon', 5.4, 16.0], ['salon', 3.4, 18.4], ['salon', 5.4, 18.4], ['salon', 6.3, 17.2], ['salon', 4.14, 20.48],
  ['cocina', 8.0, 15.4], ['cocina', 9.6, 15.4], ['cocina', 8.0, 18.2], ['cocina', 9.6, 18.2],
  ['pasillo', 6.6, 20.9], ['pasillo', 8.6, 20.9], ['pasillo', 5.9, 22.6], ['pasillo', 5.9, 24.6], ['pasillo', 5.9, 26.6],
  ['dorm1', 3.7, 28.5], ['dorm2', 3.7, 25.0], ['dorm3', 8.6, 26.1], ['dorm4', 8.6, 23.2],
  ['bano1', 9.0, 28.8], ['bano2', 3.7, 22.6], ['vestidor', 6.6, 29.0], ['aseo', 1.0, 16.9],
];
const GRILLES4 = [
  [4.4, 15.2, 1.2, 'x'], [6.6, 18.0, 1.2, 'z'],
  [3.7, 30.0, 0.8, 'x'], [3.7, 23.9, 0.8, 'x'], [9.7, 26.1, 0.8, 'z'], [9.7, 23.2, 0.8, 'z'],
];
const ROOM_LIGHT_GROUPS4 = [
  ['salon', 'Salón-comedor'], ['cocina', 'Cocina'], ['pasillo', 'Recibidor y pasillo'], ['dorm1', 'Dormitorio principal'],
  ['vestidor', 'Vestidor'], ['bano1', 'Baño principal'], ['dorm2', 'Dormitorio / despacho'], ['dorm4', 'Dormitorio 2'],
  ['dorm3', 'Dormitorio 3'], ['bano2', 'Baño'], ['aseo', 'Aseo exterior'],
];

// ---------------------------------------------------------------- exportación según la distribución
export const WINDOWS = OP4 ? WINDOWS4 : ALT ? WINDOWS1 : WINDOWS0;
export const WALLS = OP4 ? WALLS4 : ALT ? WALLS1 : WALLS0;
export const DOORS = OP4 ? DOORS4 : ALT ? DOORS1 : DOORS0;
export const WARDROBES = OP4 ? WARDROBES4 : ALT ? WARDROBES1 : WARDROBES0;
export const FLOORS = OP4 ? FLOORS4 : ALT ? FLOORS1 : FLOORS0;
export const TILED = OP4 ? TILED4 : ALT ? TILED1 : TILED0;
export const ACCENTS = OP4 ? ACCENTS4 : ALT ? ACCENTS1 : ACCENTS0;
export const LOW_CEILINGS = OP4 ? LOW_CEILINGS4 : ALT ? LOW_CEILINGS1 : LOW_CEILINGS0;
export const FASCIAS = OP4 ? FASCIAS4 : ALT ? FASCIAS1 : FASCIAS0;
export const ROOMS = OP4 ? ROOMS4 : ALT ? ROOMS1 : ROOMS0;
export const SPOTS = OP4 ? SPOTS4 : ALT ? SPOTS1 : SPOTS0;
export const LOW_SPOT_ROOMS = OP4 ? [...LOW_SPOT_ROOMS0, 'vestidor'] : ALT ? [...LOW_SPOT_ROOMS0, 'vestidor'] : LOW_SPOT_ROOMS0;
export const GRILLES = OP4 ? GRILLES4 : ALT ? GRILLES1 : GRILLES0;
export const ROOM_LIGHT_GROUPS = OP4 ? ROOM_LIGHT_GROUPS4 : ALT ? ROOM_LIGHT_GROUPS1 : ROOM_LIGHT_GROUPS0;
export const KITCHEN_SOUTH = OP4 ? 18.82 : KS;
// boca del pasillo de la zona de noche (para la corredera opcional)
export const HALL_MOUTH = OP4 ? { x0: 5.41, x1: 6.41 } : { x0: 5.326, x1: 6.326 };
