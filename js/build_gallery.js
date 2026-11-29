// Porche convertido en galería acristalada (tipo invernadero), opcional y propuesta:
//  · cerramiento de vidrio de suelo a techo con perfilería negra y corredera doble hacia el jardín
//  · cubierta de vidrio inclinada (de 3,00 m junto a la fachada a 2,55 m en el frente) con vigas negras
//  · tarima de roble, alfombra de yute, sofá en L claro con cojines, sofá pequeño, mesa de centro
//    oscura, plantas grandes en cestas de mimbre y apliques de luz cálida en la fachada
// Sustituye a la pérgola, a la cristalera corredera y a los muebles del porche mientras está activa.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { PORCH } from './plan.js';
import { box, rectXZ } from './helpers.js';
import { Openable, addPickable } from './build_dwelling.js';
import { floorMaterial } from './materials.js';

const ZF = 11.66;                 // línea del frente (eje de los antiguos pilares)
const ZH = PORCH.z1;              // fachada de la casa (14,484)
const ZW = 15.484;                // el lado oeste llega hasta el aseo exterior
const X0 = PORCH.x0 + 0.03, X1 = PORCH.x1 - 0.12;
const YF = 2.55, YH = 3.00;       // altura de la cubierta en el frente y junto a la fachada
const yRoof = (z) => (z >= ZH ? YH : YF + ((z - ZF) / (ZH - ZF)) * (YH - YF));

