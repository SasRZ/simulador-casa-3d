// Baños 1 y 2 y aseo exterior: sanitarios en la posición del plano.
// Memoria: plato de ducha de resina blanco, inodoro blanco, lavabo de Krion blanco
// (doble seno con encimera de Krion en el baño 1), grifería cromada.
import * as THREE from 'three';
import { box } from './helpers.js';
import { LAYOUT } from './plan.js';

const ROT = { s: 0, n: Math.PI, e: Math.PI / 2, w: -Math.PI / 2 };

// Grupo local: el "frente" mira a +z local; se gira según face ('s' = mira hacia +z del plano)
function place(G, x, z, face, build) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ROT[face]; build(g); G.add(g); return g;
}
const add = (g, ...ms) => ms.forEach((m) => g.add(m));

function toilet(M) {
  return (g) => {
    add(g,
      box(-0.18, 0.0, -0.33, 0.18, 0.40, 0.25, M.ceramic),          // taza (suspendida visualmente)
      box(-0.19, 0.40, -0.33, 0.19, 0.43, 0.27, M.ceramic),         // tapa
      box(-0.20, 0.40, -0.36, 0.20, 0.80, -0.20, M.ceramic),        // cisterna
      box(-0.05, 0.80, -0.30, 0.05, 0.81, -0.24, M.chrome));        // pulsador
  };
}
function bidet(M) {
  return (g) => add(g, box(-0.18, 0.0, -0.33, 0.18, 0.40, 0.22, M.ceramic), box(-0.02, 0.40, -0.30, 0.02, 0.52, -0.24, M.chrome));
}
function basin(M, w, d, double = false) {
  return (g) => {
    // mueble suspendido + encimera de Krion con seno(s)
    add(g, box(-w / 2, 0.30, -d / 2, w / 2, 0.82, d / 2, M.cabinet), box(-w / 2, 0.82, -d / 2, w / 2, 0.86, d / 2, M.ceramic));
    const n = double ? 2 : 1;
    for (let i = 0; i < n; i++) {
      const cx = double ? (i ? w / 4 : -w / 4) : 0;
      add(g, box(cx - 0.2, 0.862, -0.12, cx + 0.2, 0.866, 0.15, M.inoxDark));
      add(g, box(cx - 0.015, 0.86, -d / 2 + 0.04, cx + 0.015, 1.06, -d / 2 + 0.07, M.chrome), box(cx - 0.015, 1.03, -d / 2 + 0.04, cx + 0.015, 1.06, -d / 2 + 0.2, M.chrome));
      // espejo
      add(g, box(cx - 0.35, 1.15, -d / 2 - 0.002, cx + 0.35, 1.95, -d / 2 + 0.01, M.mirror));
    }
  };
}

function shower(G, M, x0, z0, x1, z1, openSide) {
  // plato de resina blanco (3 cm) y mampara de vidrio en el lado abierto
  G.add(box(x0, 0, z0, x1, 0.03, z1, M.resin));
  const h = 2.0, t = 0.01;
  const glass = M.glass;
  const scr = { e: [x1 - t, z0, x1, z0 + (z1 - z0) * 0.65], w: [x0, z0, x0 + t, z0 + (z1 - z0) * 0.65], n: [x0, z0, x0 + (x1 - x0) * 0.6, z0 + t], s: [x0, z1 - t, x0 + (x1 - x0) * 0.6, z1] }[openSide];
  const pane = box(scr[0], 0.03, scr[1], scr[2], h, scr[3], glass); pane.castShadow = false; G.add(pane);
  // rociador
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const wallSide = { e: [x0 + 0.03, cz], w: [x1 - 0.03, cz], n: [cx, z1 - 0.03], s: [cx, z0 + 0.03] }[openSide];
  G.add(box(wallSide[0] - 0.012, 0.9, wallSide[1] - 0.012, wallSide[0] + 0.012, 1.95, wallSide[1] + 0.012, M.chrome));
}

