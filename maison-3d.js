// DomoticElec31 : la maison connectée en 3D de la page Domotique (adaptée de inspiration/maison-3d.html).
// three.js 0.160 est hébergé sur le site (vendor/three) et relié par la carte d'import de domotique.html.
//
// Sur le site, la maison ne doit pas gêner la lecture de la page :
// - la molette fait défiler la page ; Ctrl + molette (ou le pincement d'un pavé tactile) zoome ;
// - sur téléphone, glisser de côté fait tourner la maison, glisser vers le haut ou le bas fait défiler la page ;
// - les scénarios et le jour / la nuit sont dans la vue 3D, à portée de doigt ;
// - les boutons « Voir en 3D » plus bas sur la page remontent jusqu'à la maison et jouent leur scénario.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const root = document.querySelector('[data-m3d]');
const $ = (s) => root.querySelector(s), $$ = (s) => root.querySelectorAll(s);
const view = $('.m3d__view'), hud = $('.hud'), hint = $('.m3d__hint'), cap = $('.caption');
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TOUCH = matchMedia('(pointer: coarse)').matches;
const MAC = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

// ------------------------------------------------------------------ le moteur
let renderer;
try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); }
catch (e) { $('[data-m3d-wait]').textContent = "La maison en 3D ne s'affiche pas sur cet appareil. Les scénarios sont décrits plus bas sur la page."; throw e; }
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;
view.prepend(renderer.domElement);
renderer.domElement.setAttribute('role', 'img');
renderer.domElement.setAttribute('aria-label', 'Maison connectée en 3D : faites glisser pour tourner autour');
$('[data-m3d-wait]').remove();
view.dataset.ready = '';

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;

const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 300);
const HOME = new THREE.Vector3(27, 22, 34), TARGET = new THREE.Vector3(0.6, 0.2, 2.6);
camera.position.copy(HOME);
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.copy(TARGET); controls.enableDamping = true; controls.dampingFactor = 0.08; controls.enablePan = false;
controls.minDistance = 6; controls.maxDistance = 62; controls.minPolarAngle = 0.25; controls.maxPolarAngle = 1.42; controls.rotateSpeed = 0.7;
controls.addEventListener('start', () => hint.classList.add('gone'));
// OrbitControls bloque tout défilement au doigt sur la maison : on rend le glisser vertical à la page
renderer.domElement.style.touchAction = 'pan-y';

// le petit mode d'emploi, selon l'appareil
$('[data-hint-text]').textContent = TOUCH ? 'Glissez de côté pour tourner, pincez pour zoomer' : `Glissez pour tourner, ${MAC ? '⌘' : 'Ctrl'} + molette pour zoomer`;
$('[data-zoom-text]').textContent = `Pour zoomer : ${MAC ? '⌘ + molette, ou pincez le pavé tactile' : 'Ctrl + molette'}`;

// lumières de la scène
const hemi = new THREE.HemisphereLight(0xdfe6f0, 0x4a3d30, 0.9); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff0dc, 3.2);
sun.position.set(18, 26, 14); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 80 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; scene.add(sun);
const moon = new THREE.DirectionalLight(0x9fb4ff, 0); moon.position.set(-14, 20, 10); scene.add(moon);

// ------------------------------------------------------------------ matières
const tex = (draw, w = 64, h = 64) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const slatTex = tex((g, w, h) => { g.fillStyle = '#5b5752'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 8) { g.fillStyle = '#46423e'; g.fillRect(0, y + 6, w, 2); } });
slatTex.repeat.set(1, 3);
const grooveTex = tex((g, w, h) => { g.fillStyle = '#3b3835'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) { g.fillStyle = '#2b2826'; g.fillRect(0, y + 14, w, 2); } });
grooveTex.repeat.set(1, 2);
const cladTex = tex((g, w, h) => { g.fillStyle = '#7a5236'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 8) { g.fillStyle = x % 16 ? '#6e4a31' : '#84593b'; g.fillRect(x, 0, 7, h); g.fillStyle = '#4e3423'; g.fillRect(x + 7, 0, 1, h); } });
cladTex.repeat.set(4, 1);
const deckTex = tex((g, w, h) => { g.fillStyle = '#6a4b33'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 8) { g.fillStyle = y % 16 ? '#5f432e' : '#735239'; g.fillRect(0, y, w, 7); g.fillStyle = '#3e2c1f'; g.fillRect(0, y + 7, w, 1); } });
deckTex.repeat.set(1, 6);

const mats = [];
const mat = (o) => { const m = new THREE.MeshStandardMaterial(o); mats.push(m); return m; };
const M = {
  wall: mat({ color: 0xe9e3d9, roughness: 0.88 }),
  wallIn: mat({ color: 0xd8d0c4, roughness: 0.9 }),
  clad: mat({ map: cladTex, roughness: 0.75 }),
  roof: mat({ color: 0x2e2a27, roughness: 0.55, transparent: true }),
  roofEdge: mat({ color: 0x3a3532, roughness: 0.5, transparent: true }),
  frame: mat({ color: 0x242220, roughness: 0.35, metalness: 0.6 }),
  slab: mat({ color: 0xb9b2a7, roughness: 0.9 }),
  floor: mat({ color: 0xa88b6c, roughness: 0.75 }),
  grass: mat({ color: 0x3b4a2c, roughness: 1 }),
  grass2: mat({ color: 0x334025, roughness: 1 }),
  deck: mat({ map: deckTex, roughness: 0.8 }),
  pave: mat({ color: 0x8e8a83, roughness: 0.95 }),
  shutter: mat({ map: slatTex, roughness: 0.6, metalness: 0.25 }),
  box: mat({ color: 0x3e3a37, roughness: 0.5, metalness: 0.3 }),
  gdoor: mat({ map: grooveTex, roughness: 0.5, metalness: 0.35, side: THREE.DoubleSide }),
  metal: mat({ color: 0x2a2826, roughness: 0.4, metalness: 0.7 }),
  wood: mat({ color: 0x6b4a32, roughness: 0.7 }),
  furn: mat({ color: 0xdcd4c8, roughness: 0.9 }),
  fabric: mat({ color: 0x6d655d, roughness: 1 }),
  bed: mat({ color: 0xeee8de, roughness: 1 }),
  dark: mat({ color: 0x1c1a18, roughness: 0.6 }),
  leaf: mat({ color: 0x4d6638, roughness: 0.95, flatShading: true }),
  leaf2: mat({ color: 0x5b7541, roughness: 0.95, flatShading: true }),
  trunk: mat({ color: 0x5a4434, roughness: 0.9 }),
  hedge: mat({ color: 0x3e5530, roughness: 1, flatShading: true }),
  water: mat({ color: 0x3f6f86, roughness: 0.1, metalness: 0.2 }),
};
const glassBase = { color: 0x7c97a6, roughness: 0.06, metalness: 0.15, transparent: true, opacity: 0.5, emissive: 0xffb25e, emissiveIntensity: 0 };
const lampOn = (color = 0xffc77a) => mat({ color: 0x2b2620, emissive: color, emissiveIntensity: 0, roughness: 0.5 });

// ------------------------------------------------------------------ outils de construction
const house = new THREE.Group(); scene.add(house);
const roofG = new THREE.Group(); scene.add(roofG);
function B(x1, x2, y1, y2, z1, z2, m, parent = house, cast = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(x2 - x1), Math.abs(y2 - y1), Math.abs(z2 - z1)), m);
  mesh.position.set((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2); mesh.castShadow = cast; mesh.receiveShadow = true; parent.add(mesh); return mesh;
}
// un mur droit avec ses ouvertures (axe 'x' : le long de x à z fixe ; axe 'z' : le long de z à x fixe)
function wall(axis, fixed, from, to, H, ops = [], m = M.wall, t = 0.22) {
  let cur = from;
  const seg = (a, b, y1, y2) => { if (b - a < 0.01 || y2 - y1 < 0.01) return; axis === 'x' ? B(a, b, y1, y2, fixed - t / 2, fixed + t / 2, m) : B(fixed - t / 2, fixed + t / 2, y1, y2, a, b, m); };
  for (const o of [...ops].sort((p, q) => p.a - q.a)) { seg(cur, o.a, 0, H); seg(o.a, o.b, 0, o.y1); seg(o.a, o.b, o.y2, H); cur = o.b; }
  seg(cur, to, 0, H);
}

