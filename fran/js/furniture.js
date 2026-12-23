// Muebles sencillos para la casa de Fran. Cada pieza se dibuja en coordenadas locales:
// centro de la huella en (0,0), suelo en y = 0, frente hacia +z, ancho w en x y fondo d en z.
import * as THREE from 'three';

const std = (color, roughness = 0.7, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...extra });

function grain(base, seed) {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'); let s = seed >>> 0;
  const R = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 70; i++) {
    g.strokeStyle = `rgba(120,90,50,${0.05 + R() * 0.08})`; g.lineWidth = 0.6 + R() * 1.2;
    const y = R() * 256; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(80, y + (R() - 0.5) * 8, 170, y + (R() - 0.5) * 8, 256, y + (R() - 0.5) * 4); g.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function makeFurnMats() {
  const F = {};
  F.oak = std(0xffffff, 0.6, { map: grain('#d9bd93', 3) });
  F.white = std(0xf3f1ec, 0.5);
  F.whiteMatte = std(0xeeebe4, 0.8);
  F.fabric = std(0xb9ad9a, 1);
  F.fabric2 = std(0xc9bfae, 1);
  F.cushion = std(0x7f948a, 0.95);
  F.mustard = std(0xd2a846, 0.95);
  F.duvet = std(0xe8e3d8, 1);
  F.throw = std(0x6f8fa8, 1);
  F.kidsThrow = std(0xd98b6a, 1);
  F.pillow = std(0xfbfaf6, 1);
  F.rug = std(0xd8ccb4, 1);
  F.dark = std(0x26282b, 0.5, { metalness: 0.4 });
  F.screen = std(0x0d0f12, 0.18, { metalness: 0.3 });
  F.ceramic = std(0xfbfbfa, 0.18);
  F.chrome = std(0xdedede, 0.14, { metalness: 1.0 });
  F.inox = std(0xc4c8cb, 0.35, { metalness: 0.6 });
  F.hob = std(0x08090a, 0.1, { metalness: 0.1 });
  F.worktop = std(0xe9e6e0, 0.35);
  F.cabinet = std(0xf2f1ed, 0.45);
  F.water = new THREE.MeshPhysicalMaterial({ color: 0xbfe0ea, roughness: 0.05, transparent: true, opacity: 0.6 });
  F.mirror = std(0xd3dde2, 0.12, { metalness: 0.15 });   // sin mapa de entorno, un espejo metálico saldría negro
  F.glassDoor = std(0x23272b, 0.15, { metalness: 0.4 });
  F.leaf = std(0x4f7a4a, 0.9); F.pot = std(0xb87457, 0.9);
  F.book = [std(0x93a58d, 0.9), std(0xcbb890, 0.9), std(0x6d9aa1, 0.9), std(0xe9dfc9, 0.9), std(0xd8b04c, 0.9)];
  F.shade = std(0xf6ead2, 0.8, { side: THREE.DoubleSide });
  return F;
}

const bx = (g, w, h, d, x, y, z, m) => {
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y + h / 2, z);
  o.castShadow = o.receiveShadow = true; g.add(o); return o;
};
const cy = (g, r0, r1, h, x, y, z, m, seg = 18) => {
  const o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m); o.position.set(x, y + h / 2, z);
  o.castShadow = o.receiveShadow = true; g.add(o); return o;
};
const legs = (g, w, d, h, t, m, inset = 0.04) => {
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(g, t, h, t, sx * (w / 2 - inset), 0, sz * (d / 2 - inset), m);
};
const books = (g, F, x, y, z, n, span) => {
  let o = 0; for (let i = 0; i < n && o < span; i++) { const t = 0.025 + (i % 3) * 0.008; bx(g, t, 0.2 + (i % 2) * 0.04, 0.16, x + o, y, z, F.book[i % 5]); o += t + 0.003; }
};
const plant = (g0, F, x, z, s = 1) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); g0.add(g);
  cy(g, 0.13 * s, 0.10 * s, 0.30 * s, 0, 0, 0, F.pot);
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.28 * s, 12, 9), F.leaf); m.position.set(0, 0.58 * s, 0); m.scale.y = 1.3; m.castShadow = true; g.add(m);
  return g;
};