export function buildBaths(ctx) {
  const { M, G } = ctx;
  M.resin = M.resin || new THREE.MeshStandardMaterial({ color: 0xf7f6f3, roughness: 0.7 });
  M.mirror = M.mirror || new THREE.MeshStandardMaterial({ color: 0xdfe6ea, roughness: 0.02, metalness: 1.0 });
  const B = G.baths;
  if (LAYOUT === 'op4') {
    // ---- Baño junto al recibidor (x 2,175..5,31 · z 21,80..23,40): ducha al oeste, inodoro, bidé y lavabo al norte
    shower(B, M, 2.175, 21.80, 2.99, 23.40, 'e');
    place(B, 3.385, 21.80 + 0.36, 's', toilet(M));
    place(B, 3.935, 21.80 + 0.33, 's', bidet(M));
    place(B, 4.88, 21.80 + 0.225, 's', basin(M, 0.78, 0.45));
    // ---- Baño principal (x 7,91..10,126 · z 27,60..30,418): inodoro al norte, lavabo doble al este, ducha al fondo
    place(B, 8.32, 27.60 + 0.36, 's', toilet(M));
    place(B, 10.126 - 0.225, 28.60, 'w', basin(M, 1.40, 0.45, true));
    shower(B, M, 7.91, 29.45, 10.126, 30.418, 'n');
    // ---- Aseo exterior (igual que el plano)
    shower(B, M, 0.29, 17.36, 1.905, 18.112, 'n');
    place(B, 1.905 - 0.225, 16.16, 'w', basin(M, 0.70, 0.45));
    place(B, 1.905 - 0.36, 16.95, 'w', toilet(M));
    [[2.175, 21.80, 2.99, 23.40], [3.2, 21.80, 5.27, 22.30], [8.12, 27.60, 8.52, 28.20], [9.90, 27.90, 10.126, 29.30], [7.91, 29.45, 10.126, 30.418],
      [0.29, 17.36, 1.905, 18.112], [1.45, 15.76, 1.905, 17.2]].forEach(([x0, z0, x1, z1]) => ctx.colliders.push({ x0, z0, x1, z1 }));
    return;
  }
  if (LAYOUT !== 'actual') {
    // ---- Baño junto al recibidor (x 2,175..5,226 · z 21,816..23,42): ducha al oeste, inodoro y lavabo al norte
    shower(B, M, 2.175, 21.816, 3.05, 23.42, 'e');
    place(B, 3.53, 21.816 + 0.36, 's', toilet(M));
    place(B, 4.49, 21.816 + 0.225, 's', basin(M, 0.78, 0.45));
    // ---- Baño principal (x 8,69..10,126 · z 27,616..30,418): ducha al fondo, lavabo al este, inodoro al sur
    if (LAYOUT === 'op3') {
      // opción 3 (x 8,50..10,126 · z 27,515..30,418): ducha de 1,70 × 0,80 al fondo, lavabo doble al este, inodoro al sur
      shower(B, M, 8.50, 27.515, 10.126, 28.32, 's');
      place(B, 10.126 - 0.225, 29.33, 'w', basin(M, 1.70, 0.45, true));
      place(B, 8.87, 30.418 - 0.36, 'n', toilet(M));
    } else {
      shower(B, M, 8.69, 27.616, 10.126, 28.45, 's');
      place(B, 10.126 - 0.225, 29.30, 'w', basin(M, 0.70, 0.45));
      place(B, 9.15, 30.418 - 0.36, 'n', toilet(M));
    }
    // ---- Aseo exterior (igual que el plano)
    shower(B, M, 0.29, 17.36, 1.905, 18.112, 'n');
    place(B, 1.905 - 0.225, 16.16, 'w', basin(M, 0.70, 0.45));
    place(B, 1.905 - 0.36, 16.95, 'w', toilet(M));
    [[2.175, 21.816, 3.05, 23.42], [3.3, 21.816, 4.9, 22.3], ...(LAYOUT === 'op3' ? [[8.50, 27.515, 10.126, 28.32], [9.65, 28.48, 10.126, 30.18], [8.67, 29.9, 9.07, 30.418]] : [[8.69, 27.616, 10.126, 28.45], [9.65, 28.9, 10.126, 29.7], [8.95, 29.9, 9.35, 30.418]]),
      [0.29, 17.36, 1.905, 18.112], [1.45, 15.76, 1.905, 17.2]].forEach(([x0, z0, x1, z1]) => ctx.colliders.push({ x0, z0, x1, z1 }));
    return;
  }

  // ---- Baño 2 (x 2,175..5,226 · z 21,115..22,716): ducha al oeste, inodoro y bidé, lavabo al este
  shower(B, M, 2.175, 21.115, 2.98, 22.716, 'e');
  place(B, 3.41, 21.115 + 0.36, 's', toilet(M));
  place(B, 4.01, 21.115 + 0.33, 's', bidet(M));
  place(B, 4.83, 21.115 + 0.225, 's', basin(M, 0.78, 0.45));

  // ---- Baño 1 (en suite, x 2,175..5,226 · z 22,816..24,417): lavabo doble de Krion, ducha al este
  place(B, 3.63, 22.816 + 0.225, 's', basin(M, 1.40, 0.45, true));
  shower(B, M, 4.43, 22.816, 5.226, 24.417, 'w');
  place(B, 2.175 + 0.36, 23.55, 'e', toilet(M));

  // ---- Aseo exterior (x 0,056..1,905 · z 15,76..18,112): ducha al sur, lavabo al este
  shower(B, M, 0.29, 17.36, 1.905, 18.112, 'n');
  place(B, 1.905 - 0.225, 16.16, 'w', basin(M, 0.70, 0.45));
  place(B, 1.905 - 0.36, 16.95, 'w', toilet(M));

  // colisiones de los sanitarios
  [[2.175, 21.115, 2.98, 22.716], [3.2, 21.115, 5.226, 21.6], [2.93, 22.816, 4.33, 23.27], [4.43, 22.816, 5.226, 24.417], [2.175, 23.3, 2.75, 23.8],
    [0.29, 17.36, 1.905, 18.112], [1.45, 15.76, 1.905, 17.2]].forEach(([x0, z0, x1, z1]) => ctx.colliders.push({ x0, z0, x1, z1 }));
}
