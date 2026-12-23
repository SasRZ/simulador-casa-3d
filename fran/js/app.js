// Simulador 3D de la casa de Fran: solo el interior, con las distribuciones A, B y C.
// Reutiliza el motor del simulador principal (Three.js, texturas de materials.js y utilidades de helpers.js),
// pero no carga nada de la casa de Entrenúcleos.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { box, rectXZ, angleOf, shortAngleDelta } from '../../js/helpers.js';
import { makeMaterials, floorMaterial, FLOOR_OPTIONS, setAnisotropy, setMaxTexture } from '../../js/materials.js';
import { H, DOOR_H, LAYOUTS, INTERIOR, TERRACES, getPlan } from './plan.js';
import { makeFurnMats, buildFurnitureItem } from './furniture.js';

const $ = (id) => document.getElementById(id);
const DEG = Math.PI / 180;
const CX = 15.85, CZ = 8.8;                     // centro aproximado de la vivienda
const OX = document.body.classList.contains('touch') ? 0 : -3.2;   // deja la casa a la derecha del panel
const STORE = 'fran-casa-v1';
const WIN_T = { v: { sill: 0.90, head: 2.20 }, b: { sill: 1.20, head: 2.00 }, p: { sill: 0, head: 2.20 } };
const WALL_COLORS = [
  { id: 'blanco', name: 'Blanco roto', c: 0xf2f0ec }, { id: 'lino', name: 'Lino', c: 0xece4d6 },
  { id: 'gris', name: 'Gris perla', c: 0xe2e1dd }, { id: 'arena', name: 'Arena', c: 0xe6d9c3 },
  { id: 'salvia', name: 'Verde salvia suave', c: 0xdfe5d8 }, { id: 'azul', name: 'Azul niebla', c: 0xdde4ea },
];

let saved = {}; try { saved = JSON.parse(localStorage.getItem(STORE) || '{}'); } catch (e) { /* */ }
const save = () => { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) { /* */ } };
const qp = new URLSearchParams(location.search);
const okLayout = (v) => LAYOUTS.some((l) => l.id === v);
const state = {
  dist: okLayout((qp.get('op') || '').toLowerCase()) ? qp.get('op').toLowerCase() : okLayout(saved.dist) ? saved.dist : 'a',
  floor: saved.floor || 't-natural', wall: saved.wall || 'blanco',
  labels: saved.labels !== false, areas: saved.areas !== false, furn: saved.furn !== false, doorsOpen: saved.doorsOpen !== false,
};

// ------------------------------------------------------------------------------ renderizador
const touch = document.body.classList.contains('touch');
const lite = touch || qp.get('ligero') === '1';
if (lite) document.body.classList.add('lite');
const canvas = $('c');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: !touch, powerPreference: 'high-performance' }); }
catch (e) { renderer = new THREE.WebGLRenderer({ canvas, antialias: false }); }
renderer.setPixelRatio(lite ? 1 : Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.85;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
setAnisotropy(lite ? 2 : 8); if (lite) setMaxTexture(512);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xc9d6e2);
const M = makeMaterials();
const FM = makeFurnMats();
M.cut = new THREE.MeshStandardMaterial({ color: 0x3a3a3c, roughness: 0.9 });
M.extDoor = new THREE.MeshStandardMaterial({ color: 0x3b3e42, roughness: 0.5, metalness: 0.3 });
M.groundOut = new THREE.MeshStandardMaterial({ color: 0xd3dacb, roughness: 1 });
M.ceilF = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, emissive: 0x77746f });
M.handle = new THREE.MeshStandardMaterial({ color: 0xcfcfcf, roughness: 0.2, metalness: 1 });

// Luz: cielo + sol fijo (la orientación real de la casa de Fran no se conoce)
const hemi = new THREE.HemisphereLight(0xeef4ff, 0xb9ad98, 1.6); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff3e2, 2.6);
sun.position.set(CX - 14, 30, CZ + 18); sun.target.position.set(CX, 0, CZ); scene.add(sun, sun.target);
sun.castShadow = true; sun.shadow.mapSize.set(lite ? 1024 : 2048, lite ? 1024 : 2048);
Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 14, bottom: -14, near: 1, far: 90 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
const fill = new THREE.AmbientLight(0xffffff, 0.35); scene.add(fill);

const ground = rectXZ(-40, -30, 72, 50, -0.08, M.groundOut, { size: 4 }); scene.add(ground);

