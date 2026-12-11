// Cocina. La memoria dice que se entrega SIN muebles: esto es la distribución que dibuja
// el plano de la promotora (frente norte con fregadero bajo la ventana, frente este con
// placa, frente sur con frigorífico y columnas). Se muestra u oculta desde el panel.
import * as THREE from 'three';
import { CFG } from './config.js';
import { box } from './helpers.js';
import { LAYOUT, KITCHEN_SOUTH } from './plan.js';

export function buildKitchen(ctx) {
  const { M, G } = ctx;
  const K = CFG.kitchen, g = G.kitchen;
  const top = K.baseH + K.counterT;
  const front = M.cabinet, body = M.cabinetBody;

  // Tramo de muebles bajos: rectángulo en planta + lado del frente
  const base = (x0, z0, x1, z1, frontSide) => {
    g.add(box(x0, 0.10, z0, x1, K.baseH, z1, front));
    g.add(box(x0, K.baseH, z0, x1, top, z1, M.worktop));
    // zócalo retranqueado
    const r = 0.06, s = frontSide;
    g.add(box(s === 'w' ? x0 + r : x0, 0, s === 'n' ? z0 + r : z0, s === 'e' ? x1 - r : x1, 0.10, s === 's' ? z1 - r : z1, M.cabinetDark));
    ctx.colliders.push({ x0, z0, x1, z1 });
  };
  const upper = (x0, z0, x1, z1) => g.add(box(x0, K.upperBottom, z0, x1, K.upperTop, z1, front));
  const tall = (x0, z0, x1, z1) => { g.add(box(x0, 0, z0, x1, K.tallH, z1, front)); ctx.colliders.push({ x0, z0, x1, z1 }); };
  const splash = (x0, z0, x1, z1) => g.add(box(x0, top, z0, x1, K.upperBottom, z1, M.tileKitchen));
  if (LAYOUT === 'op4') { op4Kitchen(ctx, { base, upper, tall, splash, top }); return; }
  if (LAYOUT !== 'actual') { altKitchen(ctx, { base, upper, tall, splash, top }); return; }

  // ---- Frente norte (z 14,754..15,35): fregadero bajo la ventana (x 7,926..9,526)
  base(7.527, 14.754, 10.13, 15.35, 's');
  splash(7.527, 14.754, 10.726, 14.77);
  upper(9.55, 14.754, 10.13, 14.754 + K.upperDepth);      // a la izquierda de la ventana ya no cabe un alto
  g.add(box(8.42, top - 0.17, 14.85, 9.02, top + 0.002, 15.25, M.inoxDark));   // seno
  g.add(box(8.70, top, 14.80, 8.74, top + 0.30, 14.84, M.chrome), box(8.70, top + 0.27, 14.80, 8.74, top + 0.30, 15.0, M.chrome));
  // lavavajillas (frente inox) junto al fregadero
  g.add(box(9.05, 0.12, 15.33, 9.65, K.baseH - 0.02, 15.36, M.inox));

  // ---- Frente este (x 10,13..10,726): placa y campana; ventana z 17,466..18,165
  base(10.13, 15.35, 10.726, 19.47, 'w');
  splash(10.71, 15.35, 10.726, 19.47);
  g.add(box(10.18, top, 16.60, 10.68, top + 0.006, 17.20, M.hob));             // placa de inducción
  g.add(box(10.30, 1.60, 16.55, 10.726, 1.75, 17.25, M.inox));                // campana
  g.add(box(10.45, 1.75, 16.80, 10.70, CFG.H.lowCeiling, 17.00, M.inox));
  upper(10.726 - K.upperDepth, 15.35, 10.726, 16.45);
  upper(10.726 - K.upperDepth, 18.25, 10.726, 19.47);
  g.add(box(10.20, 0.12, 16.62, 10.70, 0.80, 16.64, M.blackGlass));            // horno bajo la placa

  // ---- Frente sur (z 19,474..20,075): frigorífico y columna + bajos con altos
  tall(9.90, 19.474, 10.726, 20.075);                                          // columna frigorífico
  g.add(box(9.92, 0.05, 19.46, 10.70, K.tallH - 0.05, 19.475, M.inox));
  base(7.527, 19.474, 9.90, 20.075, 'n');
  splash(7.527, 20.06, 9.90, 20.075);
  upper(7.527, 20.075 - K.upperDepth, 9.90, 20.075);
}