// ------------------------------------------------------------------ le terrain
B(-15, 16, -0.4, 0, -11, 13.5, M.grass, scene, false).receiveShadow = true;
B(-15, 16, -0.42, -0.02, 13.5, 14, M.grass2, scene, false);
B(-8.3, 6.3, 0, 0.16, -4.3, 4.3, M.slab);                // dalle de la maison
B(5.9, 11.3, 0, 0.12, -4.3, 2.8, M.slab);                 // dalle du garage
B(-8.2, -1.4, 0, 0.14, 4.3, 7.4, M.deck);                 // terrasse
B(6.3, 10.7, 0, 0.05, 2.8, 12.2, M.pave);                 // allée du garage
B(-0.9, 0.7, 0, 0.05, 4.3, 12.2, M.pave);                 // allée piétonne
B(-6.8, -3.6, 0.02, 0.1, 8.4, 10.6, M.water);             // bassin
B(-14.6, -13.8, 0, 1.1, -10, 12, M.hedge, scene);         // haie

// ------------------------------------------------------------------ la maison
const H = 3.2, HG = 2.9;
// les fenêtres : côté, début, fin (le long du mur), bas, haut, pièce
const WINDOWS = [
  { id: 'v1', name: 'du salon (baie)',       side: 'front', a: -7.6, b: -2.0, y1: 0.16, y2: 2.75, room: 'salon' },
  { id: 'v2', name: 'de la chambre',         side: 'front', a: 2.7,  b: 5.1,  y1: 0.9,  y2: 2.45, room: 'parents' },
  { id: 'v3', name: 'du salon (côté)',       side: 'left',  a: 0.8,  b: 3.2,  y1: 0.9,  y2: 2.45, room: 'salon' },
  { id: 'v4', name: 'de la cuisine (côté)',  side: 'left',  a: -3.2, b: -1.0, y1: 1.0,  y2: 2.35, room: 'cuisine' },
  { id: 'v5', name: 'de la cuisine',         side: 'back',  a: -7.2, b: -4.6, y1: 1.0,  y2: 2.35, room: 'cuisine' },
  { id: 'v6', name: 'de la salle de bain',   side: 'back',  a: -2.2, b: -0.8, y1: 1.6,  y2: 2.35, room: 'sdb' },
  { id: 'v7', name: 'de la chambre 2',       side: 'back',  a: 2.2,  b: 4.8,  y1: 0.9,  y2: 2.45, room: 'chambre2' },
];
const DOOR = { a: -0.9, b: 0.3, y1: 0.16, y2: 2.35 };
const opsOf = (side) => WINDOWS.filter((w) => w.side === side).map((w) => ({ a: w.a, b: w.b, y1: w.y1, y2: w.y2 }));
wall('x', 4.0, -8.2, 6.2, H, [...opsOf('front'), DOOR]);            // façade avant
wall('x', -4.0, -8.2, 6.2, H, opsOf('back'));                       // façade arrière
wall('z', -8.0, -4.1, 4.1, H, opsOf('left'));                       // pignon gauche
wall('z', 6.0, -4.1, 4.1, H, []);                                   // mur côté garage
// bardage bois autour de l'entrée
for (const [a, b] of [[-1.5, -0.9], [0.3, 2.3]]) B(a, b, 0.16, H, 4.11, 4.17, M.clad);
B(-0.9, 0.3, 2.35, H, 4.11, 4.17, M.clad);
// garage : façade bardée, ouverture de la porte
wall('x', 2.7, 6.0, 11.2, HG, [{ a: 6.7, b: 10.5, y1: 0, y2: 2.4 }], M.clad);
wall('x', -4.0, 6.0, 11.2, HG, []);
wall('z', 11.2, -4.1, 2.8, HG, [{ a: -2.6, b: -0.8, y1: 1.4, y2: 2.2 }]);
// cloisons intérieures
const IH = 3.0;
wall('x', 0.0, -3.0, 6.0, IH, [{ a: -1.2, b: -0.3, y1: 0, y2: 2.1 }, { a: 1.6, b: 2.4, y1: 0, y2: 2.1 }], M.wallIn, 0.12);
wall('z', -3.0, -4.0, 0.0, IH, [], M.wallIn, 0.12);
wall('z', 1.3, -4.0, 0.0, IH, [], M.wallIn, 0.12);
wall('z', 2.4, 0.0, 4.0, IH, [{ a: 0.3, b: 1.2, y1: 0, y2: 2.1 }], M.wallIn, 0.12);
wall('z', -1.0, 0.0, 4.0, IH, [{ a: 0.9, b: 3.1, y1: 0, y2: 2.4 }], M.wallIn, 0.12);
B(-8, 6, 0.16, 0.18, -4, 4, M.floor, house, false);                  // parquet

// les meubles (visibles en vue intérieure)
B(-7.4, -4.4, 0.18, 0.62, 0.6, 1.5, M.fabric); B(-7.4, -6.5, 0.18, 0.62, 1.5, 3.0, M.fabric);          // canapé d'angle
B(-5.6, -4.3, 0.18, 0.45, 1.9, 2.9, M.wood);                                                             // table basse
B(-3.4, -1.4, 0.18, 0.55, 0.2, 0.6, M.dark);                                                             // meuble télé
B(-7.7, -5.2, 0.18, 1.0, -3.8, -3.2, M.furn); B(-6.6, -4.0, 0.18, 0.95, -1.9, -1.0, M.furn);           // cuisine et îlot
B(3.2, 5.4, 0.18, 0.62, 0.4, 2.6, M.bed); B(3.2, 5.4, 0.62, 0.8, 0.4, 0.8, M.fabric);                   // lit parental
B(2.4, 4.4, 0.18, 0.6, -3.6, -1.6, M.bed); B(4.8, 5.8, 0.18, 0.78, -3.8, -3.2, M.wood);                 // chambre 2
B(-2.8, -1.6, 0.18, 0.7, -3.7, -2.0, M.furn);                                                            // baignoire

// la voiture, garée en marche arrière, le nez vers la porte : une berline électrique au toit fuyant.
// On dessine son profil (capot, pare-brise, toit, lunette, passages de roue) et on l'étire sur la largeur.
// Repère local : x va de l'arrière vers l'avant, y vers le haut, z en travers.
const car = new THREE.Group(); car.position.set(8.6, 0.12, -0.45); car.rotation.y = -Math.PI / 2; house.add(car);
{
  const paint = mat({ color: 0x434a52, roughness: 0.28, metalness: 0.75 }), tint = mat({ color: 0x12171c, roughness: 0.05, metalness: 0.65 });
  const rubber = mat({ color: 0x151413, roughness: 0.92 }), alloy = mat({ color: 0xc4c8cc, roughness: 0.28, metalness: 0.9 }), hubM = mat({ color: 0x2b2d30, roughness: 0.4, metalness: 0.6 });
  const frontM = mat({ color: 0xf4f0e8, emissive: 0xfff1d8, emissiveIntensity: 0.7, roughness: 0.3 }), rearM = mat({ color: 0x4a0b0b, emissive: 0xff2a1c, emissiveIntensity: 0.8, roughness: 0.3 });
  const solid = (shape, width, m, bevel) => {
    const g = new THREE.ExtrudeGeometry(shape, { depth: width - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * 0.75, bevelSegments: 3, curveSegments: 14 });
    g.translate(0, 0, -(width - 2 * bevel) / 2); const mesh = new THREE.Mesh(g, m); mesh.castShadow = mesh.receiveShadow = true; car.add(mesh); return mesh;
  };
  const AX = 1.36, R = 0.46;                                                   // demi-empattement, rayon des passages de roue
  // la caisse : bas de caisse et passages de roue, nez, capot, ceinture de caisse, coffre court
  const body = new THREE.Shape(); body.moveTo(-2.14, 0.2);
  for (const x of [-AX, AX]) { body.lineTo(x - R, 0.2); body.absarc(x, 0.3, R, Math.PI, 0, true); body.lineTo(x + R, 0.2); }
  for (const [x, y] of [[2.12, 0.22], [2.24, 0.36], [2.26, 0.6], [2.18, 0.74], [1.0, 0.92], [-1.3, 0.98], [-1.92, 0.98], [-2.16, 0.92], [-2.22, 0.55], [-2.14, 0.2]]) body.lineTo(x, y);
  solid(body, 1.8, paint, 0.05);
  // l'habitacle en verre fumé : pare-brise couché, toit vitré, lunette fuyante ; plus étroit que la caisse, comme une vraie voiture
  const cabin = new THREE.Shape(); cabin.moveTo(1.04, 0.88);
  for (const [x, y] of [[0.14, 1.42], [-0.7, 1.45], [-1.9, 0.96], [-1.9, 0.88], [1.04, 0.88]]) cabin.lineTo(x, y);
  solid(cabin, 1.5, tint, 0.05);
  // les roues : pneu, jante sombre à cinq branches claires, moyeu
  const tyreG = new THREE.CylinderGeometry(0.34, 0.34, 0.24, 28).rotateX(Math.PI / 2), rimG = new THREE.CylinderGeometry(0.235, 0.235, 0.02, 28).rotateX(Math.PI / 2);
  const spokeG = new THREE.BoxGeometry(0.05, 0.2, 0.015), capG = new THREE.CylinderGeometry(0.06, 0.06, 0.03, 16).rotateX(Math.PI / 2);
  for (const x of [-AX, AX]) for (const s of [-1, 1]) {
    const w = new THREE.Group(); w.position.set(x, 0.34, s * 0.77); car.add(w);
    const t = new THREE.Mesh(tyreG, rubber); t.castShadow = true; w.add(t);
    const r = new THREE.Mesh(rimG, hubM); r.position.z = s * 0.125; w.add(r);
    for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5, sp = new THREE.Mesh(spokeG, alloy); sp.position.set(Math.sin(a) * 0.11, Math.cos(a) * 0.11, s * 0.135); sp.rotation.z = -a; w.add(sp); }
    const c = new THREE.Mesh(capG, alloy); c.position.z = s * 0.135; w.add(c);
  }
  // les bandeaux de feux sur toute la largeur, à l'avant (blanc) et à l'arrière (rouge), et les rétroviseurs
  B(2.2, 2.29, 0.64, 0.685, -0.8, 0.8, frontM, car);
  B(-2.25, -2.17, 0.74, 0.79, -0.82, 0.82, rearM, car);
  for (const s of [-1, 1]) B(0.82, 1.0, 0.98, 1.08, s * 0.86, s * 1.02, paint, car);
}