// ------------------------------------------------------------------------------ construcción
const root = new THREE.Group(); scene.add(root);
let colliders = [], doors = [], ceilings = [], furnGroup = null, labelEls = [], rooms = [];

function disposeTree(o) { o.traverse((m) => { if (m.geometry) m.geometry.dispose(); }); }
function shapeXZ(pts, y, mat, size = 1.2) {
  const s = new THREE.Shape(); pts.forEach(([x, z], i) => (i ? s.lineTo(x, -z) : s.moveTo(x, -z)));
  const g = new THREE.ShapeGeometry(s); const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / size, uv.getY(i) / size);
  g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, mat); m.position.y = y; m.receiveShadow = true; return m;
}
const wallMats = () => [M.wall, M.wall, M.cut, M.wall, M.wall, M.wall];
function wallBox(x0, y0, z0, x1, y1, z1) { const m = box(x0, y0, z0, x1, y1, z1, wallMats()); return m; }
function seg(g, a, b, y0, h, t, mat) {   // pieza alargada entre dos puntos del plano
  const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
  const m = new THREE.Mesh(new THREE.BoxGeometry(L, h, t), mat);
  m.position.set((a[0] + b[0]) / 2, y0 + h / 2, (a[1] + b[1]) / 2); m.rotation.y = angleOf(dx, dz); m.castShadow = true; g.add(m); return m;
}

function build() {
  root.children.slice().forEach((c) => { root.remove(c); disposeTree(c); });
  colliders = []; doors = []; ceilings = [];
  const P = getPlan(state.dist);
  const G = new THREE.Group(); root.add(G);

  // suelos
  const fm = floorMaterial(state.floor) || M.wood;
  INTERIOR.forEach(([x0, z0, x1, z1]) => G.add(rectXZ(x0, z0, x1, z1, 0, fm)));
  const tm = floorMaterial('p-perla') || M.bath1Floor;
  P.tile.forEach(([x0, z0, x1, z1]) => G.add(rectXZ(x0, z0, x1, z1, 0.004, tm)));
  TERRACES.forEach((t) => {
    G.add(shapeXZ(t.pts, -0.03, M.terrace));
    for (let i = 0; i < t.rail.length - 1; i++) {
      seg(G, t.rail[i], t.rail[i + 1], 0, 0.92, 0.02, M.glassTerrace);
      seg(G, t.rail[i], t.rail[i + 1], 0.92, 0.05, 0.06, M.railing);
      seg(G, t.rail[i], t.rail[i + 1], -0.03, 0.06, 0.08, M.railing);
    }
  });
  // techos (solo se ven desde dentro: miran hacia abajo)
  INTERIOR.forEach(([x0, z0, x1, z1]) => { const c = rectXZ(x0, z0, x1, z1, H, M.ceilF, { up: false }); c.receiveShadow = false; ceilings.push(c); G.add(c); });

  // muros
  P.walls.forEach(([x0, z0, x1, z1]) => { G.add(wallBox(x0, 0, z0, x1, H, z1)); colliders.push([x0, z0, x1, z1]); });

  // ventanas
  P.windows.forEach(({ r: [x0, z0, x1, z1], t }) => {
    const T = WIN_T[t], horiz = (x1 - x0) >= (z1 - z0);
    if (T.sill > 0) G.add(wallBox(x0, 0, z0, x1, T.sill, z1));
    G.add(wallBox(x0, T.head, z0, x1, H, z1));
    colliders.push([x0, z0, x1, z1]);
    const f = 0.05, mid = horiz ? (z0 + z1) / 2 : (x0 + x1) / 2;
    const A0 = horiz ? x0 : z0, A1 = horiz ? x1 : z1;
    const piece = (a0, a1, y0, y1, mat, th = 0.06) => { const m = horiz ? box(a0, y0, mid - th / 2, a1, y1, mid + th / 2, mat) : box(mid - th / 2, y0, a0, mid + th / 2, y1, a1, mat); G.add(m); return m; };
    piece(A0, A0 + f, T.sill, T.head, M.window); piece(A1 - f, A1, T.sill, T.head, M.window);
    piece(A0, A1, T.sill, T.sill + f, M.window); piece(A0, A1, T.head - f, T.head, M.window);
    const n = (A1 - A0) > 1.0 ? 2 : 1;
    for (let i = 1; i < n; i++) { const a = A0 + (A1 - A0) * i / n; piece(a - f / 2, a + f / 2, T.sill, T.head, M.window); }
    piece(A0 + f, A1 - f, T.sill + f, T.head - f, M.glass, 0.012).castShadow = false;
    if (t === 'v' || t === 'b') piece(A0 - 0.02, A1 + 0.02, T.sill - 0.02, T.sill + 0.01, M.white, (horiz ? z1 - z0 : x1 - x0) + 0.05);
  });

  // puertas
  P.doors.forEach((d) => {
    const [x0, z0, x1, z1] = d.r, horiz = (x1 - x0) >= (z1 - z0);
    G.add(wallBox(x0, DOOR_H, z0, x1, H, z1));
    const L = (horiz ? x1 - x0 : z1 - z0) - 0.03, th = d.ext ? 0.06 : 0.04;
    const hinge = horiz ? [d.h ? x1 - 0.015 : x0 + 0.015, (z0 + z1) / 2] : [(x0 + x1) / 2, d.h ? z1 - 0.015 : z0 + 0.015];
    const closedDir = horiz ? [d.h ? -1 : 1, 0] : [0, d.h ? -1 : 1];
    const openDir = horiz ? [0, d.s] : [d.s, 0];
    const pivot = new THREE.Group(); pivot.position.set(hinge[0], 0, hinge[1]);
    const mat = d.ext ? M.extDoor : M.door;
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(L, DOOR_H - 0.01, th), mat);
    leaf.position.set(L / 2, (DOOR_H - 0.01) / 2, 0); leaf.castShadow = leaf.receiveShadow = true; pivot.add(leaf);
    for (const s of [-1, 1]) { const hd = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.02, 0.02), M.handle); hd.position.set(L - 0.08, 1.0, s * (th / 2 + 0.03)); pivot.add(hd); }
    G.add(pivot);
    const a0 = angleOf(closedDir[0], closedDir[1]), a1 = angleOf(openDir[0], openDir[1]);
    const door = { name: d.name, pivot, leaf, a0, a1, t: state.doorsOpen ? 1 : 0, target: state.doorsOpen ? 1 : 0, rect: d.r };
    leaf.userData.door = door;
    door.apply = () => { pivot.rotation.y = a0 + shortAngleDelta(a0, a1) * door.t; };
    door.apply(); doors.push(door);
  });

  // muebles
  furnGroup = new THREE.Group(); furnGroup.visible = state.furn; G.add(furnGroup);
  P.furn.forEach((it) => furnGroup.add(buildFurnitureItem(it, FM)));

  rooms = P.rooms;
  makeLabels();
  makeRoomChips();
  applyWallColor();
  setCeilings();
  showInfo();
}