const B = {
  bed(it, g, F) {
    const { w, d } = it, kids = w < 1.2;
    bx(g, w, 0.28, d, 0, 0.06, 0, F.oak); legs(g, w, d, 0.06, 0.05, F.oak, 0.06);
    bx(g, w - 0.04, 0.22, d - 0.08, 0, 0.34, 0.02, F.pillow);
    bx(g, w + 0.02, 0.05, d * 0.62, 0, 0.56, d * 0.19, F.duvet);
    bx(g, w + 0.03, 0.03, 0.45, 0, 0.6, d / 2 - 0.3, kids ? F.kidsThrow : F.throw);
    bx(g, w + 0.06, 1.05, 0.07, 0, 0, -d / 2 - 0.02, F.oak);
    const n = w > 1.2 ? 2 : 1, pw = (w - 0.12) / n;
    for (let i = 0; i < n; i++) { const p = bx(g, pw - 0.06, 0.13, 0.34, -w / 2 + 0.06 + pw * (i + 0.5), 0.56, -d / 2 + 0.26, F.pillow); p.rotation.x = -0.35; }
  },
  night(it, g, F) {
    bx(g, it.w, 0.5, it.d, 0, 0, 0, F.oak); bx(g, it.w - 0.04, 0.012, it.d - 0.04, 0, 0.5, 0, F.white);
    cy(g, 0.06, 0.08, 0.04, 0, 0.51, 0, F.dark); cy(g, 0.008, 0.008, 0.3, 0, 0.55, 0, F.dark); cy(g, 0.09, 0.13, 0.18, 0, 0.8, 0, F.shade);
  },
  dresser(it, g, F) {
    bx(g, it.w, 0.06, it.d, 0, 0, 0, F.dark); bx(g, it.w, 0.74, it.d, 0, 0.06, 0, F.white); bx(g, it.w + 0.01, 0.03, it.d + 0.01, 0, 0.8, 0, F.oak);
    for (let i = 0; i < 3; i++) bx(g, it.w * 0.3, 0.015, 0.02, 0, 0.2 + i * 0.22, it.d / 2, F.dark);
    plant(g, F, it.w / 2 - 0.15, 0, 0.5).position.y += 0.83;   // maceta encima
  },
  wardrobe(it, g, F) {
    const h = it.h || 2.4, { w, d } = it;
    bx(g, w, h, d, 0, 0, 0, F.white);
    const n = Math.max(1, Math.round(w / 0.5)), dw = w / n;
    for (let i = 1; i < n; i++) bx(g, 0.006, h - 0.1, 0.01, -w / 2 + dw * i, 0.05, d / 2, F.dark);
    for (let i = 0; i < n; i++) bx(g, 0.02, 0.35, 0.02, -w / 2 + dw * (i + (i % 2 ? 0.12 : 0.88)), 0.95, d / 2 + 0.012, F.chrome);
  },
  sofa(it, g, F) {
    const { w, d } = it, arm = 0.16, seat = 0.43;
    bx(g, w, 0.08, d, 0, 0, 0, F.dark).scale.set(0.96, 1, 0.9);
    bx(g, w, seat - 0.2, d, 0, 0.06, 0, F.fabric);
    const n = Math.max(1, Math.round((w - 2 * arm) / 0.75)), cw = (w - 2 * arm) / n;
    for (let i = 0; i < n; i++) bx(g, cw - 0.02, 0.16, d - 0.24, -w / 2 + arm + cw * (i + 0.5), seat - 0.14, 0.1, F.fabric2);
    bx(g, w, 0.44, 0.2, 0, seat - 0.14, -d / 2 + 0.1, F.fabric);
    for (const s of [-1, 1]) bx(g, arm, 0.62 - 0.06, d, s * (w / 2 - arm / 2), 0.06, 0, F.fabric);
    for (const s of [-1, 1]) { const p = bx(g, 0.42, 0.38, 0.12, s * (w / 2 - arm - 0.3), seat, -d / 2 + 0.28, s < 0 ? F.cushion : F.mustard); p.rotation.x = -0.25; }
    if (it.bed) bx(g, w - 0.5, 0.03, d * 0.5, 0, seat + 0.02, 0.15, F.throw);
  },
  coffee(it, g, F) { bx(g, it.w, 0.04, it.d, 0, 0.36, 0, F.oak); legs(g, it.w, it.d, 0.36, 0.04, F.oak); books(g, F, -0.1, 0.4, 0, 3, 0.2); },
  sidetable(it, g, F) { cy(g, it.w / 2, it.w / 2, 0.03, 0, 0.5, 0, F.oak); cy(g, 0.02, 0.02, 0.5, 0, 0, 0, F.dark); cy(g, 0.15, 0.15, 0.02, 0, 0, 0, F.dark); },
  table(it, g, F) { bx(g, it.w, 0.04, it.d, 0, 0.72, 0, F.oak); legs(g, it.w, it.d, 0.72, 0.05, F.oak, 0.07); },
  dining(it, g, F) {
    bx(g, it.w, 0.04, it.d, 0, 0.72, 0, F.oak); legs(g, it.w, it.d, 0.72, 0.06, F.oak, 0.1);
    plant(g, F, 0, 0, 0.35).position.y += 0.76;
  },
  chair(it, g, F) {
    const m = it.office ? F.dark : F.oak, s = it.office ? F.fabric : F.fabric2, { w, d } = it;
    bx(g, w, 0.05, d, 0, 0.42, 0, s);
    if (it.office) { cy(g, 0.025, 0.025, 0.42, 0, 0, 0, m); cy(g, 0.25, 0.25, 0.03, 0, 0, 0, m); }
    else legs(g, w, d, 0.42, 0.03, m, 0.03);
    bx(g, w, 0.42, 0.04, 0, 0.47, -d / 2 + 0.02, s);
  },
  stool(it, g, F) { cy(g, 0.17, 0.17, 0.05, 0, 0.68, 0, F.oak); for (const a of [0, 2.1, 4.2]) cy(g, 0.012, 0.012, 0.68, Math.cos(a) * 0.12, 0, Math.sin(a) * 0.12, F.dark, 6); },
  desk(it, g, F) {
    bx(g, it.w, 0.035, it.d, 0, 0.72, 0, F.oak);
    for (const s of [-1, 1]) bx(g, 0.03, 0.72, it.d - 0.04, s * (it.w / 2 - 0.03), 0, 0, F.white);
    bx(g, 0.5, 0.32, 0.02, 0, 0.76, -it.d / 2 + 0.12, F.screen); bx(g, 0.06, 0.06, 0.12, 0, 0.755, -it.d / 2 + 0.12, F.dark);
  },
  tvunit(it, g, F) {
    bx(g, it.w, 0.42, it.d, 0, 0.04, 0, F.white); bx(g, it.w, 0.04, it.d - 0.04, 0, 0, 0, F.dark);
    bx(g, it.w + 0.01, 0.02, it.d + 0.01, 0, 0.46, 0, F.oak);
    if (it.tv) {
      const tw = Math.min(it.w - 0.1, 1.45), th = tw * 0.58;
      bx(g, 0.3, 0.02, 0.2, 0, 0.48, 0, F.dark); bx(g, 0.05, 0.12, 0.04, 0, 0.5, 0, F.dark);
      bx(g, tw, th, 0.035, 0, 0.58, 0, F.screen);
    }
  },
  sideboard(it, g, F) { bx(g, it.w, 0.85, it.d, 0, 0, 0, F.oak); bx(g, it.w - 0.06, 0.6, 0.01, 0, 0.15, it.d / 2, F.white); },
  base(it, g, F) {
    const { w, d } = it;
    bx(g, w - 0.02, 0.1, d - 0.06, 0, 0, -0.03, F.dark);
    bx(g, w, 0.76, d - 0.02, 0, 0.1, -0.01, F.cabinet);
    const n = Math.max(1, Math.round(w / 0.6)), dw = w / n;
    for (let i = 1; i < n; i++) bx(g, 0.004, 0.7, 0.01, -w / 2 + dw * i, 0.12, d / 2 - 0.01, F.dark);
    for (let i = 0; i < n; i++) bx(g, dw * 0.5, 0.015, 0.015, -w / 2 + dw * (i + 0.5), 0.8, d / 2, F.chrome);
    bx(g, w, 0.04, d, 0, 0.86, 0, F.worktop);
    if (it.hob != null) { const x = -w / 2 + it.hob * w; bx(g, 0.6, 0.008, 0.5, x, 0.9, 0, F.hob); }
    if (it.sink != null) {
      const x = -w / 2 + it.sink * w; bx(g, 0.5, 0.01, 0.4, x, 0.9, 0.02, F.inox);
      cy(g, 0.015, 0.015, 0.3, x, 0.9, -d / 2 + 0.08, F.chrome); bx(g, 0.02, 0.02, 0.18, x, 1.18, -d / 2 + 0.17, F.chrome);
    }
    if (it.upper) {
      bx(g, w, 0.72, 0.35, 0, 1.48, -d / 2 + 0.175, F.cabinet);
      for (let i = 1; i < n; i++) bx(g, 0.004, 0.7, 0.01, -w / 2 + dw * i, 1.49, -d / 2 + 0.35, F.dark);
      if (it.hob != null) bx(g, 0.6, 0.06, 0.45, -w / 2 + it.hob * w, 1.42, -d / 2 + 0.225, F.inox);
    }
  },
  fridge(it, g, F) { bx(g, it.w, 2.0, it.d, 0, 0, 0, F.inox); bx(g, 0.02, 0.9, 0.03, it.w / 2 - 0.08, 0.95, it.d / 2, F.dark); bx(g, it.w - 0.01, 0.006, 0.01, 0, 1.1, it.d / 2, F.dark); },
  island(it, g, F) { bx(g, it.w - 0.25, 0.86, it.d - 0.02, 0, 0, -0.01, F.cabinet); bx(g, it.w + 0.05, 0.04, it.d + 0.25, 0, 0.86, 0.12, F.worktop); },
  washer(it, g, F) {
    bx(g, it.w, 0.85, it.d, 0, 0, 0, F.white);
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.02, 24), F.glassDoor); r.rotation.x = Math.PI / 2; r.position.set(0, 0.42, it.d / 2 + 0.005); g.add(r);
    bx(g, it.w - 0.1, 0.06, 0.01, 0, 0.74, it.d / 2, F.dark);
  },
  shelf(it, g, F) {
    const { w, d } = it, h = 1.8;
    bx(g, w, 0.02, d, 0, 0, 0, F.oak); bx(g, w, 0.02, d, 0, h - 0.02, 0, F.oak);
    for (const s of [-1, 1]) bx(g, 0.02, h, d, s * (w / 2 - 0.01), 0, 0, F.oak);
    bx(g, w, h, 0.01, 0, 0, -d / 2 + 0.005, F.white);
    for (let i = 1; i < 5; i++) { bx(g, w - 0.04, 0.02, d - 0.02, 0, i * 0.36, 0, F.oak); books(g, F, -w / 2 + 0.05, i * 0.36 + 0.02 - 0.36 + 0.02, 0, 6 + (i % 3) * 3, w * 0.6); }
  },
  shoes(it, g, F) { bx(g, it.w, 1.0, it.d, 0, 0, 0, F.white); bx(g, it.w + 0.01, 0.02, it.d + 0.01, 0, 1.0, 0, F.oak); },
  bench(it, g, F) { bx(g, it.w, 0.04, it.d, 0, 0.42, 0, F.oak); legs(g, it.w, it.d, 0.42, 0.04, F.oak); bx(g, it.w - 0.06, 0.06, it.d - 0.04, 0, 0.46, 0, F.fabric2); },
  basin(it, g, F) {
    const { w, d } = it;
    bx(g, w, 0.45, d, 0, 0.4, 0, F.oak);
    bx(g, w * 0.75, 0.12, d * 0.7, 0, 0.85, 0.02, F.ceramic);
    cy(g, 0.012, 0.012, 0.22, 0, 0.97, -d / 2 + 0.07, F.chrome);
    bx(g, w * 0.95, 0.75, 0.02, 0, 1.15, -d / 2 - 0.005, F.mirror);
  },
  wc(it, g, F) {
    const d = it.d;
    bx(g, 0.34, 0.4, 0.16, 0, 0.4, -d / 2 + 0.08, F.ceramic);
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.4, 20), F.ceramic); b.scale.z = 1.25; b.position.set(0, 0.2, 0.06); b.castShadow = true; g.add(b);
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 20), F.white); s.scale.z = 1.25; s.position.set(0, 0.415, 0.06); g.add(s);
  },
  bidet(it, g, F) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.16, 0.4, 20), F.ceramic); b.scale.z = 1.25; b.position.set(0, 0.2, 0.04); b.castShadow = true; g.add(b); cy(g, 0.012, 0.012, 0.12, 0, 0.4, -it.d / 2 + 0.06, F.chrome); },
  tub(it, g, F) {
    const { w, d } = it, t = 0.06;
    bx(g, w, 0.55, t, 0, 0, -d / 2 + t / 2, F.ceramic); bx(g, w, 0.55, t, 0, 0, d / 2 - t / 2, F.ceramic);
    bx(g, t, 0.55, d, -w / 2 + t / 2, 0, 0, F.ceramic); bx(g, t, 0.55, d, w / 2 - t / 2, 0, 0, F.ceramic);
    bx(g, w - 2 * t, 0.06, d - 2 * t, 0, 0, 0, F.ceramic); bx(g, w - 2 * t, 0.01, d - 2 * t, 0, 0.4, 0, F.water);
    cy(g, 0.015, 0.015, 0.3, -w / 2 + 0.05, 0.55, 0, F.chrome);
  },
  rug(it, g, F) { const m = bx(g, it.w, 0.012, it.d, 0, 0.002, 0, F.rug); m.castShadow = false; },
  lamp(it, g, F) { cy(g, 0.14, 0.14, 0.02, 0, 0, 0, F.dark); cy(g, 0.012, 0.012, 1.45, 0, 0.02, 0, F.dark); cy(g, 0.16, 0.22, 0.28, 0, 1.4, 0, F.shade); },
};

export function buildFurnitureItem(it, F) {
  const g = new THREE.Group();
  (B[it.k] || B.table)(it, g, F);
  g.position.set(it.x, 0, it.z);
  g.rotation.y = (it.r || 0) * Math.PI / 180;
  return g;
}
