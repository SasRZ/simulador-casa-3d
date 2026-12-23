// ============================================================================
//  CASA DE FRAN · tres distribuciones (A, B y C)
//  Medido sobre los planos «Opción A/B/C.pdf» (dibujos orientativos hechos a partir de los
//  folletos comerciales, sin cotas). Escala deducida del salón de «unos 9 × 4 m» y de los
//  m² que trae cada estancia (dormitorios de 9 m² = 3,5 × 2,5 m): 141 px por metro sobre la
//  imagen de 4800 px del PDF.
//  Coordenadas en metros: x → derecha del plano, z → abajo del plano (hacia la terraza grande).
//  Muros: [x0, z0, x1, z1] (solo los tramos macizos; los huecos van en DOORS/WINDOWS/OPEN).
// ============================================================================

export const H = 2.60;          // altura libre (estimada: el plano no la da)
export const DOOR_H = 2.03;

export const LAYOUTS = [
  { id: 'a', name: 'A · Familiar: cinco dormitorios', short: 'A',
    sub: 'Se tira la medianera entre el salón azul y el dormitorio verde para hacer un salón de unos 9 × 4 m.',
    pros: ['Aprovecha casi todos los tabiques, baños y cocina actuales.', 'Salón en el centro, que separa las dos alas de dormitorios.'],
    cons: ['El vestidor no tiene ventana en el plano.', 'Cuatro baños: más de los que suele hacer falta.', 'Se cruza el salón para ir al ala este.'],
    obra: ['Tirar la medianera.', 'Puerta del salón al pasillo verde.', 'Dividir el salón verde en dormitorio y vestidor.', 'Cocina verde a lavadero.'] },
  { id: 'b', name: 'B · Zona de día al este, dormitorios al oeste', short: 'B',
    sub: 'Desaparecen el baño y el dormitorio verdes del centro del ala este para abrir cocina, comedor y salón.',
    pros: ['Cocina, comedor y salón conectados, con salida a la terraza.', 'Zona de noche apartada del ruido.', 'Tres baños.'],
    cons: ['La obra más grande: cocina, tabiques y un baño.', 'La cocina queda al fondo, lejos de la luz de la terraza grande.', 'El dormitorio 4 queda justo (unos 10 m²).'],
    obra: ['Tirar la medianera y abrir el pasillo de lado a lado.', 'Quitar el baño verde y los tabiques hacia el salón.', 'Cocina azul a lavadero y despacho.', 'Tabiques nuevos en sala de juegos y dormitorio 4.'] },
  { id: 'c', name: 'C · Suite grande y ala de niños', short: 'C',
    sub: 'Suite con vestidor y despacho al oeste, salón en el centro y los niños con su propia zona al este.',
    pros: ['Suite principal amplia, con vestidor propio.', 'Los niños tienen dos dormitorios, baño y sala de juegos.', 'Poca obra húmeda.'],
    cons: ['Solo tres dormitorios más el despacho.', 'La suite queda lejos de los niños.', 'La sala de juegos no tiene ventana en el plano.'],
    obra: ['Tirar la medianera.', 'Paso del dormitorio principal al vestidor.', 'Ampliar el hueco de la cocina al recibidor.', 'Dividir el salón verde y cocina verde a lavadero.'] },
];