// ------------------------------------------------------------------------------ cámaras y navegación
const persp = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.05, 500);
const ortho = new THREE.OrthographicCamera(-10, 10, 10, -10, 0.1, 200);
ortho.up.set(0, 0, -1);
let camera = persp, mode = 'orbit', topShift = 0;
const orbitHome = () => { const f = Math.max(1, 1.35 / (innerWidth / innerHeight)); persp.position.set(CX + OX + 3 * f, 25 * f, CZ + 17 * f); orbit.target.set(CX + OX, 0, CZ); orbit.update(); };
const orbit = new OrbitControls(persp, canvas);
orbit.enableDamping = true; orbit.dampingFactor = 0.08;
orbit.maxPolarAngle = Math.PI * 0.495; orbit.minDistance = 1; orbit.maxDistance = 120; orbit.screenSpacePanning = true; orbitHome();
const topCtl = new OrbitControls(ortho, canvas);
topCtl.enableRotate = false; topCtl.screenSpacePanning = true; topCtl.zoomToCursor = true;
topCtl.mouseButtons = { LEFT: THREE.MOUSE.PAN, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN };
topCtl.touches = { ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_PAN }; topCtl.enabled = false;

const walk = { pos: new THREE.Vector3(11.8, 0, 4.6), yaw: 180 * DEG, pitch: -4 * DEG, eye: 1.62, keys: {}, joy: { x: 0, y: 0 }, r: 0.22 };