// Cocina de la opción 4 (plano definitivo V4 UA19 OP1): en L con el frente largo al este
// (fregadero junto a la esquina norte y placa en el centro), frente sur hasta el pilar y
// detrás, armarios de 0,60 que se abren al recibidor. La isla de 1,50 × 2,25 va aparte (buildIsland).
// El frigorífico no está dibujado: se propone una columna al final del frente sur, junto al salón.
function op4Kitchen(ctx, { base, upper, tall, splash, top }) {
  const { M, G } = ctx;
  const K = CFG.kitchen, g = G.kitchen;
  const xe = 10.13, zs = KITCHEN_SOUTH, zb = 19.45;
  // ---- frente este (x 10,13..10,726 · z 14,754..18,82)
  base(xe, 14.754, 10.726, zs, 'w');
  splash(10.71, 14.754, 10.726, zb);
  g.add(box(10.22, top - 0.17, 15.20, 10.62, top + 0.002, 15.85, M.inoxDark));        // fregadero
  g.add(box(10.62, top, 15.50, 10.66, top + 0.30, 15.54, M.chrome), box(10.42, top + 0.27, 15.50, 10.66, top + 0.30, 15.54, M.chrome));
  g.add(box(xe - 0.012, 0.12, 15.92, xe + 0.002, K.baseH - 0.02, 16.52, M.inox));     // lavavajillas
  g.add(box(10.18, top, 16.74, 10.68, top + 0.006, 17.33, M.hob));                     // placa
  g.add(box(xe - 0.012, 0.12, 16.78, xe + 0.002, 0.80, 17.30, M.blackGlass));          // horno bajo la placa
  g.add(box(10.30, 1.60, 16.69, 10.726, 1.75, 17.38, M.inox));                        // campana
  g.add(box(10.45, 1.75, 16.94, 10.70, CFG.H.lowCeiling, 17.14, M.inox));
  upper(10.726 - K.upperDepth, 14.754, 10.726, 16.55);
  upper(10.726 - K.upperDepth, 17.55, 10.726, zs);
  // ---- frente sur (z 18,82..19,45): columna del frigorífico junto al pilar y bajos hasta la esquina
  tall(7.50, zs, 8.15, zb);
  g.add(box(7.52, 0.05, zs - 0.014, 8.13, K.tallH - 0.05, zs, M.inox));
  base(8.15, zs, xe, zb, 'n');
  splash(8.15, zb - 0.015, 10.575, zb);
  upper(8.15, zb - K.upperDepth, xe, zb);
}

// Cocina de las opciones 1 y 2 (planta_01 / planta_02): cocina en L con el frente largo al sur
// (placa y fregadero), columna de frigorífico y bajos al este bajo la ventana, mesa de 6 al norte.
// En la opción 2 el frente sur sube 0,57 m y detrás quedan armarios que se abren al recibidor.
function altKitchen(ctx, { base, upper, tall, splash, top }) {
  const { M, G } = ctx;
  const K = CFG.kitchen, g = G.kitchen;
  const zs = KITCHEN_SOUTH, zb = LAYOUT === 'op1' ? 20.075 : 19.50;     // frente y fondo del tramo sur
  // ---- tramo sur: placa a la izquierda, lavavajillas y fregadero a la derecha
  base(7.527, zs, 10.575, zb, 'n');
  splash(7.527, zb - 0.015, 10.575, zb);
  g.add(box(8.15, top, zs + 0.06, 8.75, top + 0.006, zs + 0.56, M.hob));            // placa
  g.add(box(8.20, 0.12, zs - 0.012, 8.70, 0.80, zs + 0.002, M.blackGlass));          // horno bajo la placa
  g.add(box(8.10, 1.60, zb - 0.45, 8.80, 1.75, zb, M.inox));                         // campana
  g.add(box(8.35, 1.75, zb - 0.25, 8.55, CFG.H.lowCeiling, zb, M.inox));
  upper(7.527, zb - K.upperDepth, 8.05, zb);
  upper(8.90, zb - K.upperDepth, 10.575, zb);
  g.add(box(9.40, top - 0.17, zs + 0.10, 9.95, top + 0.002, zs + 0.50, M.inoxDark));  // seno
  g.add(box(9.66, top, zb - 0.10, 9.70, top + 0.30, zb - 0.06, M.chrome), box(9.66, top + 0.27, zb - 0.30, 9.70, top + 0.30, zb - 0.06, M.chrome));
  g.add(box(8.80, 0.12, zs - 0.012, 9.40, K.baseH - 0.02, zs + 0.002, M.inox));      // lavavajillas
  // ---- tramo este: columna del frigorífico + bajos bajo la ventana (z 17,47..18,17)
  tall(10.08, 16.75, 10.726, 17.35);
  g.add(box(10.066, 0.05, 16.77, 10.08, K.tallH - 0.05, 17.33, M.inox));
  base(10.13, 17.35, 10.726, zs, 'w');
  splash(10.71, 17.35, 10.726, zs);
  upper(10.726 - K.upperDepth, 18.25, 10.726, zs);
  buildPantry(ctx);
}