// ---------------------------------------------------------------------------------- envolvente común
const SHELL = [
  // fachada norte del ala de dormitorios oeste (ventanas del baño suite y del dormitorio principal)
  [0, 7.54, 0.56, 7.78], [1.28, 7.54, 2.10, 7.78], [3.33, 7.54, 5.75, 7.78],
  [0, 7.78, 0.12, 11.95],                                        // fachada oeste
  // fachada sur (a la terraza grande)
  [0, 11.64, 0.80, 11.95], [1.59, 11.64, 2.77, 11.95], [4.11, 11.64, 7.23, 11.95], [8.58, 11.64, 9.91, 11.95],
  [11.25, 11.64, 14.11, 11.95], [16.14, 11.64, 19.97, 11.95], [21.25, 11.64, 22.65, 11.95], [23.39, 11.64, 25.37, 11.95],
  [26.66, 11.64, 28.69, 11.95], [30.56, 11.64, 31.69, 11.95],
  [31.59, 6.06, 31.69, 11.64],                                   // fachada este
  // fachada norte del centro (ventanas al patio)
  [12.71, 7.38, 15.90, 7.67], [17.09, 7.38, 18.44, 7.67], [18.44, 7.45, 19.62, 7.67], [20.71, 7.45, 21.75, 7.67],
  [21.75, 7.59, 24.36, 7.85],
  // ala norte oeste (cocina/lavadero, baño y recibidor)
  [5.48, 3.38, 8.04, 3.55], [5.48, 3.55, 5.69, 7.54], [7.89, 3.55, 8.04, 4.10], [8.04, 4.01, 9.30, 4.12],
  [9.20, 4.12, 9.30, 5.16], [9.30, 5.06, 10.73, 5.16],
  [10.73, 3.65, 12.87, 3.96], [10.73, 3.96, 10.87, 4.15], [10.73, 5.06, 10.87, 5.43], [12.70, 3.96, 12.87, 7.38],
  [5.69, 6.33, 10.87, 6.45],                                     // cocina | baño
  [9.18, 6.45, 10.87, 7.99],                                     // patinillo / pilar macizo
  [5.75, 7.99, 6.50, 8.09], [7.27, 7.99, 10.87, 8.09],           // baño | pasillo
  [5.44, 7.78, 5.75, 7.99], [5.44, 7.99, 5.56, 8.11],            // jamba del dormitorio principal
  [1.67, 7.78, 1.78, 8.10], [1.68, 8.91, 1.78, 11.64],           // baño suite | dormitorio principal
  [12.71, 7.67, 12.83, 8.13],                                    // recibidor | salón
  // ala norte este (lavadero, baño 4 / cocina, vestíbulo de servicio)
  [24.13, 3.60, 28.82, 3.90], [28.70, 3.90, 28.82, 4.80], [28.70, 5.70, 28.82, 6.16],
];
const SHELL_A = [  // ala este compartida por A y C
  [24.13, 3.90, 24.21, 6.53], [24.13, 6.53, 24.36, 7.97],
  [26.61, 3.90, 26.72, 4.95], [26.61, 5.89, 26.72, 6.53], [24.21, 6.53, 26.72, 6.63],
  [26.60, 6.63, 26.72, 7.97], [24.36, 7.97, 25.11, 8.12], [25.82, 7.97, 26.72, 8.12],
  [27.65, 6.06, 31.69, 6.16], [27.65, 6.16, 27.76, 6.68], [27.65, 7.49, 27.76, 8.04], [27.65, 8.04, 31.69, 8.21],
  [21.75, 7.85, 21.87, 8.16],
  [21.75, 8.98, 22.94, 9.13], [23.63, 8.98, 25.50, 9.13], [26.28, 9.01, 28.31, 9.13],
  [21.75, 9.13, 22.43, 11.64], [24.28, 9.13, 24.40, 11.64], [28.18, 9.13, 28.31, 11.64],
  [5.44, 9.01, 5.56, 9.18], [11.39, 9.06, 12.83, 9.18], [9.07, 9.18, 9.18, 11.64], [12.75, 9.18, 12.83, 11.64],
];

// Huecos: puertas (hoja abatible) y ventanas. r = hueco [x0,z0,x1,z1]; h = bisagra en el inicio (0) o el
// final (1) del hueco; s = hacia dónde abre (+1 = hacia +z/+x, −1 = hacia −z/−x).
const D = (name, r, h, s, ext) => ({ name, r, h, s, ext: !!ext });
const DOORS_COMMON = [
  D('Baño suite', [1.67, 8.10, 1.78, 8.91], 0, -1),
  D('Dormitorio principal', [5.44, 8.11, 5.56, 9.01], 0, -1),
  D('Baño', [6.50, 7.99, 7.27, 8.09], 0, -1),
  D('Cocina', [10.73, 5.43, 10.87, 6.33], 1, -1),
];
// Ventanas: t = 'v' ventana (antepecho 0,90), 'b' baño (antepecho 1,20), 'p' balconera (hasta el suelo)
const WIN_COMMON = (salonSouth) => [
  { r: [0.56, 7.54, 1.28, 7.78], t: 'b' }, { r: [2.10, 7.54, 3.33, 7.78], t: 'v' },
  { r: [0.80, 11.64, 1.59, 11.95], t: 'b' }, { r: [2.77, 11.64, 4.11, 11.95], t: 'v' },
  { r: [7.23, 11.64, 8.58, 11.95], t: 'v' }, { r: [9.91, 11.64, 11.25, 11.95], t: 'v' },
  { r: [14.11, 11.64, 16.14, 11.95], t: 'p' }, { r: [19.97, 11.64, 21.25, 11.95], t: salonSouth.includes(1) ? 'p' : 'v' },
  { r: [22.65, 11.64, 23.39, 11.95], t: 'b' },
  { r: [25.37, 11.64, 26.66, 11.95], t: salonSouth.includes(2) ? 'p' : 'v' }, { r: [28.69, 11.64, 30.56, 11.95], t: salonSouth.includes(3) ? 'p' : 'v' },
  { r: [15.90, 7.38, 17.09, 7.67], t: 'v' }, { r: [19.62, 7.45, 20.71, 7.67], t: 'v' },
];