function resize() {
  const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false);
  persp.aspect = w / h; persp.updateProjectionMatrix();
  // Planta: que quepa la casa entera (34 × 13 m) en la parte de la pantalla que no tapa el panel
  const pw = touch ? 0 : 330, mpp = Math.max(34 / Math.max(200, w - pw), 13 / h);
  const hw = (w / 2) * mpp, hh = (h / 2) * mpp;
  Object.assign(ortho, { left: -hw, right: hw, top: hh, bottom: -hh }); ortho.updateProjectionMatrix();
  topShift = -(pw / 2) * mpp;
}
addEventListener('resize', resize);

function setCeilings() { ceilings.forEach((c) => { c.visible = mode === 'walk'; }); }
function setMode(m) {
  if (m === 'walk' && mode !== 'walk') {
    const P = getPlan(state.dist);
    if (!walk.placed) { walk.pos.set(P.start.x, 0, P.start.z); walk.yaw = P.start.yaw * DEG; walk.placed = true; }
  }
  mode = m;
  orbit.enabled = m === 'orbit'; topCtl.enabled = m === 'top';
  camera = m === 'top' ? ortho : persp;
  if (m === 'orbit') orbitHome();
  if (m === 'top') { ortho.zoom = 1; ortho.updateProjectionMatrix(); ortho.position.set(CX + topShift, 60, CZ); topCtl.target.set(CX + topShift, 0, CZ); ortho.lookAt(topCtl.target); topCtl.update(); }
  document.querySelectorAll('#mode-seg button').forEach((b) => b.classList.toggle('on', b.dataset.mode === m));
  $('joy').hidden = !(m === 'walk' && touch);
  $('crosshair').hidden = m !== 'walk' || touch;
  sun.intensity = m === 'walk' ? 1.8 : 2.6; hemi.intensity = m === 'walk' ? 2.2 : 1.6; fill.intensity = m === 'walk' ? 0.8 : 0.35;
  setCeilings();
  $('help').textContent = m === 'walk'
    ? (touch ? 'Joystick para andar · arrastra para mirar · toca una puerta para abrirla o cerrarla' : 'WASD o flechas para andar · arrastra para mirar · clic en una puerta para abrirla o cerrarla · doble clic en el suelo para ir allí')
    : m === 'top' ? 'Arrastra para moverte · rueda o pellizco para acercar · clic en una puerta para abrirla o cerrarla'
      : 'Arrastra para girar · botón derecho o dos dedos para desplazar · rueda o pellizco para acercar';
}

function blocked(x, z) {
  const r = walk.r;
  for (const [x0, z0, x1, z1] of colliders) if (x > x0 - r && x < x1 + r && z > z0 - r && z < z1 + r) return true;
  for (const d of doors) if (d.t < 0.5) { const [x0, z0, x1, z1] = d.rect; if (x > x0 - r && x < x1 + r && z > z0 - r && z < z1 + r) return true; }
  return false;
}
function walkTo(x, z) { walk.pos.set(x, 0, z); }

