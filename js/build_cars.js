// Dos coches aparcados en fila en la zona de aparcamiento, como los dibuja el plano
// de la promotora (morro hacia la casa). Modelos sencillos con las medidas aproximadas de:
//  · Hyundai Tucson (2021-) marrón: 4,50 × 1,865 × 1,65 m, batalla 2,755 m
//  · Mini Countryman (2024-) rojo con techo negro: 4,45 × 1,84 × 1,66 m, batalla 2,69 m
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { PARCEL, POOL, PLANTER } from './plan.js';

const CARS = [
  { name: 'Hyundai Tucson', x: 14.85, z: 25.10, L: 4.50, W: 1.865, H: 1.65, R: 0.36, wb: 2.755, hood: 1.15, color: 0x5a4030, roof: null, lights: 'bar' },
  { name: 'Mini Countryman', x: 14.85, z: 31.10, L: 4.45, W: 1.84, H: 1.66, R: 0.35, wb: 2.69, hood: 0.95, color: 0xb3121c, roof: 0x141414, lights: 'round' },
];

function makeCar(c) {
  const { L, W, H, R, wb, hood } = c;
  const g = new THREE.Group();
  const paint = new THREE.MeshStandardMaterial({ color: c.color, metalness: 0.55, roughness: 0.32 });
  const roofMat = c.roof != null ? new THREE.MeshStandardMaterial({ color: c.roof, metalness: 0.4, roughness: 0.35 }) : paint;
  const glass = new THREE.MeshStandardMaterial({ color: 0x1b232b, metalness: 0.3, roughness: 0.12 });
  const black = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.8 });
  const rim = new THREE.MeshStandardMaterial({ color: 0x9a9da2, metalness: 0.8, roughness: 0.35 });
  const head = new THREE.MeshStandardMaterial({ color: 0xf4f4ee, emissive: 0x333333, roughness: 0.2 });
  const tail = new THREE.MeshStandardMaterial({ color: 0xa3141b, emissive: 0x2a0000, roughness: 0.3 });
  const rb = (w, h, d, r, mat, x, y, z) => {
    const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), mat);
    m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m;
  };
  const y0 = 0.30, yb = H * 0.58;                      // bajos y línea de cintura
  const zf = -L / 2 + hood, zr = L / 2 - 0.14;         // arranque del parabrisas y portón trasero
  // carrocería baja y capó
  rb(W, yb - y0, L, 0.14, paint, 0, (y0 + yb) / 2, 0);
  rb(W - 0.06, 0.10, hood + 0.05, 0.05, paint, 0, yb + 0.02, -L / 2 + hood / 2 + 0.03).rotation.x = -0.05;
  // protecciones negras de los bajos y pasos de rueda (aire de SUV)
  [-1, 1].forEach((s) => rb(0.04, 0.14, L - 0.5, 0.02, black, s * (W / 2 + 0.005), y0 + 0.07, 0));
  [-wb / 2, wb / 2].forEach((z) => [-1, 1].forEach((s) => rb(0.05, 0.16, 2 * R + 0.20, 0.04, black, s * (W / 2 + 0.01), R + 0.12, z)));
  // cabina acristalada (algo más estrecha) y techo
  const ch = H - 0.07 - yb, cl = zr - zf;
  rb(W - 0.14, ch, cl, 0.10, glass, 0, yb + ch / 2, (zf + zr) / 2 + 0.05);
  rb(W - 0.16, 0.07, cl - 0.40, 0.03, roofMat, 0, H - 0.035, (zf + zr) / 2 + 0.15);
  // pilares A, B, C y D del color de la carrocería (o negros en el Mini, techo flotante)
  const pil = c.roof != null ? black : paint;
  [zf + 0.40, (zf + zr) / 2 + 0.10, zr - 0.35].forEach((z) => [-1, 1].forEach((s) => rb(0.05, ch - 0.06, 0.10, 0.02, pil, s * (W / 2 - 0.08), yb + ch / 2, z)));
  // barras de techo
  [-1, 1].forEach((s) => rb(0.04, 0.04, cl - 0.6, 0.015, black, s * (W / 2 - 0.20), H + 0.01, (zf + zr) / 2 + 0.15));
  // faros y pilotos
  if (c.lights === 'bar') {
    rb(W - 0.30, 0.03, 0.03, 0.01, head, 0, yb - 0.04, -L / 2 + 0.005);                 // tira LED delantera
    [-1, 1].forEach((s) => rb(0.30, 0.12, 0.03, 0.02, head, s * (W / 2 - 0.25), yb - 0.20, -L / 2 + 0.005));
    rb(W - 0.20, 0.04, 0.03, 0.01, tail, 0, yb + 0.03, L / 2 - 0.005);                  // tira trasera
    rb(0.90, 0.30, 0.03, 0.04, black, 0, y0 + 0.22, -L / 2 + 0.003);                    // calandra grande
  } else {
    [-1, 1].forEach((s) => {
      const lm = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.04, 20), head);
      lm.rotation.x = Math.PI / 2; lm.position.set(s * (W / 2 - 0.30), yb - 0.08, -L / 2 + 0.01); g.add(lm);
      rb(0.28, 0.12, 0.03, 0.02, tail, s * (W / 2 - 0.25), yb - 0.02, L / 2 - 0.005);
    });
    rb(0.70, 0.22, 0.03, 0.05, black, 0, y0 + 0.18, -L / 2 + 0.003);                    // calandra octogonal
  }
  // parachoques y retrovisores
  rb(W - 0.08, 0.16, 0.07, 0.03, black, 0, y0 + 0.02, -L / 2 + 0.02);
  rb(W - 0.08, 0.16, 0.07, 0.03, black, 0, y0 + 0.04, L / 2 - 0.02);
  [-1, 1].forEach((s) => rb(0.16, 0.10, 0.08, 0.02, c.roof != null ? roofMat : paint, s * (W / 2 + 0.06), yb + 0.10, zf + 0.35));
  // ruedas
  const tyre = new THREE.CylinderGeometry(R, R, 0.24, 24), hub = new THREE.CylinderGeometry(R * 0.62, R * 0.62, 0.245, 16);
  [-wb / 2, wb / 2].forEach((z) => [-1, 1].forEach((s) => {
    const t = new THREE.Mesh(tyre, black); t.rotation.z = Math.PI / 2; t.position.set(s * (W / 2 - 0.13), R, z); t.castShadow = true; g.add(t);
    const h = new THREE.Mesh(hub, rim); h.rotation.z = Math.PI / 2; h.position.copy(t.position); h.position.x += s * 0.005; g.add(h);
  }));
  return g;
}