function weaveTex(c1, c2, n = 32) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'); g.fillStyle = c1; g.fillRect(0, 0, 128, 128);
  const s = 128 / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    g.fillStyle = (i + j) % 2 ? c2 : c1; g.globalAlpha = 0.55;
    g.fillRect(i * s, j * s + ((i % 2) * s) / 2, s * 0.9, s * 0.6);
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function buildGallery(ctx) {
  const { M, G } = ctx;
  const g = new THREE.Group(); g.name = 'porche galería'; g.visible = false; G.site.add(g);
  const steel = new THREE.MeshStandardMaterial({ color: 0x17181a, roughness: 0.45, metalness: 0.4 });
  const add = (m) => { m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  const quad = (pts, mat) => {     // cuadrilátero plano a partir de 4 puntos [x,y,z]
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3));
    geo.setIndex([0, 1, 2, 0, 2, 3]); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat); m.renderOrder = 2; g.add(m); return m;
  };
  const beam = (a, b, w, h, mat = steel) => {   // viga entre dos puntos
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B);
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, L), mat);
    m.position.copy(A).add(B).multiplyScalar(0.5); m.lookAt(B); return add(m);
  };
  const cols = [];
  const collide = (b, fn = () => g.visible) => { const c = { box: b, fn }; ctx.dynColliders.push(c); cols.push(c); };

  // ---------------- suelo de tarima de roble ----------------
  const wood = floorMaterial('t-miel') || M.woodlook;
  add(rectXZ(PORCH.x0, PORCH.z0, PORCH.x1, ZH, 0.012, wood, { size: 1.2 }));
  add(rectXZ(PORCH.x0, ZH, 1.905, ZW, 0.012, wood, { size: 1.2 }));

  // ---------------- frente acristalado con corredera doble ----------------
  const D0 = 4.00, D1 = 6.95, mull = 0.06;     // alineada con la corredera de 3 m del salón
  add(box(X0, 0, ZF - 0.05, X1, 0.05, ZF + 0.05, steel));                    // carril inferior
  add(box(PORCH.x0, YF - 0.02, ZF - 0.07, PORCH.x1, YF + 0.16, ZF + 0.07, steel)); // dintel / canalón
  const fixedRun = (a, b) => {
    const n = Math.max(1, Math.round((b - a) / 1.05));
    for (let i = 0; i <= n; i++) { const x = a + ((b - a) * i) / n; add(box(x - mull / 2, 0, ZF - 0.04, x + mull / 2, YF, ZF + 0.04, steel)); }
    quad([[a, 0.05, ZF], [b, 0.05, ZF], [b, YF, ZF], [a, YF, ZF]], M.glass);
    collide({ x0: a, z0: ZF - 0.06, x1: b, z1: ZF + 0.06 });
  };
  fixedRun(X0, D0); fixedRun(D1, X1);
  // corredera: dos hojas que se abren hacia los lados
  const leaves = [[D0, (D0 + D1) / 2 + 0.03, -1], [(D0 + D1) / 2 - 0.03, D1, 1]].map(([a, b, dir], i) => {
    const lf = new THREE.Group(); lf.position.set(0, 0, ZF + (i ? 0.03 : -0.03)); g.add(lf);
    const w = b - a, h = YF - 0.07;
    [[a, a + 0.05], [b - 0.05, b]].forEach(([p, q]) => lf.add(box(p, 0.05, -0.02, q, h, 0.02, steel)));
    lf.add(box(a, 0.05, -0.02, b, 0.11, 0.02, steel), box(a, h - 0.06, -0.02, b, h, 0.02, steel));
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.1, h - 0.17), M.glass); pane.position.set((a + b) / 2, 0.11 + (h - 0.17) / 2, 0); lf.add(pane);
    return { lf, dir, w };
  });
  const dcol = { x0: D0, z0: ZF - 0.06, x1: D1, z1: ZF + 0.06 };
  const door = new Openable('Corredera de la galería', (e) => { leaves.forEach(({ lf, dir, w }) => { lf.position.x = dir * e * (w - 0.12); }); }, dcol);
  door.speed = 0.9;
  const doorRoot = new THREE.Group(); g.add(doorRoot); leaves.forEach(({ lf }) => doorRoot.add(lf));
  addPickable(ctx, doorRoot, door); ctx.openables.push(door);
  ctx.dynColliders.push({ box: dcol, fn: () => g.visible && door.blocking });

  // ---------------- laterales acristalados (la parte de arriba sigue la pendiente) ----------------
  const side = (x, z0, z1) => {
    add(box(x - 0.04, 0, z0, x + 0.04, 0.05, z1, steel));
    const n = Math.max(2, Math.round((z1 - z0) / 1.0));
    for (let i = 0; i <= n; i++) { const z = z0 + ((z1 - z0) * i) / n; add(box(x - 0.04, 0, z - mull / 2, x + 0.04, yRoof(z), z + mull / 2, steel)); }
    const zs = [z0, ...(z1 > ZH && z0 < ZH ? [ZH] : []), z1];
    for (let k = 0; k < zs.length - 1; k++) quad([[x, 0.05, zs[k]], [x, 0.05, zs[k + 1]], [x, yRoof(zs[k + 1]), zs[k + 1]], [x, yRoof(zs[k]), zs[k]]], M.glass);
    collide({ x0: x - 0.06, z0, x1: x + 0.06, z1 });
  };
  side(X1, ZF, ZH);
  side(X0, ZF, ZW);

  // ---------------- cubierta de vidrio inclinada ----------------
  quad([[PORCH.x0, YF + 0.16, ZF], [PORCH.x1, YF + 0.16, ZF], [PORCH.x1, YH, ZH], [PORCH.x0, YH, ZH]], M.glass);
  quad([[PORCH.x0, YH, ZH], [1.905, YH, ZH], [1.905, YH, ZW], [PORCH.x0, YH, ZW]], M.glass);
  const nR = Math.round((PORCH.x1 - PORCH.x0) / 1.1);
  for (let i = 0; i <= nR; i++) {
    const x = PORCH.x0 + 0.05 + ((PORCH.x1 - PORCH.x0 - 0.1) * i) / nR;
    beam([x, YF + 0.10, ZF], [x, YH - 0.06, ZH], 0.07, 0.16);
  }
  [0.05, 1.0, 1.85].forEach((x) => beam([x, YH - 0.06, ZH], [x, YH - 0.06, ZW], 0.07, 0.16));
  beam([PORCH.x0, YH - 0.06, ZH - 0.05], [PORCH.x1, YH - 0.06, ZH - 0.05], 0.10, 0.14);   // viga junto a la fachada

  // ---------------- muebles ----------------
  const fabric = new THREE.MeshStandardMaterial({ color: 0xe9e3d8, roughness: 0.95 });
  const fabric2 = new THREE.MeshStandardMaterial({ color: 0xdcd4c6, roughness: 0.95 });
  const cushionMats = [0xc0612e, 0x5f6163, 0xf4f1ea, 0xcdbfa8, 0x8a6f52].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9 }));
  const darkWood = new THREE.MeshStandardMaterial({ color: 0x2a2420, roughness: 0.55 });
  const rb = (w, h, d, r, mat, x, y, z, ry = 0) => {
    const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), mat); m.position.set(x, y, z); m.rotation.y = ry; return add(m);
  };
  // sofá en L: tramo largo contra la fachada (mira al jardín) y tramo corto contra el lateral este
  const SX0 = 7.15, SX1 = X1 - 0.06, SZ1 = ZH - 0.04, DEP = 0.98, SZ0 = 12.35;
  rb(SX1 - SX0, 0.30, DEP, 0.05, fabric2, (SX0 + SX1) / 2, 0.22, SZ1 - DEP / 2);                 // base tramo largo
  rb(DEP, 0.30, SZ1 - DEP - SZ0, 0.05, fabric2, SX1 - DEP / 2, 0.22, (SZ0 + SZ1 - DEP) / 2);     // base tramo corto
  const seatsLong = 3, wL = (SX1 - SX0 - DEP - 0.22) / seatsLong;
  for (let i = 0; i < seatsLong; i++) rb(wL - 0.02, 0.16, DEP - 0.24, 0.07, fabric, SX0 + 0.22 + wL * (i + 0.5), 0.44, SZ1 - DEP / 2 + 0.10);
  rb(DEP - 0.24, 0.16, DEP - 0.24, 0.07, fabric, SX1 - DEP / 2 + 0.10, 0.44, SZ1 - DEP / 2 + 0.10);  // rincón
  const seatsShort = 2, wS = (SZ1 - DEP - SZ0 - 0.22) / seatsShort;
  for (let i = 0; i < seatsShort; i++) rb(DEP - 0.24, 0.16, wS - 0.02, 0.07, fabric, SX1 - DEP / 2 + 0.10, 0.44, SZ0 + 0.22 + wS * (i + 0.5));
  rb(SX1 - SX0, 0.48, 0.24, 0.08, fabric, (SX0 + SX1) / 2, 0.60, SZ1 - 0.12);                    // respaldo largo
  rb(0.24, 0.48, SZ1 - SZ0, 0.08, fabric, SX1 - 0.12, 0.60, (SZ0 + SZ1) / 2);                    // respaldo corto
  rb(0.22, 0.30, DEP, 0.08, fabric, SX0 + 0.11, 0.52, SZ1 - DEP / 2);                            // brazo oeste
  rb(DEP, 0.30, 0.22, 0.08, fabric, SX1 - DEP / 2, 0.52, SZ0 + 0.11);                            // brazo norte
  // cojines
  const cush = (x, z, ry, k) => { const c = rb(0.46, 0.44, 0.14, 0.06, cushionMats[k % cushionMats.length], x, 0.72, z, ry); c.rotation.x = ry === 0 ? -0.18 : 0; c.rotation.z = ry !== 0 ? 0.18 : 0; };
  [7.75, 8.25, 9.05, 9.55, 10.15].forEach((x, i) => cush(x, SZ1 - 0.32, 0, [2, 0, 3, 1, 2][i]));
  [12.95, 13.45].forEach((z, i) => cush(SX1 - 0.32, z, Math.PI / 2, [4, 2][i]));
  collide({ x0: SX0, z0: SZ1 - DEP, x1: SX1, z1: SZ1 }); collide({ x0: SX1 - DEP, z0: SZ0, x1: SX1, z1: SZ1 });
  // sofá pequeño contra el lateral oeste, mirando al este
  const PX0 = X0 + 0.06, PD = 0.88, PZ0 = 12.25, PZ1 = 14.05;
  rb(PD, 0.30, PZ1 - PZ0, 0.05, fabric2, PX0 + PD / 2, 0.22, (PZ0 + PZ1) / 2);
  [0, 1].forEach((i) => rb(PD - 0.22, 0.16, (PZ1 - PZ0 - 0.4) / 2 - 0.02, 0.07, fabric, PX0 + PD / 2 + 0.09, 0.44, PZ0 + 0.2 + ((PZ1 - PZ0 - 0.4) / 2) * (i + 0.5)));
  rb(0.22, 0.48, PZ1 - PZ0, 0.08, fabric, PX0 + 0.11, 0.60, (PZ0 + PZ1) / 2);
  rb(PD, 0.30, 0.2, 0.08, fabric, PX0 + PD / 2, 0.52, PZ0 + 0.1); rb(PD, 0.30, 0.2, 0.08, fabric, PX0 + PD / 2, 0.52, PZ1 - 0.1);
  cush(PX0 + 0.32, 12.85, Math.PI / 2, 0); cush(PX0 + 0.32, 13.45, Math.PI / 2, 3);
  collide({ x0: PX0, z0: PZ0, x1: PX0 + PD, z1: PZ1 });
  // alfombra de yute
  const jute = new THREE.MeshStandardMaterial({ map: weaveTex('#b89c72', '#8f7550', 40), roughness: 1 });
  jute.map.repeat.set(3, 2);
  add(box(7.45, 0.012, 11.95, 10.0, 0.024, 13.40, jute));
  add(box(1.25, 0.012, 12.35, 3.15, 0.024, 13.95, jute));
  // mesa de centro oscura con bandeja y planta
  const tbl = (x0, z0, x1, z1) => {
    add(box(x0, 0.33, z0, x1, 0.38, z1, darkWood));
    [[x0 + 0.05, z0 + 0.05], [x1 - 0.09, z0 + 0.05], [x0 + 0.05, z1 - 0.09], [x1 - 0.09, z1 - 0.09]].forEach(([x, z]) => add(box(x, 0.024, z, x + 0.04, 0.33, z + 0.04, darkWood)));
    collide({ x0, z0, x1, z1 });
  };
  tbl(8.15, 12.45, 9.35, 13.05);
  const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.20, 0.03, 28), new THREE.MeshStandardMaterial({ color: 0xd9cbb0, roughness: 0.6 })); tray.position.set(8.6, 0.395, 12.75); add(tray);
  tbl(1.40, 12.80, 1.95, 13.50);
  // plantas en cestas de mimbre
  const wicker = new THREE.MeshStandardMaterial({ map: weaveTex('#a07d4e', '#6e5332', 24), roughness: 0.95 });
  const leafMats = [0x2f6b2a, 0x3f7f33, 0x255a22].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, side: THREE.DoubleSide }));
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x3b2a1c, roughness: 1 });
  const basket = (x, z, r, h) => {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.8, h, 22, 1, true), wicker); b.position.set(x, h / 2 + 0.012, z); add(b);
    const soil = new THREE.Mesh(new THREE.CircleGeometry(r * 0.95, 20), soilMat); soil.rotation.x = -Math.PI / 2; soil.position.set(x, h - 0.03, z); add(soil);
    collide({ x0: x - r, z0: z - r, x1: x + r, z1: z + r });
  };
  const leafy = (x, z, r, h, n, seed) => {   // planta de hoja grande (tipo costilla de Adán / bananera)
    basket(x, z, r, h);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + seed, tilt = 0.5 + ((i * 7) % 5) * 0.12, L = 0.55 + ((i * 3) % 4) * 0.12;
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 6), leafMats[i % 3]);
      leaf.scale.set(L * 0.42, 0.02, L * 0.6);
      const stem = L * 0.9;
      leaf.position.set(x + Math.cos(a) * Math.sin(tilt) * stem * 0.8, h + Math.cos(tilt) * stem, z + Math.sin(a) * Math.sin(tilt) * stem * 0.8);
      leaf.rotation.set(0, -a + Math.PI / 2, 0); leaf.rotateX(-tilt * 0.9);
      add(leaf);
    }
  };
  const tree = (x, z, r, h, H) => {          // olivo / ficus en cesta
    basket(x, z, r, h);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, H * 0.55, 8), new THREE.MeshStandardMaterial({ color: 0x6b5338, roughness: 1 }));
    trunk.position.set(x, h + H * 0.27, z); add(trunk);
    [[0, 0.62, 0, 0.34], [0.14, 0.78, 0.08, 0.28], [-0.12, 0.86, -0.06, 0.26], [0.04, 0.98, -0.1, 0.22]].forEach(([dx, fy, dz, s], i) => {
      const c = new THREE.Mesh(new THREE.IcosahedronGeometry(s * H * 0.55, 1), leafMats[i % 3]); c.position.set(x + dx, h + H * fy, z + dz); c.scale.y = 0.85; add(c);
    });
  };
  leafy(X1 - 0.40, 12.0, 0.26, 0.42, 9, 0.3);
  leafy(7.10, 12.00, 0.24, 0.40, 8, 1.1);
  tree(3.95, 12.05, 0.27, 0.45, 2.1);
  tree(X0 + 0.40, 14.95, 0.25, 0.42, 1.9);
  leafy(X0 + 0.38, 11.98, 0.22, 0.38, 7, 2.0);
  leafy(3.75, 14.15, 0.18, 0.32, 6, 0.7);

  // ---------------- luz cálida: apliques en la fachada ----------------
  const glow = new THREE.MeshStandardMaterial({ color: 0x222222, emissive: 0xffc98a, emissiveIntensity: 0 });
  const lights = [];
  [[3.85, ZH], [7.05, ZH], [10.25, ZH]].forEach(([x, z]) => {
    add(box(x - 0.05, 2.02, z - 0.10, x + 0.05, 2.24, z, steel));
    add(box(x - 0.035, 2.05, z - 0.105, x + 0.035, 2.21, z - 0.098, glow));
    const L = new THREE.PointLight(0xffc48a, 0, 6, 2); L.position.set(x, 2.15, z - 0.3); L.visible = false; g.add(L); lights.push(L);
  });
  // tira de luz bajo la viga de la fachada
  const led = new THREE.MeshStandardMaterial({ color: 0x333333, emissive: 0xffd7a0, emissiveIntensity: 0 });
  add(box(PORCH.x0 + 0.2, YH - 0.15, ZH - 0.12, PORCH.x1 - 0.2, YH - 0.13, ZH - 0.09, led));
  let lampsOn = false;
  const applyLights = () => { const on = lampsOn && g.visible; lights.forEach((L) => { L.visible = on; L.intensity = on ? 5 : 0; }); glow.emissiveIntensity = on ? 2.5 : 0; led.emissiveIntensity = on ? 1.6 : 0; };
  if (ctx.furn?.setLamps) {
    const orig = ctx.furn.setLamps;
    ctx.furn.setLamps = (on, lvl) => { orig(on, lvl); lampsOn = on; applyLights(); };
  }

  g.traverse((o) => { if (o.isMesh && o.material === M.glass) { o.castShadow = false; o.receiveShadow = false; } });
  ctx.setGallery = (on) => {
    g.visible = on; ctx.gallery = on;
    if (G.porchFrame) G.porchFrame.visible = !on;
    if (on) { G.porchRoof?.forEach((r) => { r.visible = false; }); if (G.porchGlass) G.porchGlass.visible = false; }
    ctx.furn?.refresh?.();
    applyLights();
  };
}