// les menuiseries, les volets roulants et leur coffre
const FACE = { front: { pos: (u) => [u, 0, 4.0], rot: 0 }, back: { pos: (u) => [u, 0, -4.0], rot: Math.PI }, left: { pos: (u) => [-8.0, 0, u], rot: -Math.PI / 2 } };
const roomGlass = {}, volets = {}, clickables = [];
for (const w of WINDOWS) {
  const g = new THREE.Group(), f = FACE[w.side], W = w.b - w.a, Hh = w.y2 - w.y1, c = (w.a + w.b) / 2;
  const [px, py, pz] = f.pos(c); g.position.set(px, py, pz); g.rotation.y = f.rot; house.add(g);
  const gl = new THREE.Mesh(new THREE.BoxGeometry(W, Hh, 0.04), new THREE.MeshStandardMaterial(glassBase)); mats.push(gl.material);
  gl.position.set(0, w.y1 + Hh / 2, 0); g.add(gl); (roomGlass[w.room] ||= []).push(gl.material);
  const fr = (x1, x2, y1, y2) => B(x1, x2, y1, y2, -0.08, 0.08, M.frame, g);
  fr(-W / 2, W / 2, w.y2 - 0.06, w.y2); fr(-W / 2, W / 2, w.y1, w.y1 + 0.06); fr(-W / 2, -W / 2 + 0.06, w.y1, w.y2); fr(W / 2 - 0.06, W / 2, w.y1, w.y2);
  if (W > 2.6) fr(-0.03, 0.03, w.y1, w.y2);
  B(-W / 2 - 0.08, W / 2 + 0.08, w.y2, w.y2 + 0.24, 0.11, 0.35, M.box, g);                          // coffre
  const roll = new THREE.Group(); roll.position.set(0, w.y2, 0.2); g.add(roll);
  const cur = new THREE.Mesh(new THREE.BoxGeometry(W, Hh, 0.04), M.shutter); cur.position.y = -Hh / 2; cur.castShadow = true; roll.add(cur);
  roll.scale.y = 0.02;
  volets[w.id] = { roll, k: 0.02 };
  gl.userData = cur.userData = { kind: 'volet', id: w.id }; clickables.push(gl, cur);
}
// la porte d'entrée et la petite fenêtre du garage
B(DOOR.a, DOOR.b, DOOR.y1, DOOR.y2, 3.96, 4.02, M.wood); B(0.05, 0.12, 1.0, 1.5, 4.02, 4.07, M.metal);
{ const gm = new THREE.MeshStandardMaterial(glassBase); mats.push(gm); B(11.18, 11.22, 1.4, 2.2, -2.6, -0.8, gm); roomGlass.garage = [gm]; }
// les toits (ils se soulèvent en vue intérieure)
B(-8.6, 6.6, H, H + 0.26, -4.45, 4.65, M.roof, roofG); B(-8.66, 6.66, H + 0.18, H + 0.32, -4.5, 4.7, M.roofEdge, roofG);
B(5.8, 11.6, HG, HG + 0.24, -4.4, 3.0, M.roof, roofG);
// porte du garage, qui pivote vers le haut, à l'intérieur
const gdoor = new THREE.Group(); gdoor.position.set(8.6, 2.4, 2.62); house.add(gdoor);
const gpanel = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.4, 0.07), M.gdoor); gpanel.position.y = -1.2; gpanel.castShadow = true; gdoor.add(gpanel);
gpanel.userData = { kind: 'garage' }; clickables.push(gpanel);

// la clôture et le portail coulissant
const fenceZ = 12.4;
for (let x = -14; x <= 15.6; x += 2) if (!(x > 5.5 && x < 11.5) && !(x > -1.6 && x < 1.4)) B(x - 0.06, x + 0.06, 0, 1.2, fenceZ - 0.06, fenceZ + 0.06, M.metal, scene);
for (const [a, b] of [[-14, -1.0], [0.8, 6.1], [10.9, 15.6]]) for (const y of [0.35, 0.75, 1.1]) B(a, b, y - 0.05, y + 0.05, fenceZ - 0.03, fenceZ + 0.03, M.wood, scene);
B(6.0, 6.25, 0, 1.6, fenceZ - 0.12, fenceZ + 0.12, M.metal, scene); B(10.75, 11.0, 0, 1.6, fenceZ - 0.12, fenceZ + 0.12, M.metal, scene);
const gate = new THREE.Group(); gate.position.set(0, 0, fenceZ + 0.18); scene.add(gate);
B(6.25, 10.75, 0.12, 0.22, -0.04, 0.04, M.metal, gate); B(6.25, 10.75, 1.38, 1.48, -0.04, 0.04, M.metal, gate);
for (let x = 6.35; x < 10.75; x += 0.22) { const bar = B(x, x + 0.06, 0.12, 1.48, -0.03, 0.03, M.metal, gate); bar.userData = { kind: 'gate' }; clickables.push(bar); }
let gateX = 0;

// les arbres
const tree = (x, z, s = 1, m = M.leaf) => { B(x - 0.12 * s, x + 0.12 * s, 0, 1.6 * s, z - 0.12 * s, z + 0.12 * s, M.trunk, scene);
  const top = new THREE.Mesh(new THREE.IcosahedronGeometry(1.5 * s, 0), m); top.position.set(x, 2.5 * s, z); top.castShadow = true; scene.add(top); };
tree(-12, -7.5, 1.2); tree(13.4, -8, 1.1, M.leaf2); tree(-11.8, 5.5, 0.9, M.leaf2); tree(14.4, 9.6, 0.85); tree(-4.6, 11.4, 0.7, M.leaf2);