// Posiciones rápidas: [x, z, giro] de cada coche (giro 0 = morro hacia la casa, 1 = 90º)
export const CAR_PRESETS = {
  plano: [[14.85, 25.10, 0], [14.85, 31.10, 0]],
  puerta: [[14.85, 29.00, 0], [14.85, 23.00, 0]],
  calle: [[14.85, 25.10, 0], [13.30, 37.60, 1]],
  dos_calle: [[9.80, 37.60, 1], [15.20, 37.60, 1]],
};

export function buildCars(ctx) {
  const state = CARS.map((c, i) => ({ i, x: c.x, z: c.z, rot: 0 }));
  const cop = POOL.coping, Lmax = Math.max(...POOL.sizes.map((q) => q.L));
  const fixed = [
    { x0: POOL.x0 - cop, z0: POOL.z0 - cop, x1: POOL.x0 + Lmax + cop, z1: POOL.z1 + cop },
    { x0: PLANTER[0], z0: PLANTER[1], x1: PLANTER[2], z1: PLANTER[3] },
  ];
  const boxOf = (st, out = {}) => {
    const { L, W } = CARS[st.i];
    const hx = (st.rot % 2 ? L : W) / 2, hz = (st.rot % 2 ? W : L) / 2;
    return Object.assign(out, { x0: st.x - hx, z0: st.z - hz, x1: st.x + hx, z1: st.z + hz });
  };
  const cols = [];
  const cars = CARS.map((c, i) => {
    const g = makeCar(c); g.position.set(c.x, 0, c.z); g.userData.carIndex = i;
    g.traverse((o) => { o.userData.carIndex = i; });
    ctx.G.site.add(g);
    const col = { box: boxOf(state[i]), fn: () => g.visible, car: i };
    cols.push(col); ctx.dynColliders.push(col);
    return g;
  });
  const place = (i) => {
    const st = state[i], g = cars[i];
    g.position.set(st.x, 0, st.z); g.rotation.y = -st.rot * Math.PI / 2;
    boxOf(st, cols[i].box);
  };
  const overlap = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.z0 < b.z1 && a.z1 > b.z0;
  const fits = (i, st) => {
    const b = boxOf(st);
    const inside = b.x0 >= PARCEL.x0 && b.x1 <= PARCEL.x1 && b.z0 >= PARCEL.z0 && b.z1 <= PARCEL.z1;
    const street = b.z0 >= PARCEL.z1 + 0.3 && b.z1 <= PARCEL.z1 + 7 && b.x0 >= PARCEL.x0 - 2 && b.x1 <= PARCEL.x1 + 2;
    if (!inside && !street) return false;
    if (fixed.some((f) => overlap(b, f))) return false;
    if (ctx.colliders.some((c) => overlap(b, c))) return false;
    if (ctx.dynColliders.some((d) => d.car !== i && d.box && overlap(b, d.box) && (d.op ? d.op.blocking : d.fn ? d.fn() : true))) return false;
    return true;
  };
  ctx.cars = {
    state, last: 0,
    index: (o) => { while (o) { if (o.userData?.carIndex !== undefined && cars[o.userData.carIndex].visible) return o.userData.carIndex; o = o.parent; } return -1; },
    // mueve con deslizamiento: si no cabe, prueba solo en x o solo en z
    move(i, x, z) {
      const st = state[i]; this.last = i;
      for (const c of [{ x, z }, { x, z: st.z }, { x: st.x, z }]) if (fits(i, { ...st, ...c })) { Object.assign(st, c); break; }
      place(i);
    },
    rotate(i = this.last) {
      const st = state[i], n = { ...st, rot: (st.rot + 1) % 2 };
      if (!fits(i, n)) return false;
      Object.assign(st, n); place(i); return true;
    },
    preset(k) { const p = CAR_PRESETS[k]; if (!p) return; p.forEach(([x, z, rot], i) => { Object.assign(state[i], { x, z, rot }); place(i); }); },
  };
  ctx.setCars = (n) => cars.forEach((g, i) => { g.visible = i < n; });
  ctx.setCars(2);
}