// Armarios altos opcionales en la pared este, de la esquina norte hasta la columna del
// frigorífico (z 14,754..16,75, ~2 m): una despensa con dos puertas y un desayunador
// con puertas escamoteables abiertas (encimera, cafetera, tostadora, hervidor y balda).
function buildPantry(ctx) {
  const { M, G } = ctx;
  const K = CFG.kitchen, g = new THREE.Group(); g.name = 'despensa y desayunador'; g.visible = false; G.kitchen.add(g);
  const X0 = 10.08, X1 = 10.726, Z0 = 14.754, Z1 = 16.75, ZM = (Z0 + Z1) / 2, H = K.tallH, f = X0;   // frente hacia el oeste
  const handle = (z, y0, y1) => g.add(box(f - 0.035, y0, z - 0.008, f - 0.015, y1, z + 0.008, M.inox));
  const doorLines = (z0, z1, y0, y1) => {        // juntas entre puertas (ranura oscura)
    g.add(box(f - 0.003, y0, z0, f + 0.001, y1, z0 + 0.004, M.cabinetDark));
    g.add(box(f - 0.003, y0, z1 - 0.004, f + 0.001, y1, z1, M.cabinetDark));
  };
  const despensa = (z0, z1) => {
    g.add(box(X0, 0.10, z0, X1, H, z1, M.cabinet));
    g.add(box(X0 + 0.06, 0, z0, X1, 0.10, z1, M.cabinetDark));
    const zc = (z0 + z1) / 2;
    doorLines(z0, z1, 0.10, H); g.add(box(f - 0.003, 0.10, zc - 0.002, f + 0.001, H, zc + 0.002, M.cabinetDark));
    handle(zc - 0.05, 0.95, 1.45); handle(zc + 0.05, 0.95, 1.45);
  };
  const desayunador = (z0, z1) => {
    const yb = K.baseH, yt = yb + K.counterT, yu = 1.95;
    // bajo con dos puertas y encimera
    g.add(box(X0, 0.10, z0, X1, yb, z1, M.cabinet)); g.add(box(X0 + 0.06, 0, z0, X1, 0.10, z1, M.cabinetDark));
    const zc = (z0 + z1) / 2; doorLines(z0, z1, 0.10, yb); g.add(box(f - 0.003, 0.10, zc - 0.002, f + 0.001, yb, zc + 0.002, M.cabinetDark));
    handle(zc - 0.05, yb - 0.25, yb - 0.08); handle(zc + 0.05, yb - 0.25, yb - 0.08);
    g.add(box(X0 - 0.01, yb, z0, X1, yt, z1, M.worktop));
    // hueco: fondo alicatado, costados, techo y balda
    g.add(box(X1 - 0.02, yt, z0, X1, yu, z1, M.tileKitchen));
    g.add(box(X0, yt, z0, X1, yu, z0 + 0.03, M.cabinet)); g.add(box(X0, yt, z1 - 0.03, X1, yu, z1, M.cabinet));
    g.add(box(X0 + 0.25, 1.48, z0 + 0.03, X1 - 0.02, 1.50, z1 - 0.03, M.cabinet));
    // puertas escamoteables metidas en los costados (se ve el canto)
    g.add(box(X0 - 0.02, yt + 0.02, z0 + 0.03, X0 + 0.02, yu - 0.02, z0 + 0.05, M.cabinet));
    g.add(box(X0 - 0.02, yt + 0.02, z1 - 0.05, X0 + 0.02, yu - 0.02, z1 - 0.03, M.cabinet));
    // alto
    g.add(box(X0, yu, z0, X1, H, z1, M.cabinet)); doorLines(z0, z1, yu, H); g.add(box(f - 0.003, yu, zc - 0.002, f + 0.001, H, zc + 0.002, M.cabinetDark));
    // tira LED bajo el alto
    const led = new THREE.MeshStandardMaterial({ color: 0xfff2d8, emissive: 0xffe2b0, emissiveIntensity: 0.6 });
    g.add(box(X0 + 0.04, yu - 0.012, z0 + 0.05, X0 + 0.07, yu - 0.002, z1 - 0.05, led));
    // pequeños electrodomésticos
    const za = z0 + 0.06;
    g.add(box(X0 + 0.15, yt, za, X0 + 0.50, yt + 0.36, za + 0.26, M.blackGlass));              // cafetera
    g.add(box(X0 + 0.10, yt + 0.06, za + 0.08, X0 + 0.15, yt + 0.09, za + 0.18, M.inox));     // bandeja
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.08, 16), M.worktop); cup.position.set(X0 + 0.11, yt + 0.13, za + 0.13); g.add(cup);
    g.add(box(X0 + 0.22, yt, za + 0.36, X0 + 0.50, yt + 0.19, za + 0.56, M.chrome));          // tostadora
    g.add(box(X0 + 0.27, yt + 0.19, za + 0.40, X0 + 0.45, yt + 0.192, za + 0.43, M.cabinetDark));
    g.add(box(X0 + 0.27, yt + 0.19, za + 0.49, X0 + 0.45, yt + 0.192, za + 0.52, M.cabinetDark));
    const kettle = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.24, 20), M.inox); kettle.position.set(X0 + 0.32, yt + 0.12, za + 0.73); g.add(kettle);
    // balda: tarros
    const jar = new THREE.MeshStandardMaterial({ color: 0xe8e4da, roughness: 0.2, transparent: true, opacity: 0.75 });
    [0.12, 0.30, 0.48, 0.66].forEach((dz, i) => { const j = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.16 + (i % 2) * 0.06, 16), jar); j.position.set(X0 + 0.42, 1.50 + (0.16 + (i % 2) * 0.06) / 2, z0 + 0.10 + dz); g.add(j); });
  };
  const build = (order) => {
    while (g.children.length) { const c = g.children.pop(); c.geometry?.dispose(); }
    const gap = 0.004;
    if (order === 'despensa-esquina') { despensa(Z0, ZM - gap); desayunador(ZM + gap, Z1); }
    else { desayunador(Z0, ZM - gap); despensa(ZM + gap, Z1); }
    g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  };
  ctx.dynColliders.push({ box: { x0: X0, z0: Z0, x1: X1, z1: Z1 }, fn: () => g.visible && G.kitchen.visible });
  ctx.setPantry = (mode) => { g.visible = !!mode; if (mode) build(mode); };
}