// Suelo interior (madera) y techo: rectángulos de la planta
export const INTERIOR = [
  [0, 7.54, 31.69, 11.95], [5.48, 3.38, 8.04, 7.54], [8.04, 4.01, 9.30, 7.54], [9.30, 5.06, 10.73, 7.54],
  [10.73, 3.65, 12.87, 7.54], [12.71, 7.38, 21.75, 7.54], [24.13, 3.60, 28.82, 7.54], [28.82, 6.06, 31.69, 7.54],
];
// Terrazas: polígono y tramo con barandilla
export const TERRACES = [
  { pts: [[3.77, 7.54], [3.77, 6.31], [4.64, 5.26], [5.48, 5.26], [5.48, 7.54]], rail: [[3.77, 7.54], [3.77, 6.31], [4.64, 5.26], [5.48, 5.26]] },
  { pts: [[12.87, 7.38], [12.87, 5.10], [13.95, 5.10], [14.60, 6.02], [14.60, 7.38]], rail: [[12.87, 5.10], [13.95, 5.10], [14.60, 6.02], [14.60, 7.38]] },
  { pts: [[22.15, 7.59], [22.15, 6.10], [23.40, 4.95], [24.13, 4.95], [24.13, 7.59]], rail: [[22.15, 7.59], [22.15, 6.10], [23.40, 4.95], [24.13, 4.95]] },
  { pts: [[0, 11.95], [31.69, 11.95], [31.69, 14.85], [0, 14.85]], rail: [[0, 11.95], [0, 14.85], [31.69, 14.85], [31.69, 11.95]] },
];

const KITCHEN_W = [[5.69, 3.55, 8.04, 6.33], [8.04, 4.12, 9.20, 6.33], [9.20, 5.16, 10.73, 6.33]];
const TILE_COMMON = [[0.12, 7.78, 1.67, 11.64], [5.75, 6.45, 9.18, 7.99], ...KITCHEN_W, [22.43, 9.13, 24.28, 11.64]];

// Rótulos: [nombre, m² del plano, x, z]
const L = (n, a, x, z) => ({ n, a, x, z });