// ------------------------------------------------------------------ les équipements
const ROOMS = {
  salon:    { name: 'Salon',          p: [-4.6, 2.6, 2.0] },
  cuisine:  { name: 'Cuisine',        p: [-5.6, 2.6, -2.2] },
  entree:   { name: 'Entrée',         p: [0.7, 2.6, 2.2] },
  parents:  { name: 'Chambre',        p: [4.2, 2.6, 2.0] },
  sdb:      { name: 'Salle de bain',  p: [-1.0, 2.6, -2.2] },
  chambre2: { name: 'Chambre 2',      p: [3.7, 2.6, -2.2] },
  garage:   { name: 'Garage',         p: [8.6, 2.4, -0.8] },
};
// un halo doux autour des lampes, pour que la lumière se voie bien en gros plan, de jour comme de nuit
const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,222,165,1)'); gr.addColorStop(0.3, 'rgba(255,184,104,.5)'); gr.addColorStop(1, 'rgba(255,160,80,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const halo = (x, y, z, s) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  sp.position.set(x, y, z); sp.scale.set(s, s, 1); scene.add(sp); return sp; };
const lights = {};
for (const [id, r] of Object.entries(ROOMS)) {
  const L = new THREE.PointLight(0xffb86b, 0, 9, 2); L.position.set(...r.p); scene.add(L);
  const lampMat = lampOn(); const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 20), lampMat); lamp.position.set(r.p[0], (id === 'garage' ? HG : IH) - 0.05, r.p[2]); house.add(lamp);
  lights[id] = { L, lampMat, k: 0, glow: halo(r.p[0], (id === 'garage' ? HG : IH) - 0.3, r.p[2], 3.4) };
}
// le chauffage se lit au sol en vue intérieure : une nappe de couleur qui respire, ambre en confort, bleu en éco ou la nuit
const HEATZ = { salon: [-8, -1, 0, 4], parents: [2.4, 6, 0, 4], chambre2: [1.3, 6, -4, 0], sdb: [-3, 1.3, -4, 0] };
const HCOL = { confort: new THREE.Color(0xf0a24b), eco: new THREE.Color(0x4f97dc), nuit: new THREE.Color(0x7d8fd0) };
const heatTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 6, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.75, 'rgba(255,255,255,.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c); })();
const heatFloor = {};
for (const [id, [x1, x2, z1, z2]] of Object.entries(HEATZ)) {
  const m = new THREE.MeshBasicMaterial({ color: 0xf0a24b, map: heatTex, transparent: true, opacity: 0, depthWrite: false });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(x2 - x1 - 0.3, z2 - z1 - 0.3), m); mesh.rotation.x = -Math.PI / 2; mesh.position.set((x1 + x2) / 2, 0.21, (z1 + z2) / 2); scene.add(mesh);
  heatFloor[id] = m;
}
// l'éclairage du jardin : bornes le long de l'allée et appliques de façade
const gardenMat = lampOn(0xffd08a), gardenLights = [];
const gardenGlows = [];
for (const [x, z] of [[-1.25, 6.2], [1.05, 6.2], [-1.25, 9.6], [1.05, 9.6]]) {
  B(x - 0.07, x + 0.07, 0, 0.62, z - 0.07, z + 0.07, M.metal, scene); const capM = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.12, 14), gardenMat); capM.position.set(x, 0.66, z); scene.add(capM);
  gardenGlows.push(halo(x, 0.68, z, 1.3));
}
for (const [x, z] of [[-0.1, 7.9]]) { const L = new THREE.PointLight(0xffc98a, 0, 7, 2); L.position.set(x, 0.9, z); scene.add(L); gardenLights.push(L); }
for (const [x, y, z] of [[-1.2, 2.2, 4.2], [6.5, 2.1, 2.84], [10.7, 2.1, 2.84]]) { B(x - 0.08, x + 0.08, y - 0.2, y + 0.2, z - 0.03, z + 0.06, M.metal); const s = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.3, 0.02), gardenMat); s.position.set(x, y, z + 0.07); house.add(s);
  const L = new THREE.PointLight(0xffc98a, 0, 5, 2); L.position.set(x, y, z + 0.5); scene.add(L); gardenLights.push(L); gardenGlows.push(halo(x, y, z + 0.12, 1.1)); }
let gardenK = 0;

// caméra de l'allée : le boîtier, son champ de vision (un cône léger), la zone filmée dessinée au sol avec un balayage,
// et un voyant sur l'objectif
B(10.85, 11.15, 2.45, 2.65, 2.75, 3.05, M.dark);
const camLens = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.25, 12), M.metal); camLens.position.set(10.95, 2.5, 3.2); camLens.rotation.x = Math.PI / 2.6; house.add(camLens);
const coneMat = new THREE.MeshBasicMaterial({ color: 0xf0a24b, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
const cone = new THREE.Mesh(new THREE.ConeGeometry(3.6, 9.5, 40, 1, true), coneMat);
cone.position.set(10.3, 1.4, 7.4); cone.lookAt(10.95, 2.5, 3.1); cone.rotateX(Math.PI / 2); scene.add(cone);
const FAN_R = 8.6, FAN_A = 0.36;                                           // portée et demi-angle de la zone filmée
const fanTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(255,255,255,.22)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
const fanG = new THREE.Group(); fanG.position.set(10.75, 0.07, 3.3); fanG.rotation.y = -0.15; scene.add(fanG);
const fanMat = new THREE.MeshBasicMaterial({ color: 0xe8892b, map: fanTex, transparent: true, opacity: 0, depthWrite: false });
const fan = new THREE.Mesh(new THREE.CircleGeometry(FAN_R, 32, -Math.PI / 2 - FAN_A, 2 * FAN_A), fanMat); fan.rotation.x = -Math.PI / 2; fanG.add(fan);
const sweepMat = new THREE.MeshBasicMaterial({ color: 0xffd08a, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
const sweep = new THREE.Mesh(new THREE.RingGeometry(FAN_R * 0.93, FAN_R, 32, 1, -Math.PI / 2 - FAN_A, 2 * FAN_A), sweepMat); sweep.rotation.x = -Math.PI / 2; sweep.position.y = 0.01; fanG.add(sweep);
const edgeMat = new THREE.LineBasicMaterial({ color: 0xffd08a, transparent: true, opacity: 0, depthWrite: false });
{ const pts = [new THREE.Vector3(0, 0.02, 0)]; for (let i = 0; i <= 24; i++) { const a = -FAN_A + (2 * FAN_A * i) / 24; pts.push(new THREE.Vector3(Math.sin(a) * FAN_R, 0.02, Math.cos(a) * FAN_R)); }
  fanG.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), edgeMat)); }               // le contour de la zone filmée
const lensGlow = halo(10.95, 2.52, 3.36, 0.8);
let coneK = 0;

// alarme : contour lumineux au sol, voyants des détecteurs, clavier près de la porte
const ringMat = new THREE.MeshBasicMaterial({ color: 0xf0a24b, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
for (const [x1, x2, z1, z2] of [[-9.2, 12.1, 5.2, 5.4], [-9.2, 12.1, -5.3, -5.1], [-9.4, -9.2, -5.3, 5.4], [12.1, 12.3, -5.3, 5.4]]) B(x1, x2, 0.05, 0.08, z1, z2, ringMat, scene, false);
const ledMat = new THREE.MeshStandardMaterial({ color: 0x220000, emissive: 0xff3b2f, emissiveIntensity: 0 });
for (const [x, z] of [[-8.0, 4.12], [6.0, 4.12], [-8.0, -4.12], [11.2, -4.12]]) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), ledMat); l.position.set(x, 3.0, z); house.add(l); }
B(0.55, 0.8, 1.35, 1.7, 4.12, 4.18, M.dark); const keyLed = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.02), ledMat); keyLed.position.set(0.67, 1.62, 4.19); house.add(keyLed);
let alarmK = 0;

// ------------------------------------------------------------------ l'état de la maison
const S = {
  mode: 'jour', alarm: false, gate: false, garage: false, camera: true, inside: false,
  lights: { salon: false, cuisine: false, entree: false, parents: false, sdb: false, chambre2: false, garage: false, jardin: false },
  volets: Object.fromEntries(WINDOWS.map((w) => [w.id, true])),
  heat: { salon: 'confort', parents: 'confort', chambre2: 'eco', sdb: 'confort' },
};
const HEAT = { confort: '20 °C', eco: '17 °C', nuit: '18 °C' };