// Isla opcional (propuesta): 0,90 × 1,80 m en el centro de la cocina, con 3 taburetes hacia el salón.
// Deja 0,83 m de paso hasta la placa (frente este) y 1,6 m al norte y al sur.
export function buildIsland(ctx) {
  const { M, G } = ctx;
  const K = CFG.kitchen, top = K.baseH + K.counterT;
  const g = new THREE.Group(); g.name = 'isla'; g.visible = false; G.structure.add(g); G.island = g;
  // opción 4: la isla del plano definitivo, 1,50 × 2,25 m (x 7,74..9,24 · z 15,66..17,92), con la barra al oeste
  const OP4 = LAYOUT === 'op4';
  const x0 = OP4 ? 7.99 : 8.40, x1 = OP4 ? 9.24 : 9.30, z0 = OP4 ? 15.66 : 16.50, z1 = OP4 ? 17.92 : 18.30;
  g.add(box(x0 + 0.05, 0.10, z0 + 0.05, x1, K.baseH, z1 - 0.05, M.cabinet));      // cuerpo (frente hacia la cocina)
  g.add(box(x0 + 0.08, 0, z0 + 0.08, x1 - 0.06, 0.10, z1 - 0.08, M.cabinetDark)); // zócalo
  g.add(box(x0 - 0.25, K.baseH, z0, x1, top, z1, M.worktop));                     // encimera con vuelo de 25 cm para la barra
  // taburetes
  const seat = new THREE.MeshStandardMaterial({ color: 0x8a6a4a, roughness: 0.6 });
  (OP4 ? [16.19, 16.79, 17.39] : [16.90, 17.40, 17.90]).forEach((z) => {
    const st = new THREE.Group(); st.position.set(x0 - 0.38, 0, z); g.add(st);
    const s1 = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.17, 0.05, 20), seat); s1.position.y = 0.66; st.add(s1);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.015, 0.64, 8), M.window); l.position.set(a * 0.12, 0.32, b * 0.12); l.rotation.z = -a * 0.08; l.rotation.x = b * 0.08; st.add(l); });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.008, 6, 20), M.window); ring.rotation.x = Math.PI / 2; ring.position.y = 0.25; st.add(ring);
    st.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  });
  ctx.dynColliders.push({ box: { x0: x0 - 0.58, z0, x1, z1 }, fn: () => g.visible });
  ctx.setIsland = (on) => { g.visible = on; };
}