// ---------------------------------------------------------------------------------- mobiliario
// k = tipo, x/z = centro, w × d = huella (ancho × fondo), r = giro en grados (0 = el frente mira al sur, +z;
// 90 = al este, −90 = al oeste, 180 = al norte)
const F = (k, x, z, w, d, r = 0, o = {}) => ({ k, x, z, w, d, r, ...o });
const FURN_WEST_SLEEP = [
  // dormitorio principal
  F('bed', 2.80, 10.53, 1.60, 2.00, 90), F('night', 2.05, 9.48, 0.45, 0.40, 90),
  F('dresser', 4.23, 8.00, 0.90, 0.45, 0), F('wardrobe', 5.14, 10.45, 2.20, 0.60, -90),
  // baño suite
  F('basin', 0.37, 8.40, 0.60, 0.48, 90), F('basin', 0.37, 9.05, 0.60, 0.48, 90),
  F('wc', 0.45, 9.95, 0.38, 0.62, 90), F('bidet', 0.45, 10.50, 0.38, 0.55, 90),
  F('tub', 0.895, 11.29, 1.50, 0.70, 180),
];
const FURN_WEST_KITCHEN = [
  F('base', 6.79, 3.85, 2.20, 0.60, 0, { hob: 0.5, upper: true }), F('base', 5.99, 4.98, 0.60, 1.66, 90, { sink: 0.5 }),
  F('fridge', 5.99, 6.02, 0.60, 0.62, 90), F('table', 8.42, 5.42, 1.15, 0.72, 0), F('chair', 8.12, 4.86, 0.42, 0.42, 0),
  F('chair', 8.72, 4.86, 0.42, 0.42, 0), F('chair', 8.12, 5.98, 0.42, 0.42, 180), F('chair', 8.72, 5.98, 0.42, 0.42, 180),
  F('sideboard', 10.0, 5.80, 1.00, 0.38, -90),
];
const FURN_WEST_BATH = [F('basin', 6.00, 6.72, 0.60, 0.48, 0), F('wc', 7.05, 6.80, 0.38, 0.62, 0), F('bidet', 7.60, 6.76, 0.38, 0.55, 0), F('tub', 8.81, 7.21, 1.50, 0.72, 90)];
const BEDS_2 = (x0) => [F('bed', x0 + 0.95, 9.71, 0.90, 1.90, 90), F('bed', x0 + 0.95, 11.10, 0.90, 1.90, 90), F('night', x0 + 0.24, 10.40, 0.40, 0.40, 90)];
const FURN_BATH3 = [F('basin', 23.30, 9.38, 0.70, 0.48, 0), F('wc', 22.75, 10.25, 0.38, 0.62, 90), F('tub', 23.355, 11.27, 1.70, 0.72, 180)];
const FURN_EAST_WING_A = [
  F('base', 25.41, 4.20, 2.40, 0.60, 0, { sink: 0.3, upper: true }), F('washer', 24.55, 6.20, 0.60, 0.60, 180), F('washer', 25.20, 6.20, 0.60, 0.60, 180),
  F('shelf', 26.27, 5.70, 0.9, 0.40, -90),
  F('tub', 24.70, 7.30, 1.30, 0.62, 90), F('wc', 25.65, 6.95, 0.38, 0.62, 0), F('basin', 26.20, 6.88, 0.55, 0.45, 0),
  F('shoes', 27.20, 4.15, 0.80, 0.35, 0),
];
const FURN_SALON_AC = [
  F('rug', 14.30, 9.64, 2.40, 2.60, 0), F('sofa', 13.51, 9.64, 2.20, 0.92, 90), F('coffee', 14.75, 9.64, 0.65, 0.95, 0),
  F('dining', 19.39, 9.645, 2.10, 0.95, 0), ...[18.67, 19.39, 20.10].flatMap((x) => [F('chair', x, 8.98, 0.44, 0.44, 0), F('chair', x, 10.31, 0.44, 0.44, 180)]),
  F('lamp', 13.30, 8.20, 0.40, 0.40, 0),
];