// ------------------------------------------------------------------ les commandes posées sur la maison
const ICON = {
  bulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
  blinds: '<path d="M3 3h18"/><path d="M20 7H8"/><path d="M20 11H8"/><path d="M10 19h10"/><path d="M8 15h12"/><path d="M4 3v14"/><circle cx="4" cy="19" r="2"/>',
  garage: '<path d="M18 21V10a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1v11"/><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 1.132-1.803l7.95-3.974a2 2 0 0 1 1.837 0l7.95 3.974A2 2 0 0 1 22 8z"/><path d="M6 13h12"/><path d="M6 17h12"/>',
  gate: '<path d="M4 3 2 5v15c0 .6.4 1 1 1h2c.6 0 1-.4 1-1V5Z"/><path d="M6 8h4"/><path d="M6 18h4"/><path d="m12 3-2 2v15c0 .6.4 1 1 1h2c.6 0 1-.4 1-1V5Z"/><path d="M14 8h4"/><path d="M14 18h4"/><path d="m20 3-2 2v15c0 .6.4 1 1 1h2c.6 0 1-.4 1-1V5Z"/>',
  camera: '<path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5"/><rect x="2" y="6" width="14" height="12" rx="2"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
};
const spots = [];
function spot(cat, p, icon, label, onClick, pInside) {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'hs'; b.setAttribute('aria-label', label); b.setAttribute('aria-pressed', 'false');
  b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[icon]}</svg>`; b.addEventListener('click', onClick); hud.appendChild(b);
  const s = { el: b, cat, p: new THREE.Vector3(...p), pIn: pInside ? new THREE.Vector3(...pInside) : null }; spots.push(s); return s;
}
function chipT(id) {
  const r = ROOMS[id], b = document.createElement('button'); b.type = 'button'; b.className = 'chipT'; b.setAttribute('aria-label', `Chauffage : ${r.name.toLowerCase()}`);
  b.addEventListener('click', () => act('heat', id));
  hud.appendChild(b); const s = { el: b, cat: 'chauf', p: new THREE.Vector3(r.p[0] + 0.9, 4.15, r.p[2] + 0.4), pIn: new THREE.Vector3(r.p[0] + 0.9, 1.6, r.p[2] + 0.4), chip: true, id }; spots.push(s); return s;
}
const SP = {};
for (const [id, r] of Object.entries(ROOMS)) SP['l-' + id] = spot('lum', [r.p[0] - 0.4, id === 'garage' ? 3.6 : 3.95, r.p[2]], 'bulb', `Lumière : ${r.name.toLowerCase()}`, () => act('light', id), [r.p[0] - 0.4, 1.4, r.p[2]]);
SP['l-jardin'] = spot('lum', [-0.1, 1.3, 7.9], 'bulb', 'Lumière du jardin', () => act('light', 'jardin'));
const outward = { front: [0, 0, 0.6], back: [0, 0, -0.6], left: [-0.6, 0, 0] };
for (const w of WINDOWS) { const c = (w.a + w.b) / 2, o = outward[w.side];
  const base = w.side === 'left' ? [-8.0, w.y2 + 0.5, c] : [c, w.y2 + 0.5, w.side === 'front' ? 4.0 : -4.0];
  SP[w.id] = spot('vol', [base[0] + o[0], base[1], base[2] + o[2]], 'blinds', `Volet ${w.name}`, () => act('volet', w.id)); }
for (const id of Object.keys(S.heat)) SP['h-' + id] = chipT(id);
SP.garage = spot('ext', [8.6, 3.25, 3.1], 'garage', 'Porte du garage', () => act('garage'));
SP.gate = spot('ext', [8.5, 2.1, fenceZ + 0.3], 'gate', 'Portail', () => act('gate'));
SP.camera = spot('ext', [11.0, 3.25, 3.3], 'camera', "Caméra de l'allée", () => act('camera'));
SP.alarm = spot('ext', [0.67, 2.25, 4.6], 'shield', 'Alarme', () => act('alarm'));
// sur un petit écran, on commence par les volets seuls, pour ne pas surcharger la maison
let cat = innerWidth < 640 ? 'vol' : 'all';
for (const o of $$('[data-cat]')) o.setAttribute('aria-pressed', String(o.dataset.cat === cat));
// cachées dès le départ : sans cela, les commandes hors catégorie s'affichent un instant puis s'estompent au chargement
for (const s of spots) s.el.classList.toggle('hidden', s.chip ? cat !== 'chauf' : !(cat === 'all' || cat === s.cat));

// ------------------------------------------------------------------ les actions
// pendant un scénario, la première phrase porte son nom (« Bonsoir : le jardin s'éclaire »)
let sceneTitle = '';
function log(msg) {
  if (sceneTitle) { msg = `${sceneTitle} : ${msg[0].toLowerCase()}${msg.slice(1)}`; sceneTitle = ''; }
  const ol = $('.log'), li = document.createElement('li'); li.textContent = msg; ol.prepend(li); while (ol.children.length > 4) ol.lastChild.remove();
  if (view.classList.contains('cine')) caption(msg);
}
// une phrase faite des seuls changements qui ont lieu : say(dusk && 'la nuit tombe', open && 'les volets se ferment')
const say = (...parts) => { const t = parts.filter(Boolean).join(', '); log(t[0].toUpperCase() + t.slice(1)); };
function cycleHeat(id) { const next = { confort: 'eco', eco: 'confort', nuit: 'confort' }; S.heat[id] = next[S.heat[id]];
  log(`${ROOMS[id].name} : chauffage ${S.heat[id] === 'confort' ? 'confort' : 'éco'}, ${HEAT[S.heat[id]]}`); }
const roomName = (id) => id === 'jardin' ? 'Jardin' : ROOMS[id].name;
function toggleLight(id) { S.lights[id] = !S.lights[id]; log(`${roomName(id)} : lumière ${S.lights[id] ? 'allumée' : 'éteinte'}`); sync(); }
function toggleVolet(id) { S.volets[id] = !S.volets[id]; const w = WINDOWS.find((x) => x.id === id); log(`Volet ${w.name} : ${S.volets[id] ? 'ouverture' : 'fermeture'}`); sync(); }
const TXT = { alarm: (v) => v ? 'Alarme activée' : 'Alarme coupée', gate: (v) => v ? 'Portail : ouverture' : 'Portail : fermeture',
  garage: (v) => v ? 'Porte du garage : ouverture' : 'Porte du garage : fermeture', camera: (v) => v ? 'Caméra activée' : 'Caméra coupée' };
function set(key, v) { S[key] = v; log(TXT[key](v)); sync(); }
function allVolets(open, stagger = 260) { WINDOWS.forEach((w, i) => setTimeout(() => { S.volets[w.id] = open; sync(); }, REDUCED ? 0 : i * stagger)); }
function allLights(on) { for (const k in S.lights) S.lights[k] = on; }

// ------------------------------------------------------------------ les cinématiques
// Un clic lance un « plan » : la caméra vole vers l'élément, le change sous nos yeux, attend que l'animation se voie,
// puis revient à la vue de départ. Pendant l'attente, elle ne s'arrête pas net : elle avance et tourne doucement (un travelling).
// Un scénario enchaîne plusieurs plans et saute ceux où rien ne changerait.
// Faire glisser la maison reprend la main : ce qui restait à faire s'applique alors d'un coup, sans la caméra.
const V = (x, y, z) => new THREE.Vector3(x, y, z);
let cineOn = !REDUCED, cineInside = false, fly = null, drift = null, cineToken = 0, returnView = null, captionTimer = 0, pending = [];
const ease = (u) => u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
function flyTo(p, t, dur) {
  drift = null;
  return new Promise((resolve) => {
    const d = camera.position.distanceTo(p) + controls.target.distanceTo(t) * 0.5;
    fly = { p0: camera.position.clone(), t0: controls.target.clone(), p1: p.clone(), t1: t.clone(), start: performance.now(), dur: dur || Math.min(1900, Math.max(1000, 800 + d * 24)), lift: Math.min(5, d * 0.1), resolve };
  });
}
// les plans larges sont réglés pour un écran d'ordinateur ; sur un écran plus étroit, la caméra recule pour garder tout le sujet
const fit = () => Math.min(1.6, Math.max(1, 0.394 / (Math.tan(camera.fov * Math.PI / 360) * camera.aspect)));
const framed = (s) => s.wide ? s.t.clone().add(s.p.clone().sub(s.t).multiplyScalar(fit())) : s.p;
function caption(text) { cap.textContent = text; cap.classList.add('on'); clearTimeout(captionTimer); captionTimer = setTimeout(() => cap.classList.remove('on'), 2800); }
function focusOn(s) { for (const e of $$('.focus')) e.classList.remove('focus'); s?.el.classList.add('focus'); }
async function play(steps) {
  const token = ++cineToken;
  if (!returnView) returnView = { p: camera.position.clone(), t: controls.target.clone() };
  view.classList.add('cine'); hint.classList.add('gone'); liftCam = false; resetting = false;
  pending = [...steps];
  for (const s of steps) {
    cineInside = !!s.inside; focusOn(s.focus); cap.classList.remove('on'); // le sous-titre suit son plan
    await flyTo(framed(s), s.t, s.dur); if (token !== cineToken) return;
    pending.shift(); s.action?.(); sync();
    const hold = REDUCED ? 300 : (s.hold ?? 1700);
    // le travelling : la caméra s'approche un peu (moins sur les plans larges) en tournant de quelques degrés autour du sujet
    if (!REDUCED) drift = { p0: camera.position.clone(), t: controls.target.clone(), start: performance.now(), dur: hold, push: s.wide ? 0.04 : 0.08, turn: 0.07 };
    await wait(hold); if (token !== cineToken) return;
    drift = null;
  }
  cineInside = false; focusOn(null);
  await flyTo(returnView.p, returnView.t); if (token !== cineToken) return;
  returnView = null; view.classList.remove('cine');
}
// arrêter les plans en cours : la caméra reste où elle est, mais les changements demandés se font quand même
function cancelCine(keepReturn) {
  cineToken++; fly = null; drift = null; cineInside = false; focusOn(null); view.classList.remove('cine'); if (!keepReturn) returnView = null;
  const rest = pending; pending = []; for (const s of rest) s.action?.(); if (rest.length) sync();
}
// sur téléphone, le panneau et les scénarios de la page sont sous la maison : on remonte jusqu'à elle avant de lancer le plan
function bringIntoView() { const r = view.getBoundingClientRect(); if (r.top < -0.2 * r.height || r.bottom > innerHeight + 0.2 * r.height) view.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'center' }); }
// lancer des plans ; sans cinématique (ou mouvement réduit), les changements s'appliquent sur place
function go(steps, title = '', idle = `${title} : tout est déjà en place`) {
  if (fly || returnView) cancelCine(true);
  const todo = steps.filter((s) => !s.need || s.need());
  if (!todo.length) { log(idle); caption(idle); if (returnView) { const b = returnView; returnView = null; flyTo(b.p, b.t); } return; }
  if (title) { const a = todo[0].action; todo[0] = { ...todo[0], action: () => { sceneTitle = title; a?.(); sceneTitle = ''; } }; }
  if (!cineOn) { for (const s of todo) s.action?.(); sync(); return; }
  bringIntoView(); play(todo);
}

// les plans : où se place la caméra (p) et ce qu'elle regarde (t) ; « wide » : plan large, qui recule sur écran étroit
const NORMAL = { front: V(0, 0, 1), back: V(0, 0, -1), left: V(-1, 0, 0) }, SIDEWAYS = { front: V(1, 0, 0), back: V(-1, 0, 0), left: V(0, 0, 1) };
function shotWindow(w) {
  const c = (w.a + w.b) / 2, mid = (w.y1 + w.y2) / 2, d = 6 + (w.b - w.a) * 0.9;
  const t = w.side === 'left' ? V(-8, mid, c) : V(c, mid, w.side === 'front' ? 4 : -4);
  const p = t.clone().addScaledVector(NORMAL[w.side], d).addScaledVector(SIDEWAYS[w.side], d * 0.38); p.y = mid + 2.4;
  return { p, t };
}
const shotRoom = (id) => { const r = ROOMS[id].p; return { p: V(r[0] + 4.4, 12.5, r[2] + 7.6), t: V(r[0], 0.4, r[2]), inside: true, wide: true }; };
const SHOTS = {
  garage: { p: V(10.9, 3.3, 11.5), t: V(8.6, 1.3, 2.7) },                     // face à la porte, l'arbre de droite hors du cadre
  gate:   { p: V(13.2, 3.8, 21), t: V(8.3, 0.9, 12.4) },                      // depuis la rue
  allee:  { p: V(13, 5.2, 21.5), t: V(7.4, 1, 8.5) },                         // depuis la rue, plus large : le portail devant, le garage au fond
  camera: { p: V(3, 7.2, 13.6), t: V(9.8, 0.8, 6.2) },                        // depuis l'allée piétonne : le boîtier et la zone filmée au sol
  alarm:  { p: V(8.5, 31, 25.5), t: V(1.5, 0, 1), wide: true },               // vue plongeante sur le contour lumineux
  jardin: { p: V(5.6, 3.8, 12.3), t: V(-0.6, 0.6, 7.6) },                     // côté intérieur de la clôture : bornes et appliques
  facade: { p: V(-18.2, 10, 22.4), t: V(-2.4, 1.3, 1.2), wide: true },        // l'avant et le pignon : quatre volets à l'image
  inside: { p: V(9, 25, 19), t: V(-0.6, 0, 0), inside: true, wide: true },
};
function act(kind, id) {
  if (kind === 'volet') { const w = WINDOWS.find((x) => x.id === id); return go([{ ...shotWindow(w), focus: SP[id], action: () => toggleVolet(id), hold: 1800 }]); }
  if (kind === 'light') return go([{ ...(id === 'jardin' ? SHOTS.jardin : shotRoom(id)), focus: SP['l-' + id], action: () => toggleLight(id), hold: 1700 }]);
  if (kind === 'heat') return go([{ ...shotRoom(id), focus: SP['h-' + id], action: () => cycleHeat(id), hold: 1900 }]);
  if (kind === 'garage') return go([{ ...SHOTS.garage, focus: SP.garage, action: () => set('garage', !S.garage), hold: 2100 }]);
  if (kind === 'gate') return go([{ ...SHOTS.gate, focus: SP.gate, action: () => set('gate', !S.gate), hold: 2600 }]);
  if (kind === 'camera') return go([{ ...SHOTS.camera, focus: SP.camera, action: () => set('camera', !S.camera), hold: 2000 }]);
  if (kind === 'alarm') return go([{ ...SHOTS.alarm, focus: SP.alarm, action: () => set('alarm', !S.alarm), hold: 2100 }]);
}

// les scénarios : plusieurs plans à la suite ; « need » dit si le plan changerait quelque chose, sinon on le saute
const heatAll = (m) => { for (const k in S.heat) S.heat[k] = m; };
const heatIs = (m) => Object.values(S.heat).every((v) => v === m);
const anyVolet = (open) => Object.values(S.volets).includes(open);
const anyLight = () => Object.values(S.lights).some(Boolean);
// le portail et la porte du garage se ferment dans un même plan, pour garder un scénario court
const closeAccess = { ...SHOTS.allee, need: () => S.garage || S.gate, action: () => { const both = S.garage && S.gate, garage = S.garage;
  S.garage = S.gate = false; say(both ? 'le portail et la porte du garage se ferment' : garage ? 'la porte du garage se ferme' : 'le portail se ferme'); }, hold: 2300 };
const SCENES = {
  bonjour: () => [
    { ...SHOTS.facade, need: () => S.mode === 'nuit' || anyVolet(false), action: () => { const dawn = S.mode === 'nuit', shut = anyVolet(false);
      S.mode = 'jour'; S.lights.jardin = false; allVolets(true); say(dawn && 'le jour se lève', shut && 'les volets s’ouvrent'); }, hold: 2500 },
    { ...SHOTS.inside, need: () => anyLight() || !heatIs('confort'), action: () => { const lit = anyLight(), warm = heatIs('confort');
      allLights(false); heatAll('confort'); say(lit && 'les lumières s’éteignent', !warm && 'chauffage en confort, 20 °C'); }, hold: 2100 },
    { ...SHOTS.alarm, need: () => S.alarm, action: () => { S.alarm = false; say('l’alarme se coupe'); }, hold: 1700 },
  ],
  jepars: () => [
    { ...SHOTS.inside, need: () => anyLight() || !heatIs('eco'), action: () => { const lit = anyLight(), eco = heatIs('eco');
      allLights(false); heatAll('eco'); say(lit && 'tout s’éteint', !eco && 'chauffage en éco, 17 °C'); }, hold: 2000 },
    { ...SHOTS.facade, need: () => anyVolet(true), action: () => { allVolets(false); say('les volets se ferment'); }, hold: 2400 },
    closeAccess,
    { ...SHOTS.alarm, need: () => !S.alarm || !S.camera, action: () => { S.alarm = true; S.camera = true; say('alarme activée, la maison est protégée'); }, hold: 2000 },
  ],
  bonsoir: () => [
    { ...SHOTS.facade, need: () => S.mode === 'jour' || anyVolet(true), action: () => { const dusk = S.mode === 'jour', open = anyVolet(true);
      S.mode = 'nuit'; allVolets(false); say(dusk && 'la nuit tombe', open && 'les volets se ferment'); }, hold: 2500 },
    { ...SHOTS.jardin, need: () => !S.lights.jardin, action: () => { S.lights.jardin = true; say('le jardin s’éclaire'); }, hold: 1900 },
    { ...SHOTS.inside, need: () => !(S.lights.salon && S.lights.cuisine && S.lights.entree) || !heatIs('confort') || S.alarm, action: () => {
      const dark = !(S.lights.salon && S.lights.cuisine && S.lights.entree), warm = heatIs('confort');
      Object.assign(S.lights, { salon: true, cuisine: true, entree: true }); heatAll('confort'); S.alarm = false;
      say(dark && 'salon, cuisine et entrée s’allument', !warm && 'chauffage en confort', !dark && warm && 'alarme coupée'); }, hold: 2300 },
  ],
  nuit: () => [
    { ...SHOTS.inside, need: () => S.mode === 'jour' || anyLight() || !heatIs('nuit'), action: () => { const dusk = S.mode === 'jour', lit = anyLight(), set18 = !heatIs('nuit');
      S.mode = 'nuit'; allLights(false); heatAll('nuit'); say(dusk && 'la nuit tombe', lit && 'tout s’éteint', set18 && 'chauffage à 18 °C'); }, hold: 2200 },
    { ...SHOTS.facade, need: () => anyVolet(true), action: () => { allVolets(false); say('les volets se ferment'); }, hold: 2400 },
    closeAccess,
    { ...SHOTS.alarm, need: () => !S.alarm, action: () => { S.alarm = true; say('alarme activée pour la nuit'); }, hold: 2000 },
  ],
};
const SCENE_NAME = { bonjour: 'Bonjour', jepars: 'Je pars', bonsoir: 'Bonsoir', nuit: 'Bonne nuit' };
function runScene(id) { for (const o of $$('[data-scene]')) o.classList.toggle('on', o.dataset.scene === id); go(SCENES[id](), SCENE_NAME[id]); }

// l'interface reflète l'état ; la 3D, elle, rejoint l'état en douceur dans la boucle d'animation
function sync() {
  view.classList.toggle('night', S.mode === 'nuit');
  for (const b of $$('[data-mode]')) b.setAttribute('aria-pressed', String(b.dataset.mode === S.mode));
  for (const id in ROOMS) press(SP['l-' + id].el, S.lights[id]);
  press(SP['l-jardin'].el, S.lights.jardin);
  for (const w of WINDOWS) press(SP[w.id].el, !S.volets[w.id]);
  press(SP.garage.el, S.garage); press(SP.gate.el, S.gate); press(SP.camera.el, S.camera); press(SP.alarm.el, S.alarm);
  for (const id in S.heat) { const e = SP['h-' + id].el; for (const m in HEAT) e.classList.toggle(m, S.heat[id] === m); e.textContent = `${ROOMS[id].name} · ${HEAT[S.heat[id]]}`; }
  for (const t of $$('[data-tog]')) t.setAttribute('aria-pressed', String(S[t.dataset.tog]));
  $('[data-state="gate"]').textContent = S.gate ? 'Ouvert' : 'Fermé';
  $('[data-state="garage"]').textContent = S.garage ? 'Ouverte' : 'Fermée';
  $('[data-stat="lights"]').textContent = Object.values(S.lights).filter(Boolean).length;
  $('[data-stat="volets"]').textContent = `${Object.values(S.volets).filter(Boolean).length} / ${WINDOWS.length}`;
  const modes = new Set(Object.values(S.heat));
  $('[data-stat="heat"]').textContent = modes.size > 1 ? 'Mixte' : { confort: 'Confort', eco: 'Éco', nuit: 'Nuit' }[[...modes][0]];
  $('[data-stat="alarm"]').textContent = S.alarm ? 'Activée' : 'Coupée';
  const inside = $('#m3d-inside'); inside.setAttribute('aria-pressed', String(S.inside));
  inside.setAttribute('aria-label', S.inside ? 'Remettre le toit' : "Voir l'intérieur");
  $('#m3d-inside .lbl').textContent = S.inside ? 'Remettre le toit' : "Voir l'intérieur";
}
function press(el, on) { el.classList.toggle('on', on); el.setAttribute('aria-pressed', String(on)); }

// ------------------------------------------------------------------ les commandes de la vue et du tableau de bord
for (const b of $$('[data-mode]')) b.addEventListener('click', () => { S.mode = b.dataset.mode; log(S.mode === 'nuit' ? 'Passage en mode nuit' : 'Passage en mode jour'); sync(); });
for (const b of $$('[data-scene]')) b.addEventListener('click', () => runScene(b.dataset.scene));
// les boutons « Voir en 3D » des scénarios, plus bas sur la page
for (const a of document.querySelectorAll('[data-play-scene]')) a.addEventListener('click', (e) => { e.preventDefault(); runScene(a.dataset.playScene); });
for (const b of $$('[data-tog]')) b.addEventListener('click', () => act(b.dataset.tog));
$('[data-all="volets-open"]').addEventListener('click', () => go([{ ...SHOTS.facade, need: () => anyVolet(false), action: () => { allVolets(true); log('Tous les volets s’ouvrent'); }, hold: 2400 }], '', 'Les volets sont déjà ouverts'));
$('[data-all="volets-close"]').addEventListener('click', () => go([{ ...SHOTS.facade, need: () => anyVolet(true), action: () => { allVolets(false); log('Tous les volets se ferment'); }, hold: 2400 }], '', 'Les volets sont déjà fermés'));
$('[data-all="lights-off"]').addEventListener('click', () => go([{ ...SHOTS.inside, need: anyLight, action: () => { allLights(false); log('Toutes les lumières s’éteignent'); }, hold: 1800 }], '', 'Les lumières sont déjà éteintes'));
const btnCine = $('#m3d-cine'); btnCine.setAttribute('aria-pressed', String(cineOn));
// couper la cinématique en plein plan : ce qui restait à faire s'applique, et la caméra rentre à sa place
btnCine.addEventListener('click', () => { cineOn = !cineOn; btnCine.setAttribute('aria-pressed', String(cineOn));
  if (!cineOn && (fly || returnView)) { const back = returnView; cancelCine(false); if (back) flyTo(back.p, back.t); }
  log(cineOn ? 'Cinématique activée' : 'Cinématique coupée'); });
for (const b of $$('[data-cat]')) b.addEventListener('click', () => { cat = b.dataset.cat; for (const o of $$('[data-cat]')) o.setAttribute('aria-pressed', String(o === b)); });
$('#m3d-inside').addEventListener('click', () => { S.inside = !S.inside; liftCam = S.inside; log(S.inside ? 'Vue intérieure : le toit se soulève' : 'Le toit revient'); sync(); });
$('#m3d-reset').addEventListener('click', () => { cancelCine(false); resetting = true; });

// clic directement sur la 3D : volets, porte du garage, portail
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
let downAt = null;
renderer.domElement.addEventListener('pointerdown', (e) => { downAt = [e.clientX, e.clientY]; });
renderer.domElement.addEventListener('pointercancel', () => { downAt = null; }); // le doigt fait défiler la page : ce n'est pas un clic
renderer.domElement.addEventListener('pointerup', (e) => {
  const d = downAt; downAt = null;
  if (!d || Math.hypot(e.clientX - d[0], e.clientY - d[1]) > 6) return; // un glisser n'est pas un clic
  const hit = pick(e); if (!hit) return;
  const u = hit.object.userData; if (u.kind === 'volet') act('volet', u.id); if (u.kind === 'garage') act('garage'); if (u.kind === 'gate') act('gate');
});
// faire glisser ou zoomer reprend la main ; un simple clic, lui, laisse le plan continuer (ou en lance un autre)
function takeOver() { liftCam = false; resetting = false; if (fly || returnView) cancelCine(false); }
renderer.domElement.addEventListener('pointermove', (e) => {
  if (!e.buttons) { view.classList.toggle('hover-obj', !!pick(e)); return; }
  if (!downAt) return;
  const dx = Math.abs(e.clientX - downAt[0]), dy = Math.abs(e.clientY - downAt[1]);
  // au doigt, seul un glisser de côté tourne la maison (le glisser vertical fait défiler la page)
  if (Math.hypot(dx, dy) > 6 && (e.pointerType !== 'touch' || dx > dy)) takeOver();
});
// la molette : sans Ctrl, elle fait défiler la page (on ne la transmet pas à la 3D) ; avec Ctrl (ou ⌘), elle zoome.
// Le pincement d'un pavé tactile arrive aussi avec Ctrl : il zoome donc la maison, sans agrandir la page.
const zoomTip = $('.m3d__zoom');
let zoomTips = 0, zoomTipTimer = 0;
view.addEventListener('wheel', (e) => {
  if (e.ctrlKey || e.metaKey) {
    if (e.target === renderer.domElement) takeOver(); else e.preventDefault(); // sur une commande posée sur la maison : ni zoom de la page, ni zoom 3D
    return;
  }
  e.stopPropagation();
  // on rappelle comment zoomer, deux fois au plus, quand la maison est entièrement à l'écran (on l'explore, on ne fait pas que passer)
  const r = view.getBoundingClientRect();
  if (zoomTips < 2 && r.top >= -4 && r.bottom <= innerHeight + 4) {
    zoomTips++; zoomTip.classList.add('on'); clearTimeout(zoomTipTimer); zoomTipTimer = setTimeout(() => zoomTip.classList.remove('on'), 1500);
  }
}, { capture: true, passive: false });
function pick(e) { const r = renderer.domElement.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.far = Infinity; ray.setFromCamera(ndc, camera); const h = ray.intersectObjects(clickables, false)[0]; return h || null; }

// ------------------------------------------------------------------ la boucle d'animation
const occluders = [house, roofG];
const tmp = new THREE.Vector3(), dir = new THREE.Vector3();
let resetting = false, frame = 0, visible = true, last = performance.now(), roofK = 0, liftCam = false;
const sph = new THREE.Spherical(), off = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
// hors de l'écran, la maison ne se dessine pas : la page reste fluide
new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(view);
const approach = (cur, target, dt, speed = 4) => REDUCED ? target : cur + (target - cur) * (1 - Math.exp(-speed * dt));

// sur un écran plus haut que large, on élargit l'angle de vue pour garder toute la maison dans le cadre
function resize() { const w = view.clientWidth, h = view.clientHeight, a = w / h; renderer.setSize(w, h, false); camera.aspect = a;
  camera.fov = a >= 1.2 ? 30 : 2 * Math.atan(Math.tan(15 * Math.PI / 180) * 1.2 / a) * 180 / Math.PI; camera.updateProjectionMatrix(); }
new ResizeObserver(resize).observe(view); resize();

function tick(now) {
  requestAnimationFrame(tick);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!visible) return;
  const night = S.mode === 'nuit';

  // jour et nuit
  sun.intensity = approach(sun.intensity, night ? 0.05 : 3.2, dt, 2.5);
  moon.intensity = approach(moon.intensity, night ? 0.55 : 0, dt, 2.5);
  hemi.intensity = approach(hemi.intensity, night ? 0.18 : 0.9, dt, 2.5);
  const env = approach(mats[0].envMapIntensity ?? 1, night ? 0.12 : 1, dt, 2.5);
  for (const m of mats) m.envMapIntensity = env;
  renderer.toneMappingExposure = approach(renderer.toneMappingExposure, night ? 1.15 : 1.05, dt, 2.5);

  // lumières des pièces et vitrages éclairés
  for (const [id, o] of Object.entries(lights)) {
    o.k = approach(o.k, S.lights[id] ? 1 : 0, dt, 6);
    o.L.intensity = o.k * (night ? 30 : 9);
    o.lampMat.emissiveIntensity = o.k * 2.2;
    o.glow.material.opacity = o.k * (night ? 0.9 : 0.55);
    for (const gm of roomGlass[id] || []) gm.emissiveIntensity = o.k * (night ? 1.1 : 0.25);
  }
  gardenK = approach(gardenK, S.lights.jardin ? 1 : 0, dt, 6);
  gardenMat.emissiveIntensity = gardenK * 2.6; for (const L of gardenLights) L.intensity = gardenK * (night ? 9 : 3);
  for (const g of gardenGlows) g.material.opacity = gardenK * (night ? 0.95 : 0.5);

  // volets, porte du garage, portail, toit
  for (const w of WINDOWS) { const v = volets[w.id]; v.k = approach(v.k, S.volets[w.id] ? 0.02 : 1, dt, 2.2); v.roll.scale.y = v.k; }
  gdoor.rotation.x = approach(gdoor.rotation.x, S.garage ? Math.PI / 2 * 0.97 : 0, dt, 1.8);
  gateX = approach(gateX, S.gate ? -4.6 : 0, dt, 1.1); gate.position.x = gateX;
  const insideNow = S.inside || cineInside;
  roofK = approach(roofK, insideNow ? 1 : 0, dt, 2.6);
  roofG.position.y = roofK * 7; M.roof.opacity = M.roofEdge.opacity = 1 - roofK * 0.95; roofG.visible = roofK < 0.98;
  const breathe = REDUCED ? 1 : 0.85 + 0.15 * Math.sin(now / 900);
  for (const [id, m] of Object.entries(heatFloor)) { m.color.lerp(HCOL[S.heat[id]], 1 - Math.exp(-5 * dt)); m.opacity = roofK * 0.68 * breathe; }

  // caméra (cône, zone filmée au sol, balayage, voyant) et alarme
  coneK = approach(coneK, S.camera ? 1 : 0, dt, 4); coneMat.opacity = coneK * (night ? 0.05 : 0.07) * (0.85 + 0.15 * Math.sin(now / 600));
  fanMat.opacity = coneK * (night ? 0.34 : 0.55); edgeMat.opacity = coneK * 0.9;
  const sw = (now / 2400) % 1; sweep.scale.setScalar(0.06 + 0.94 * sw); sweepMat.opacity = REDUCED ? 0 : coneK * 0.75 * (1 - sw) * Math.min(1, sw * 5);
  lensGlow.material.opacity = coneK * (night ? 0.9 : 0.6) * (0.75 + 0.25 * Math.sin(now / 380));
  alarmK = approach(alarmK, S.alarm ? 1 : 0, dt, 4); const pulse = 0.65 + 0.35 * Math.sin(now / 320);
  ringMat.opacity = alarmK * 0.75 * pulse; ledMat.emissiveIntensity = alarmK * 3 * pulse;

  // la cinématique en cours : la caméra suit une courbe douce, un peu en cloche, jusqu'au plan suivant
  if (fly) {
    const u = Math.min(1, (now - fly.start) / fly.dur), e = ease(u);
    camera.position.lerpVectors(fly.p0, fly.p1, e); camera.position.y += Math.sin(Math.PI * u) * fly.lift;
    controls.target.lerpVectors(fly.t0, fly.t1, e);
    if (u >= 1) { const done = fly.resolve; fly = null; done(); }
  }
  // le travelling pendant que l'élément change : départ et arrêt en douceur, pour s'enchaîner sans à-coup avec le vol suivant
  else if (drift) { const u = Math.min(1, (now - drift.start) / drift.dur), e = (1 - Math.cos(Math.PI * u)) / 2;
    off.copy(drift.p0).sub(drift.t).applyAxisAngle(UP, drift.turn * e).multiplyScalar(1 - drift.push * e); camera.position.copy(drift.t).add(off); }
  // en vue intérieure, la caméra bascule en vue plongeante pour voir dans les pièces
  else if (liftCam) { off.copy(camera.position).sub(controls.target); sph.setFromVector3(off); sph.phi = approach(sph.phi, 0.62, dt, 2.5);
    off.setFromSpherical(sph); camera.position.copy(controls.target).add(off); if (Math.abs(sph.phi - 0.62) < 0.01) liftCam = false; }
  // vue de départ
  if (resetting && !fly) { camera.position.lerp(HOME, 1 - Math.exp(-4 * dt)); controls.target.lerp(TARGET, 1 - Math.exp(-4 * dt)); if (camera.position.distanceTo(HOME) < 0.05) resetting = false; }
  controls.update();
  renderer.render(scene, camera);

  // les commandes suivent la maison ; celles cachées derrière s'estompent
  frame++;
  const r = renderer.domElement.getBoundingClientRect();
  for (const s of spots) {
    const p = insideNow && s.pIn ? s.pIn : s.p;
    tmp.copy(p).project(camera);
    const x = (tmp.x + 1) / 2 * r.width, y = (1 - tmp.y) / 2 * r.height;
    s.el.style.transform = s.chip ? `translate(${x}px, ${y}px) translate(-50%, -50%)` : `translate(${x}px, ${y}px)`;
    const shown = s.chip ? cat === 'chauf' : (cat === 'all' || cat === s.cat);
    s.el.classList.toggle('hidden', !shown || tmp.z > 1);
    if (frame % 4 === 0 && shown) {
      dir.copy(p).sub(camera.position); const dist = dir.length(); dir.normalize();
      ray.set(camera.position, dir); ray.far = dist - 0.35;
      const hit = ray.intersectObjects(occluders, true).find((h) => h.object.visible && !(h.object.material && h.object.material.transparent && h.object.material.opacity < 0.6));
      s.el.classList.toggle('behind', !!hit);
    }
  }
}

log(TOUCH ? 'Touchez la maison pour commencer' : 'Cliquez sur la maison pour commencer');
sync(); requestAnimationFrame(tick);