// arrastrar para mirar / clic en puertas
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
let drag = null;
function pick(e) {
  const rc = canvas.getBoundingClientRect();
  ndc.set(((e.clientX - rc.left) / rc.width) * 2 - 1, -((e.clientY - rc.top) / rc.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  return ray;
}
canvas.addEventListener('pointerdown', (e) => {
  drag = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, id: e.pointerId, moved: false };
});
addEventListener('pointermove', (e) => {
  if (!drag || drag.id !== e.pointerId) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY;
  if (Math.abs(e.clientX - drag.sx) + Math.abs(e.clientY - drag.sy) > 6) drag.moved = true;
  if (mode === 'walk') {
    const k = touch ? 0.006 : 0.004;
    walk.yaw += dx * k; walk.pitch = Math.max(-1.2, Math.min(1.2, walk.pitch + dy * k));
  }
});
addEventListener('pointerup', (e) => {
  if (!drag || drag.id !== e.pointerId) return;
  const wasClick = !drag.moved; drag = null;
  if (!wasClick) return;
  const hits = pick(e).intersectObjects(doors.map((d) => d.leaf), false);
  if (hits.length && (mode !== 'walk' || hits[0].distance < 6)) {
    const d = hits[0].object.userData.door; d.target = d.target > 0.5 ? 0 : 1; poke();
  }
});
canvas.addEventListener('dblclick', (e) => {
  if (mode === 'walk' || mode === 'orbit') {
    const hit = pick(e).intersectObject(root, true).find((h) => h.face && h.face.normal && Math.abs(h.point.y) < 0.05);
    if (hit) {
      if (mode === 'orbit') setMode('walk');
      if (!blocked(hit.point.x, hit.point.z)) walkTo(hit.point.x, hit.point.z);
    }
  }
});
addEventListener('keydown', (e) => { if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return; walk.keys[e.code] = true; });
addEventListener('keyup', (e) => { walk.keys[e.code] = false; });
// joystick táctil
(() => {
  const j = $('joy'), k = $('joy-knob'); let id = null, cx = 0, cy = 0;
  j.addEventListener('pointerdown', (e) => { id = e.pointerId; const r = j.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; j.setPointerCapture(id); e.stopPropagation(); });
  j.addEventListener('pointermove', (e) => {
    if (e.pointerId !== id) return; let dx = e.clientX - cx, dy = e.clientY - cy; const L = Math.hypot(dx, dy), R = 50;
    if (L > R) { dx *= R / L; dy *= R / L; } k.style.transform = `translate(${dx}px,${dy}px)`; walk.joy.x = dx / R; walk.joy.y = dy / R;
  });
  const end = () => { id = null; k.style.transform = ''; walk.joy.x = walk.joy.y = 0; };
  j.addEventListener('pointerup', end); j.addEventListener('pointercancel', end);
})();

function updateWalk(dt) {
  const K = walk.keys; let f = 0, s = 0;
  if (K.KeyW || K.ArrowUp) f += 1; if (K.KeyS || K.ArrowDown) f -= 1;
  if (K.KeyD) s += 1; if (K.KeyA) s -= 1;
  if (K.ArrowLeft) walk.yaw += 1.8 * dt; if (K.ArrowRight) walk.yaw -= 1.8 * dt;
  f -= walk.joy.y; s += walk.joy.x;
  const sp = (K.ShiftLeft || K.ShiftRight ? 2.6 : 1.4) * dt;
  const fx = -Math.sin(walk.yaw), fz = -Math.cos(walk.yaw);
  const dx = (fx * f - fz * s) * sp, dz = (fz * f + fx * s) * sp;
  if (dx && !blocked(walk.pos.x + dx, walk.pos.z)) walk.pos.x += dx;
  if (dz && !blocked(walk.pos.x, walk.pos.z + dz)) walk.pos.z += dz;
  persp.position.set(walk.pos.x, walk.eye, walk.pos.z);
  persp.rotation.set(0, 0, 0); persp.rotation.order = 'YXZ'; persp.rotation.y = walk.yaw; persp.rotation.x = walk.pitch;
  return !!(f || s || K.ArrowLeft || K.ArrowRight);
}

// ------------------------------------------------------------------------------ rótulos
function makeLabels() {
  const L = $('labels'); L.innerHTML = '';
  labelEls = rooms.map((r) => {
    const el = document.createElement('div');
    el.innerHTML = `${r.n}${r.a ? `<small class="area">${r.a} m²</small>` : ''}`;
    L.appendChild(el); return { el, p: new THREE.Vector3(r.x, 1.2, r.z) };
  });
  applyLabelVis();
}
function applyLabelVis() { $('labels').hidden = !state.labels; document.body.classList.toggle('no-areas', !state.areas); }
const v3 = new THREE.Vector3();
function updateLabels() {
  if (!state.labels) return;
  const w = innerWidth, h = innerHeight;
  labelEls.forEach(({ el, p }) => {
    v3.copy(p); if (mode === 'top') v3.y = 0;
    const dist = camera.position.distanceTo(v3);
    v3.project(camera);
    const vis = v3.z < 1 && Math.abs(v3.x) < 1.1 && Math.abs(v3.y) < 1.1 && (mode !== 'walk' || dist < 9);
    el.style.display = vis ? '' : 'none';
    if (vis) { el.style.left = `${(v3.x * 0.5 + 0.5) * w}px`; el.style.top = `${(-v3.y * 0.5 + 0.5) * h}px`; el.style.opacity = mode === 'walk' ? Math.max(0.25, 1 - dist / 9) : 1; }
  });
}

// ------------------------------------------------------------------------------ panel
function makeRoomChips() {
  const c = $('rooms'); c.innerHTML = '';
  rooms.forEach((r) => {
    const b = document.createElement('button'); b.textContent = r.n;
    b.onclick = () => {
      walk.placed = true; setMode('walk');
      let x = r.x, z = r.z;
      for (let i = 0; i < 40 && blocked(x, z); i++) { x = r.x + Math.cos(i) * 0.05 * i; z = r.z + Math.sin(i) * 0.05 * i; }
      walkTo(x, z); poke();
      if (touch) togglePanel(true);
    };
    c.appendChild(b);
  });
}
function showInfo() {
  const l = LAYOUTS.find((q) => q.id === state.dist);
  $('dist-sub').textContent = l.sub;
  const li = (a) => a.map((t) => `<li>${t}</li>`).join('');
  $('dist-info').innerHTML = `<h3 class="sub">A favor</h3><ul>${li(l.pros)}</ul><h3 class="sub">En contra</h3><ul>${li(l.cons)}</ul><h3 class="sub">Obra necesaria</h3><ul>${li(l.obra)}</ul>`;
  const u = new URL(location.href); u.searchParams.set('op', state.dist); history.replaceState(null, '', u);
}
function applyWallColor() { const c = WALL_COLORS.find((q) => q.id === state.wall) || WALL_COLORS[0]; M.wall.color.setHex(c.c); }
function togglePanel(hide) { $('panel').classList.toggle('hidden', hide ?? !$('panel').classList.contains('hidden')); }

function initUI() {
  const sel = $('opt-dist');
  LAYOUTS.forEach((l) => { const o = document.createElement('option'); o.value = l.id; o.textContent = l.name; sel.appendChild(o); });
  sel.value = state.dist;
  sel.onchange = () => { state.dist = sel.value; save(); walk.placed = false; build(); if (mode === 'walk') setMode('walk'); poke(); };
  document.querySelectorAll('#mode-seg button').forEach((b) => { b.onclick = () => { setMode(b.dataset.mode); poke(); }; });
  const chk = (id, key, fn) => { const e = $(id); e.checked = state[key]; e.onchange = () => { state[key] = e.checked; save(); fn(); poke(); }; };
  chk('q-labels', 'labels', applyLabelVis);
  chk('q-areas', 'areas', applyLabelVis);
  chk('q-furn', 'furn', () => { if (furnGroup) furnGroup.visible = state.furn; });
  chk('q-doors', 'doorsOpen', () => doors.forEach((d) => { d.target = state.doorsOpen ? 1 : 0; }));
  const fs = $('opt-floor');
  FLOOR_OPTIONS.forEach((g) => {
    const og = document.createElement('optgroup'); og.label = g.group;
    g.items.forEach((it) => { const o = document.createElement('option'); o.value = it.id; o.textContent = it.name; og.appendChild(o); });
    fs.appendChild(og);
  });
  fs.value = state.floor; fs.onchange = () => { state.floor = fs.value; save(); build(); poke(); };
  const ws = $('opt-wall');
  WALL_COLORS.forEach((c) => { const o = document.createElement('option'); o.value = c.id; o.textContent = c.name; ws.appendChild(o); });
  ws.value = state.wall; ws.onchange = () => { state.wall = ws.value; save(); applyWallColor(); poke(); };
  $('panel-toggle').onclick = () => togglePanel();
  $('shot').onclick = () => {
    renderer.render(scene, camera);
    const a = document.createElement('a'); a.download = `casa-fran-${state.dist}.png`; a.href = canvas.toDataURL('image/png'); a.click();
  };
}

// ------------------------------------------------------------------------------ bucle
let lastInput = performance.now();
const poke = () => { lastInput = performance.now(); };
['pointerdown', 'pointermove', 'wheel', 'keydown', 'touchmove'].forEach((ev) => addEventListener(ev, poke, { passive: true, capture: true }));
addEventListener('resize', poke);

initUI();
resize();
build();
setMode('orbit');
if (touch) togglePanel(true);
window.__fran = { scene, state, build, setMode, walk, doors, camera: () => camera, renderer };

const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const dt = Math.min(0.05, clock.getDelta());
  let busy = false;
  doors.forEach((d) => {
    if (d.t !== d.target) { busy = true; d.t += Math.sign(d.target - d.t) * Math.min(Math.abs(d.target - d.t), dt * 2.2); d.apply(); }
  });
  if (mode === 'walk') busy = updateWalk(dt) || busy;
  else if (mode === 'orbit') orbit.update(); else topCtl.update();
  updateLabels();
  if (busy || performance.now() - lastInput < 900) renderer.render(scene, camera);
});
const ld = $('loading'); ld.classList.add('done'); setTimeout(() => ld.remove(), 700);