// ---------------------------------------------------------------------------------- las tres opciones
const PLANS = {
  a: {
    walls: [...SHELL, ...SHELL_A, [5.44, 9.18, 5.56, 11.64], [7.71, 9.01, 10.58, 9.18], [5.56, 9.01, 6.90, 9.18]],
    doors: [...DOORS_COMMON,
      D('Entrada principal', [10.73, 4.15, 10.87, 5.06], 0, 1, true), D('Puerta de servicio', [28.70, 4.80, 28.82, 5.70], 0, -1, true),
      D('Dormitorio 2', [6.90, 9.01, 7.71, 9.18], 1, 1), D('Dormitorio 3', [10.58, 9.06, 11.39, 9.18], 0, 1),
      D('Salón', [12.71, 8.13, 12.83, 9.06], 0, 1), D('Pasillo este', [21.75, 8.16, 21.87, 8.98], 0, 1),
      D('Baño 3', [22.94, 8.98, 23.63, 9.13], 0, 1), D('Dormitorio 4', [25.50, 8.98, 26.28, 9.13], 1, 1),
      D('Dormitorio 5', [28.18, 8.21, 28.31, 9.01], 0, 1), D('Baño 4', [25.11, 7.97, 25.82, 8.12], 1, -1),
      D('Lavadero', [26.61, 4.95, 26.72, 5.89], 1, -1), D('Vestidor', [27.65, 6.68, 27.76, 7.49], 0, 1)],
    windows: WIN_COMMON([1]),
    tile: [...TILE_COMMON, [24.21, 3.90, 26.61, 6.53], [24.36, 6.63, 26.60, 7.97]],
    rooms: [L('Cocina', 11, 7.44, 4.75), L('Recibidor', 10, 11.79, 5.9), L('Baño', 5, 7.46, 7.55), L('Dorm. principal', 15, 3.61, 8.65),
      L('Baño suite', 6, 0.89, 9.2), L('Dorm. 2', 9, 8.19, 10.45), L('Dorm. 3', 9, 11.87, 10.45), L('Salón-comedor', 37, 17.33, 8.3),
      L('Lavadero-despensa', 7, 25.41, 5.2), L('Baño 4', 3, 25.48, 7.55), L('Vestidor / trastero', 8, 29.67, 7.1),
      L('Baño 3', 5, 23.36, 10.43), L('Dorm. 4', 10, 27.25, 10.43), L('Dorm. 5', 12, 29.97, 9.9)],
    furn: [...FURN_WEST_SLEEP, ...FURN_WEST_KITCHEN, ...FURN_WEST_BATH, ...BEDS_2(5.56), ...BEDS_2(9.18),
      F('desk', 8.30, 9.50, 1.00, 0.50, -90, { chair: false }),
      ...FURN_SALON_AC, F('tvunit', 16.52, 9.64, 1.74, 0.31, -90, { tv: true }),
      ...FURN_BATH3, ...FURN_EAST_WING_A,
      F('wardrobe', 24.68, 10.40, 2.30, 0.55, 90), F('bed', 26.06, 9.68, 0.90, 1.90, 90), F('bed', 26.06, 11.08, 0.90, 1.90, 90),
      F('wardrobe', 29.92, 7.74, 3.20, 0.60, 180), F('shelf', 31.30, 6.95, 1.20, 0.45, -90),
      F('bed', 30.59, 10.80, 1.50, 2.00, -90), F('night', 31.37, 9.55, 0.40, 0.40, -90), F('dresser', 30.24, 8.45, 1.35, 0.45, 0)],
    start: { x: 11.8, z: 4.6, yaw: 180 },
  },
  b: {
    walls: [...SHELL, [5.44, 9.18, 5.56, 11.64], [5.56, 9.01, 6.90, 9.18], [7.71, 9.01, 10.58, 9.18], [11.39, 9.06, 12.83, 9.18],
      [9.07, 9.18, 9.18, 11.64], [12.75, 9.18, 12.87, 11.64],
      [12.83, 9.01, 13.48, 9.18], [14.37, 9.01, 18.44, 9.18], [18.33, 9.13, 18.56, 11.64],
      [18.44, 8.98, 19.79, 9.13], [20.58, 8.98, 24.41, 9.13], [22.37, 9.13, 22.43, 10.00], [22.37, 10.71, 22.43, 11.64],
      [24.28, 9.13, 24.41, 11.64], [24.21, 7.77, 24.41, 8.10],
      [24.13, 3.90, 24.21, 7.85], [26.61, 3.90, 26.72, 6.16], [27.40, 6.06, 31.69, 6.16]],
    doors: [...DOORS_COMMON,
      D('Puerta de servicio', [10.73, 4.15, 10.87, 5.06], 0, 1, true), D('Entrada principal', [28.70, 4.80, 28.82, 5.70], 0, -1, true),
      D('Dormitorio 2', [6.90, 9.01, 7.71, 9.18], 1, 1), D('Dormitorio 3', [10.58, 9.06, 11.39, 9.18], 0, 1),
      D('Pasillo', [12.71, 8.13, 12.83, 9.01], 0, 1), D('Sala de juegos', [13.48, 9.01, 14.37, 9.18], 0, 1),
      D('Dormitorio 4', [19.79, 8.98, 20.58, 9.13], 0, 1), D('Baño 3', [22.37, 10.00, 22.43, 10.71], 1, 1),
      D('Salón', [24.28, 8.10, 24.41, 8.98], 0, 1), D('Vestíbulo', [26.72, 6.06, 27.40, 6.16], 0, 1)],
    windows: WIN_COMMON([2, 3]),
    tile: [...TILE_COMMON, [24.21, 3.90, 26.61, 8.0]],
    rooms: [L('Lavadero y despacho', 11, 7.44, 4.7), L('Recibidor', null, 11.79, 5.9), L('Baño', 5, 7.46, 7.55), L('Dorm. principal', 15, 3.61, 8.65),
      L('Baño suite', 6, 0.89, 9.2), L('Dorm. 2', 9, 8.19, 10.45), L('Dorm. 3', 9, 11.87, 10.45), L('Sala de juegos', 14, 15.36, 9.9),
      L('Dorm. 4', 10, 20.65, 9.6), L('Baño 3', 5, 23.36, 10.43), L('Cocina abierta', 11, 25.41, 5.7), L('Vestíbulo', null, 27.75, 4.6),
      L('Salón-comedor', 37, 27.89, 9.0)],
    furn: [...FURN_WEST_SLEEP, ...FURN_WEST_BATH, ...BEDS_2(5.56), ...BEDS_2(9.18),
      // lavadero y despacho
      F('washer', 6.05, 3.86, 0.60, 0.60, 0), F('washer', 6.70, 3.86, 0.60, 0.60, 0), F('base', 5.99, 4.70, 0.60, 1.10, 90, { sink: 0.5 }),
      F('shelf', 7.55, 3.80, 0.65, 0.45, 0),
      F('desk', 9.44, 5.50, 1.44, 0.66, 0), F('chair', 9.44, 6.0, 0.46, 0.46, 180, { office: true }),
      F('shelf', 8.20, 6.10, 1.20, 0.40, 180),
      // pasillo y sala de juegos
      F('wardrobe', 16.00, 7.84, 4.00, 0.36, 0, { h: 2.3 }),
      F('rug', 15.10, 10.10, 2.80, 1.80, 0), F('sofa', 14.97, 11.18, 2.40, 0.90, 180), F('table', 17.61, 10.58, 1.30, 0.80, 0),
      F('chair', 17.30, 10.0, 0.40, 0.40, 0), F('chair', 17.92, 10.0, 0.40, 0.40, 0), F('sidetable', 13.26, 11.40, 0.46, 0.40, 0),
      F('tvunit', 15.60, 9.40, 1.60, 0.40, 0, { tv: true }), F('shelf', 12.95, 9.85, 1.0, 0.35, 90),
      // dormitorio 4 y baño 3
      F('bed', 19.55, 10.82, 1.35, 1.90, 90), F('night', 18.83, 9.62, 0.45, 0.40, 90), F('wardrobe', 22.07, 9.58, 0.80, 0.58, -90),
      F('basin', 23.60, 9.38, 0.70, 0.48, 0), F('wc', 22.80, 9.47, 0.38, 0.62, 0), F('tub', 23.355, 11.27, 1.70, 0.72, 180),
      // cocina abierta
      F('base', 25.41, 4.19, 2.40, 0.60, 0, { hob: 0.48, upper: true }), F('base', 24.51, 5.47, 0.60, 1.96, 90, { sink: 0.5 }),
      F('fridge', 24.51, 6.76, 0.60, 0.62, 90), F('island', 26.03, 6.39, 1.05, 0.66, 0),
      F('stool', 25.75, 6.95, 0.36, 0.36, 180), F('stool', 26.30, 6.95, 0.36, 0.36, 180),
      // salón-comedor
      F('dining', 25.64, 10.29, 1.93, 0.85, 0), ...[24.99, 25.64, 26.30].flatMap((x) => [F('chair', x, 9.66, 0.44, 0.44, 0), F('chair', x, 10.92, 0.44, 0.44, 180)]),
      F('tvunit', 29.17, 7.93, 2.33, 0.36, 0, { tv: true }), F('rug', 29.90, 10.1, 2.6, 2.2, 0),
      F('sofa', 31.14, 9.99, 2.20, 0.90, -90), F('sofa', 29.60, 11.19, 1.84, 0.88, 180), F('coffee', 29.70, 9.84, 1.05, 0.76, 0),
      F('lamp', 31.25, 11.30, 0.40, 0.40, 0), F('shoes', 28.20, 4.20, 0.80, 0.35, -90)],
    start: { x: 27.6, z: 5.2, yaw: 180 },
  },
  c: {
    walls: [...SHELL, ...SHELL_A, [5.56, 9.01, 10.58, 9.18], [5.44, 9.18, 5.56, 9.64], [5.44, 11.33, 5.56, 11.64]],
    doors: [...DOORS_COMMON,
      D('Entrada principal', [10.73, 4.15, 10.87, 5.06], 0, 1, true), D('Puerta de servicio', [28.70, 4.80, 28.82, 5.70], 0, -1, true),
      D('Despacho', [10.58, 9.06, 11.39, 9.18], 0, 1),
      D('Salón', [12.71, 8.13, 12.83, 9.06], 0, 1), D('Pasillo de los niños', [21.75, 8.16, 21.87, 8.98], 0, 1),
      D('Baño de los niños', [22.94, 8.98, 23.63, 9.13], 0, 1), D('Niños 1', [25.50, 8.98, 26.28, 9.13], 1, 1),
      D('Niños 2', [28.18, 8.21, 28.31, 9.01], 0, 1), D('Baño 4', [25.11, 7.97, 25.82, 8.12], 1, -1),
      D('Lavadero', [26.61, 4.95, 26.72, 5.89], 1, -1), D('Sala de juegos', [27.65, 6.68, 27.76, 7.49], 0, 1)],
    windows: WIN_COMMON([1]),
    tile: [...TILE_COMMON, [24.21, 3.90, 26.61, 6.53], [24.36, 6.63, 26.60, 7.97]],
    rooms: [L('Cocina', 11, 7.44, 4.75), L('Recibidor', null, 11.79, 5.9), L('Aseo de día', 5, 7.46, 7.55), L('Dorm. principal', 15, 3.61, 8.65),
      L('Baño suite', 6, 0.89, 9.2), L('Vestidor', 9, 7.32, 10.45), L('Despacho / invitados', 9, 10.96, 9.95), L('Salón-comedor', 37, 17.33, 8.3),
      L('Lavadero-trastero', 7, 25.41, 5.2), L('Baño 4', 3, 25.48, 7.55), L('Sala de juegos', 10, 29.65, 7.1),
      L('Baño niños', 5, 23.36, 10.43), L('Niños 1', 10, 27.11, 10.43), L('Niños 2', 12, 29.97, 9.9)],
    furn: [...FURN_WEST_SLEEP, ...FURN_WEST_KITCHEN, ...FURN_WEST_BATH,
      // vestidor
      F('wardrobe', 7.20, 9.48, 3.10, 0.60, 0), F('wardrobe', 6.40, 11.34, 1.60, 0.60, 180), F('bench', 7.95, 10.60, 1.10, 0.40, 0),
      // despacho / invitados
      F('desk', 10.42, 11.30, 1.60, 0.62, 180), F('chair', 10.42, 10.75, 0.46, 0.46, 0, { office: true }),
      F('sofa', 12.30, 10.38, 2.00, 0.86, -90, { bed: true }), F('shelf', 9.45, 9.9, 1.2, 0.35, 90),
      // salón
      ...FURN_SALON_AC, F('sofa', 15.18, 11.18, 1.93, 0.86, 180), F('tvunit', 16.92, 9.64, 1.74, 0.32, -90, { tv: true }),
      // ala de los niños
      ...FURN_BATH3, ...FURN_EAST_WING_A,
      F('wardrobe', 24.68, 10.40, 2.30, 0.55, 90), F('bed', 26.06, 9.68, 0.90, 1.90, 90), F('bed', 26.06, 11.08, 0.90, 1.90, 90),
      F('rug', 29.6, 7.1, 2.2, 1.4, 0), F('sofa', 29.70, 6.62, 1.80, 0.85, 0), F('table', 30.95, 7.45, 0.70, 0.70, 0), F('shelf', 28.15, 7.10, 1.20, 0.38, 90),
      F('wardrobe', 31.27, 8.80, 1.15, 0.60, -90), F('desk', 29.07, 8.52, 1.34, 0.60, 0), F('chair', 29.07, 9.05, 0.44, 0.44, 180, { office: true }),
      F('bed', 30.59, 10.80, 1.50, 2.00, -90), F('night', 31.37, 9.55 + 0.05, 0.40, 0.40, -90)],
    start: { x: 11.8, z: 4.6, yaw: 180 },
  },
};
export function getPlan(id) { return PLANS[id] || PLANS.a; }
