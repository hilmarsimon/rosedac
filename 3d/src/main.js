// RD160-Nachbau – fotorealistische Echtzeitansicht (Three.js, PBR, IBL, Bloom)
// Maße aus cad/frontplatte.py (mm). Koordinaten: X rechts, Y oben, Z zum Betrachter, Frontfläche z = 0.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

// ---------- Parameter (cad/frontplatte.py) ----------
const W = 430, H = 82, T = 13.5, DEV_D = 327;
const FRAME_B = 4, FRAME_R = 2, LIP_T = 1.5, PANEL_T = 3, BAND = 10;
const COVER_T = 5, BOT_T = 1, SIDE_T = 5, BEAD_W = 9, BEAD_H = 10, END_W = 11, DEPTH = 19;
const RIB_N = 10, RIB_GROOVE_W = 3, RIB_DEPTH = 2.5;
const DISP_GW = 140.4, DISP_X = 0.5, DISP_VA = [121.76, 68.7];
const BTN_X0 = -198, BTN_PITCH = 13, BTN_ROWS = [11, -11];
const KNOB_X = 166, KNOB_D = 50, KNOB_PROT = 12;
const PWR_X = 196, PWR_Y = 22, PWR_D = 12;
const FOOT_H = 5;
const S = 0.01; // mm -> Szeneneinheit

// ---------- Renderer ----------
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0c0d10);
scene.fog = new THREE.Fog(0x0c0d10, 12, 26);
const pmrem = new THREE.PMREMGenerator(renderer);
// Studio-Umgebung: dunkler Raum mit Softboxen (für Reflexionen auf Alu und Plexiglas)
function studioEnv() {
  const env = new THREE.Scene();
  env.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), new THREE.MeshBasicMaterial({ color: 0x0a0a0c, side: THREE.BackSide })));
  const box = (w, h, x, y, z, i, col = 0xffffff) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(i), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m);
  };
  box(40, 18, 0, 28, 4, 2.6);          // Deckenbox
  box(18, 26, 24, 9, 16, 2.0, 0xfff2e2); // Key rechts vorn
  box(12, 20, -26, 7, 8, 0.9, 0xdde8ff); // Fill links
  box(30, 4, 0, 10, -28, 1.2);
  box(22, 14, -14, 3, -24, 1.1, 0xf4f6ff); // Box hinten links (Rückwand)         // Streiflicht hinten
  box(40, 3, 0, 2, 30, 0.35);          // schmaler Streifen vorn (Kante auf Plexiglas)
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(100, 100), new THREE.MeshBasicMaterial({ color: 0x151517 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -3; env.add(floor);
  return pmrem.fromScene(env, 0.02).texture;
}
scene.environment = studioEnv();
scene.environmentIntensity = 1.0;

const camera = new THREE.PerspectiveCamera(30, innerWidth / innerHeight, 0.05, 100);
camera.position.set(4.2, 2.6, 7.4);
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, -0.05, -1.2);
controls.enableDamping = true;
controls.minDistance = 1.2; controls.maxDistance = 16;
controls.maxPolarAngle = Math.PI * 0.53;
controls.update();

// ---------- Licht ----------
const key = new THREE.DirectionalLight(0xfff3e6, 2.2);
key.position.set(5, 9, 6);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 25 });
key.shadow.radius = 6; key.shadow.bias = -0.0004; key.shadow.normalBias = 0.01;
scene.add(key);
const rim = new THREE.DirectionalLight(0xbcd2ff, 1.4); rim.position.set(-7, 4, -6); scene.add(rim);
const fill = new THREE.DirectionalLight(0xffffff, 0.35); fill.position.set(-4, 1.5, 8); scene.add(fill);

// ---------- Texturen ----------
function brushedTexture(size = 1024, horizontal = true) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d');
  g.fillStyle = '#c4c4c4'; g.fillRect(0, 0, size, size);
  for (let i = 0; i < 9000; i++) {
    const y = Math.random() * size, len = 80 + Math.random() * size * 0.9, x = Math.random() * size;
    const v = 196 + (Math.random() - 0.5) * 70;
    g.strokeStyle = `rgba(${v},${v},${v},${0.08 + Math.random() * 0.25})`;
    g.lineWidth = Math.random() < 0.9 ? 0.6 : 1.4;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + len, y + (Math.random() - 0.5) * 0.6); g.stroke();
    g.beginPath(); g.moveTo(x - size, y); g.lineTo(x - size + len, y); g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (!horizontal) t.rotation = Math.PI / 2;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return t;
}
const brushH = brushedTexture();

function alu(opts = {}) {
  const m = new THREE.MeshPhysicalMaterial({
    color: opts.color ?? 0xc8c9cc, metalness: 1, roughness: opts.roughness ?? 0.34,
    roughnessMap: brushH, bumpMap: brushH, bumpScale: opts.bump ?? 0.6,
    envMapIntensity: 1.0,
  });
  if (opts.repeat) { m.roughnessMap = brushH.clone(); m.roughnessMap.repeat.set(...opts.repeat); m.bumpMap = m.roughnessMap; }
  return m;
}
// Ausführungen: matt gebürstet, natur eloxiert bzw. schwarz eloxiert
const FINISH = {
  natur:   { body: 0xb8babd, cap: 0xc2c4c7, cup: 0xb0b2b5, metal: 1.0, rough: 0.74, rear: ['#808080', '#151515'] },
  schwarz: { body: 0x1e1e21, cap: 0x2a2a2d, cup: 0x1a1a1c, metal: 0.55, rough: 0.85, rear: ['#1c1c1c', '#d0d0d0'] },
};
let rearLabels;
const finishMats = [];                     // [Material, Rolle]
function fin(m, role) { finishMats.push([m, role]); return m; }
const matAluFront = fin(alu({ repeat: [1, 0.25], bump: 0.35 }), 'body');
const matAluTop = fin(alu({ repeat: [1, 1], bump: 0.35 }), 'body');
const matAluSide = fin(alu({ bump: 0.25 }), 'body');
const matDarkAlu = new THREE.MeshPhysicalMaterial({ color: 0x151517, metalness: 0.6, roughness: 0.75 });
const matBlack = new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 0.6 });
const matRubber = new THREE.MeshStandardMaterial({ color: 0x101010, roughness: 0.9 });
const matGold = new THREE.MeshPhysicalMaterial({ color: 0xe8c27a, metalness: 1, roughness: 0.18 });
const matChrome = new THREE.MeshPhysicalMaterial({ color: 0xe6e8ea, metalness: 1, roughness: 0.08 });
const matPlastic = new THREE.MeshPhysicalMaterial({ color: 0x0c0c0d, roughness: 0.45, clearcoat: 0.3 });

// ---------- Display-Inhalt (Canvas, wie test/pi/rd160_ui.py) ----------
const PX = 8;                                        // Pixel pro mm
const PW = W - 2 * FRAME_B, PH = H - 2 * FRAME_B;    // Fenster 422 x 74
const dispCanvas = document.createElement('canvas');
dispCanvas.width = PW * PX; dispCanvas.height = PH * PX;
const dctx = dispCanvas.getContext('2d');
const dispTex = new THREE.CanvasTexture(dispCanvas);
dispTex.colorSpace = THREE.SRGBColorSpace;
dispTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

const INPUTS = ['HDMI I²S', 'Network', 'USB', 'Coaxial 1', 'Coaxial 2'];
const RATES = { 'HDMI I²S': '192 kHz', 'Network': '96 kHz', 'USB': '96 kHz', 'Coaxial 1': '44.1 kHz', 'Coaxial 2': '48 kHz' };
const FILTERS = ['Sharp', 'Slow', 'Short Sharp', 'Short Slow', 'Super Slow'];
const state = { on: true, vol: 36, input: 2, filter: 0, fade: 1, knobAngle: 0, knobTarget: 0, explode: 0, explodeTarget: 0 };

function drawDisplays(time) {
  const g = dctx, s = PX;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.filter = 'blur(1.2px)';
  g.fillStyle = '#000'; g.fillRect(0, 0, dispCanvas.width, dispCanvas.height);
  if (state.fade <= 0.001) { dispTex.needsUpdate = true; return; }
  g.globalAlpha = state.fade;
  const centers = [DISP_X - DISP_GW / 2, DISP_X + DISP_GW / 2];
  const [vw, vh] = DISP_VA;
  centers.forEach((cx, i) => {
    // Sichtfläche in Canvas-Pixeln, lokales Koordinatensystem 0..1600 x 0..900 (wie Pi-UI)
    const x0 = (cx - vw / 2 + PW / 2) * s, y0 = (PH / 2 - vh / 2) * s;
    const k = (vw * s) / 1600;
    g.save(); g.translate(x0, y0); g.scale(k, k);
    g.beginPath(); g.rect(0, 0, 1600, 902); g.clip();
    g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineWidth = 3;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const font = (px, w = 400) => `${w} ${px}px "Helvetica Neue", "DejaVu Sans", Arial, sans-serif`;
    const box = (x, y, w, h, sel, txt, sub) => {
      g.lineWidth = sel ? 5 : 2.5; g.strokeRect(x, y, w, h);
      g.font = font(sel ? 32 : 28);
      if (sub) { g.fillText(txt, x + w / 2, y + h / 2 - 15); g.font = font(24); g.fillText(sub, x + w / 2, y + h / 2 + 18); }
      else g.fillText(txt, x + w / 2, y + h / 2);
    };
    const label = (x0_, x1_, txt) => {
      g.lineWidth = 3; g.beginPath(); g.moveTo(x0_, 680); g.lineTo(x1_, 680); g.stroke();
      g.font = font(32); g.fillText(txt, (x0_ + x1_) / 2, 715);
    };
    if (i === 0) {
      // INPUT
      let y = 130;
      INPUTS.forEach((n, j) => {
        const sel = j === state.input, h = sel ? 88 : 56;
        box(115, y, 325, h, sel, n, sel ? RATES[n] : null); y += h + 18;
      });
      label(88, 470, 'INPUT  /  PCM DS');
      // PCM FILTER
      g.font = font(38); g.fillText('CLOCK  Int.', 800, 105);
      g.lineWidth = 3; g.beginPath();
      g.moveTo(925, 85); g.lineTo(955, 85); g.lineTo(970, 120); g.lineTo(995, 120); g.lineTo(1010, 85); g.lineTo(1030, 85); g.lineTo(1045, 120); g.lineTo(1052, 120); g.stroke();
      y = 175;
      FILTERS.forEach((n, j) => { box(642, y, 315, 56, j === state.filter, n); y += 74; });
      label(626, 974, 'PCM FILTER');
      // DAC
      g.lineWidth = 3; g.strokeRect(1157, 212, 330, 245);
      g.font = font(42); g.fillText('Analog', 1322, 278); g.fillText('Converter', 1322, 328);
      g.fillText('DELTA  Σ', 1322, 402);
      label(1165, 1478, 'D  A  C');
    } else {
      // SOUND WAVE
      g.lineWidth = 3; g.beginPath();
      const amp = 0.35 + 0.65 * (state.vol / 60);
      for (let x = 0; x <= 680; x += 2) {
        const u = (x - 340) / 340;
        const env = Math.exp(-u * u * 9) * 95 * amp + 6;
        const yy = 352 + Math.sin(x * 0.075 - time * 6) * env * (0.85 + 0.15 * Math.sin(time * 1.3 + x * 0.01));
        x === 0 ? g.moveTo(70 + x, yy) : g.lineTo(70 + x, yy);
      }
      g.stroke();
      label(195, 625, 'SOUND WAVE');
      // VOLUME
      g.lineWidth = 3; g.beginPath(); g.moveTo(880, 120); g.lineTo(880, 568); g.lineTo(1360, 568); g.stroke();
      g.beginPath();
      for (let t = 0; t <= 1.001; t += 0.01) {
        const xx = 880 + t * 445, yy = 568 - Math.pow(t, 2.2) * 430;
        t === 0 ? g.moveTo(xx, yy) : g.lineTo(xx, yy);
      }
      g.stroke();
      const tv = state.vol / 99, px_ = 880 + tv * 445, py_ = 568 - Math.pow(tv, 2.2) * 430;
      g.beginPath(); g.arc(px_, py_, 11, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.arc(px_, py_, 4, 0, Math.PI * 2); g.fill();
      g.font = font(150, 300); g.textAlign = 'right'; g.fillText(String(state.vol), 1528, 432);
      g.textAlign = 'center';
      label(875, 1340, 'VOLUME');
    }
    g.restore();
  });
  g.globalAlpha = 1;
  dispTex.needsUpdate = true;
}

// ---------- Hilfsfunktionen Geometrie ----------
const mm = (v) => v * S;
function rrectShape(w, h, r, cx = 0, cy = 0) {
  const s = new THREE.Shape(), x = cx - w / 2, y = cy - h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
}
function rrectPath(w, h, r, cx = 0, cy = 0) { const p = new THREE.Path(); p.curves = rrectShape(w, h, r, cx, cy).curves; return p; }
function circlePath(cx, cy, r) { const p = new THREE.Path(); p.absarc(cx, cy, r, 0, Math.PI * 2, true); return p; }
function extrude(shape, depth, bevel = 0) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: depth - 2 * bevel, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel,
    bevelSegments: 2, curveSegments: 24,
  });
  if (bevel) g.translate(0, 0, bevel);
  return g;
}
// planare UVs (mm -> Textur) für extrudierte Teile, damit der Schliff stimmt
function planarUV(geo, axisU, axisV, scale = 1 / 430) {
  const p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getComponent(i, axisU) * scale, p.getComponent(i, axisV) * scale);
  uv.needsUpdate = true; return geo;
}
function mesh(geo, mat, cast = true, recv = true) {
  const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = recv; return m;
}

const device = new THREE.Group();
device.scale.setScalar(S);
scene.add(device);
// Baugruppen für die Explosionsansicht: Versatz in mm bei voller Explosion
const EXPLODE = {
  blende: [0, 0, 60], plexi: [0, 0, 105], btns: [0, 0, 135], knob: [0, 0, 165],
  top: [0, 110, 0], bottom: [0, -55, 0], sideL: [-75, 0, 0], sideR: [75, 0, 0], rear: [0, 0, -95],
};
const EXPLODE_LIFT = 55;              // Gerät anheben, damit Boden und Füße über dem Studioboden bleiben
const G = {};
for (const k of Object.keys(EXPLODE)) { G[k] = new THREE.Group(); device.add(G[k]); }

// ---------- Front-Blende (Alu, Lippe + Band, Fenster) ----------
{
  const outer = rrectShape(W, H, 0.6);
  outer.holes.push(rrectPath(PW, PH, FRAME_R));
  // Blende: volle Tiefe Band (10 mm), Fenster durch
  const g = planarUV(extrude(outer, BAND, 0.45), 0, 1);
  const m = mesh(g, matAluFront); m.position.z = -BAND; G.blende.add(m);
  // Rückwärtiger Flansch/Seitenwände der Front bis DEPTH (sichtbar an den Enden)
  for (const sx of [-1, 1]) {
    const e = mesh(new THREE.BoxGeometry(END_W, H, DEPTH - BAND), matAluFront);
    e.position.set(sx * (W / 2 - END_W / 2), 0, -BAND - (DEPTH - BAND) / 2); G.blende.add(e);
  }
  // Schwarzer Falzgrund hinter dem Fenster (verhindert Durchsicht)
  const back = mesh(new THREE.PlaneGeometry(PW, PH), matBlack, false, false);
  back.position.z = -LIP_T - PANEL_T - 0.05; G.plexi.add(back);
}

// ---------- Plexiglas-Front mit Displays ----------
const panelMat = new THREE.MeshPhysicalMaterial({
  // Plexiglas matt (satiniert): breite, schwache Reflexe, kein Klarlack
  color: 0x060607, roughness: 0.62, metalness: 0, clearcoat: 0,
  emissive: 0xffffff, emissiveMap: dispTex, emissiveIntensity: 1.0, specularIntensity: 0.35, ior: 1.49, envMapIntensity: 0.5,
});
{
  const shape = rrectShape(PW - 0.02, PH - 0.02, FRAME_R);
  for (let i = 0; i < 5; i++) for (const y of BTN_ROWS) shape.holes.push(circlePath(BTN_X0 + i * BTN_PITCH, y, 3.3));
  shape.holes.push(circlePath(PWR_X, PWR_Y, 6.3));
  shape.holes.push(circlePath(KNOB_X, 0, 25.5));
  const g = extrude(shape, PANEL_T);
  // UV: Fenster 0..1
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + PW / 2) / PW, (p.getY(i) + PH / 2) / PH);
  const m = mesh(g, panelMat, false, true);
  m.position.z = -LIP_T - PANEL_T; G.plexi.add(m);
}

// ---------- Taster (2 x 5) + Einschalttaster ----------
const buttons = [];
{
  const capMat = fin(alu({ bump: 0.1 }), 'cap');
  const capGeo = new THREE.CylinderGeometry(3, 3, 6, 40); capGeo.rotateX(Math.PI / 2);
  const capTop = new THREE.CylinderGeometry(2.75, 3, 0.25, 40); capTop.rotateX(Math.PI / 2);
  let id = 0;
  for (const y of BTN_ROWS) for (let i = 0; i < 5; i++) {
    const g = new THREE.Group();
    const c = mesh(capGeo, capMat); c.position.z = -3.0; g.add(c);
    const t = mesh(capTop, capMat); t.position.z = 0.125; g.add(t);
    g.position.set(BTN_X0 + i * BTN_PITCH, y, -0.2);
    g.userData = { kind: 'btn', id: id++, rest: -0.2 };
    G.btns.add(g); buttons.push(g);
  }
  // Einschaltkappe mit Symbol
  const ic = document.createElement('canvas'); ic.width = ic.height = 256;
  const x = ic.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 256);
  x.strokeStyle = '#000'; x.lineWidth = 12; x.lineCap = 'round';
  x.beginPath(); x.arc(128, 136, 58, -Math.PI / 2 + 0.75, -Math.PI / 2 - 0.75 + Math.PI * 2); x.stroke();
  x.beginPath(); x.moveTo(128, 64); x.lineTo(128, 130); x.stroke();
  const it = new THREE.CanvasTexture(ic);
  const pm = fin(alu({ bump: 0.05 }), 'cap');
  const pfront = fin(new THREE.MeshPhysicalMaterial({ color: 0xc4c5c8, metalness: 1, roughness: 0.6, bumpMap: it, bumpScale: 3, roughnessMap: it }), 'cap');
  const pg = new THREE.CylinderGeometry(PWR_D / 2, PWR_D / 2, 6, 64); pg.rotateX(Math.PI / 2);
  const g = new THREE.Group();
  const body = new THREE.Mesh(pg, [pm, pfront, pm]); body.castShadow = true; body.position.z = -3; g.add(body);
  g.position.set(PWR_X, PWR_Y, 0.4);
  g.userData = { kind: 'pwr', rest: 0.4 };
  G.btns.add(g); buttons.push(g);
}

// ---------- Drehknopf (Becher Alu schwarz, PMMA-Lichtleiter, Konuseinsatz) ----------
const knob = new THREE.Group();
const ringMat = new THREE.MeshStandardMaterial({ color: 0x6a6a6a, emissive: 0xfff1e0, emissiveIntensity: 0.4, roughness: 0.8 });
{
  const lathe = (pts, mat, seg = 128) => {
    const g = new THREE.LatheGeometry(pts.map(([r, z]) => new THREE.Vector2(r, z)), seg);
    g.rotateX(Math.PI / 2); // Lathe-Achse Y -> Z
    return mesh(g, mat);
  };
  // Becher: außen Ø50, vorn Lippe, innen Ø45 (Lichtleiter liegt innen an)
  const cupMat = fin(new THREE.MeshPhysicalMaterial({
    color: 0x18181a, metalness: 0.9, roughness: 0.7, roughnessMap: brushH, bumpMap: brushH, bumpScale: 0.2,
  }), 'cup');
  knob.add(lathe([[22.5, -LIP_T - 0.5], [25, -LIP_T - 0.5], [25, KNOB_PROT - 0.6], [24.6, KNOB_PROT], [22.6, KNOB_PROT], [22.5, KNOB_PROT - 0.4], [22.5, 0]].reverse(), cupMat));
  // Lichtleiter PMMA Ø45/41,6, Vorderkante mattiert -> leuchtender Ring
  knob.add(lathe([[20.8, KNOB_PROT - 0.4], [22.35, KNOB_PROT - 0.4], [22.35, 0.5], [20.8, 0.5]].reverse(), ringMat));
  // Konuseinsatz Alu Ø40 -> Ø24, gedreht (Drehriefen)
  const turn = document.createElement('canvas'); turn.width = 1024; turn.height = 8;
  const tx = turn.getContext('2d');
  for (let i = 0; i < 1024; i++) { const v = 110 + Math.random() * 60 + 30 * Math.sin(i * 0.9); tx.fillStyle = `rgb(${v},${v},${v})`; tx.fillRect(i, 0, 1, 8); }
  const tt = new THREE.CanvasTexture(turn);
  const coneMat = new THREE.MeshPhysicalMaterial({ color: 0x6f7074, metalness: 1, roughness: 0.3, roughnessMap: tt, bumpMap: tt, bumpScale: 0.4 });
  knob.add(lathe([[20.8, KNOB_PROT - 0.4], [20, KNOB_PROT - 0.6], [12, 1.2], [11.5, 1.0]].reverse(), coneMat));
  // Mittelscheibe = Becherboden, dunkel
  const disc = new THREE.CircleGeometry(11.6, 96);
  const dm = mesh(disc, cupMat); dm.position.z = 1.0; knob.add(dm);
  // dezenter Lichtschein auf der Platte um den Knopf
  const hc = document.createElement('canvas'); hc.width = hc.height = 256;
  const hx = hc.getContext('2d'); const gr = hx.createRadialGradient(128, 128, 60, 128, 128, 128);
  gr.addColorStop(0, 'rgba(255,240,220,0.07)'); gr.addColorStop(0.25, 'rgba(255,240,220,0.02)'); gr.addColorStop(1, 'rgba(255,240,220,0)');
  hx.fillStyle = gr; hx.fillRect(0, 0, 256, 256);
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(64, 64), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(hc), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  halo.position.set(KNOB_X, 0, 0.05); G.knob.add(halo);
  knob.userData.halo = halo;
}
knob.position.set(KNOB_X, 0, 0);
G.knob.add(knob);

// ---------- Seitenteile: C-Profil, außen 10 Rippen ----------
{
  const yB = -H / 2 + BOT_T, yT = H / 2 - COVER_T;           // zwischen Bodenblech und Deckel
  const L = DEV_D - DEPTH;                                    // hinter den Front-Seitenwänden
  for (const sx of [-1, 1]) {
    const X = (u) => sx * (W / 2 - u);                        // u: Abstand vom Außenrand
    const s = new THREE.Shape();
    const pitch = (yT - yB) / RIB_N, r = RIB_GROOVE_W / 2;
    const pts = [];
    pts.push([SIDE_T + BEAD_W, yB], [0.6, yB]);
    for (let k = 0; k < RIB_N; k++) {
      const a = yB + pitch * k + (k === 0 ? 0 : r), b = k === RIB_N - 1 ? yT : yB + pitch * (k + 1) - r;
      // gewölbte Rippe
      for (let j = 0; j <= 8; j++) { const t = j / 8; pts.push([0.6 * (1 - Math.sin(t * Math.PI)) + 0.0, a + (b - a) * t]); }
      if (k < RIB_N - 1) {
        const c = b + r;
        for (let j = 0; j <= 10; j++) { const ang = -Math.PI / 2 + Math.PI * j / 10; pts.push([0.6 + (RIB_DEPTH - r - 0.6) + Math.cos(ang) * r, c + Math.sin(ang) * r]); }
      }
    }
    pts.push([SIDE_T + BEAD_W, yT], [SIDE_T + BEAD_W, yT - BEAD_H], [SIDE_T, yT - BEAD_H], [SIDE_T, yB + BEAD_H], [SIDE_T + BEAD_W, yB + BEAD_H]);
    const P = sx > 0 ? pts : pts.slice().reverse();
    P.forEach(([u, y], i) => (i ? s.lineTo(X(u), y) : s.moveTo(X(u), y)));
    const g = new THREE.ExtrudeGeometry(s, { depth: L, bevelEnabled: false, curveSegments: 4 });
    planarUV(g, 2, 1, 1 / 300);
    const m = mesh(g, matAluSide); m.position.z = -DEV_D; (sx < 0 ? G.sideL : G.sideR).add(m);
  }
}

// ---------- Deckel (5 mm, Ziernut) + Bodenblech ----------
{
  const zF = -BAND - 0.3, zR = -DEV_D;
  const g = new RoundedBoxGeometry(W - 0.2, COVER_T, zF - zR, 2, 0.6);
  planarUV(g, 0, 2, 1 / 430);
  const top = mesh(g, matAluTop); top.position.set(0, H / 2 - COVER_T / 2, (zF + zR) / 2); G.top.add(top);
  // Ziernut wie make_deco_groove() in cad/frontplatte.py: vorn quer direkt an der Fuge zum Frontteil,
  // seitlich gerade bis hinten offen (läuft aus); Seitenlinie = Nut + Fuge breit
  const DECO_W = 0.6, JOINT = 0.3;
  const xo = W / 2 - END_W - JOINT, xi = xo - DECO_W;
  const grooveMat = new THREE.MeshStandardMaterial({ color: 0x202124, metalness: 0.8, roughness: 0.7 });
  const gy = H / 2 + 0.01;
  const add = (w, d, x, z) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, d), grooveMat); q.rotation.x = -Math.PI / 2; q.position.set(x, gy, z); G.top.add(q); };
  add(2 * xo, DECO_W, 0, zF - DECO_W / 2);                                  // Stirnlinie an der Front
  for (const sx of [-1, 1]) add(DECO_W + JOINT, zF - zR, sx * (xi + (DECO_W + JOINT) / 2), (zF + zR) / 2); // Seitenlinien bis hinten
  // Nutauslauf an der Deckel-Hinterkante (offen)
  for (const sx of [-1, 1]) {
    const q = new THREE.Mesh(new THREE.PlaneGeometry(DECO_W + JOINT, 0.15), grooveMat);
    q.rotation.y = Math.PI; q.position.set(sx * (xi + (DECO_W + JOINT) / 2), H / 2 - 0.075, zR - 0.01); G.top.add(q);
  }
  const bot = mesh(new THREE.BoxGeometry(W - 0.2, BOT_T, DEV_D - BAND), matDarkAlu);
  bot.position.set(0, -H / 2 + BOT_T / 2, -BAND - (DEV_D - BAND) / 2); G.bottom.add(bot);
  // Füße
  const fg = new THREE.CylinderGeometry(15, 16, FOOT_H, 64);
  for (const fx of [-170, 170]) for (const fz of [-45, -290]) {
    const f = mesh(fg, matDarkAlu); f.position.set(fx, -H / 2 - FOOT_H / 2, fz); G.bottom.add(f);
    const pad = mesh(new THREE.CylinderGeometry(12, 12, 0.8, 48), matRubber); pad.position.set(fx, -H / 2 - FOOT_H - 0.3, fz); G.bottom.add(pad);
  }
}

// ---------- Rückwand mit Buchsen (cad/out/daten/RD160_Rueckwand_Buchsen.csv) ----------
{
  const RW = W - 2 * (SIDE_T + 0.2), RH = H - COVER_T - BOT_T - 0.4, RT = 3, zR = -DEV_D + 2;
  const jacks = [
    [1, 'CIRCUIT BREAKER', 'brk', -184.5, 13.0], [2, 'GND', 'gnd', -155.7, 9.5], [3, 'POWER / AC INPUT', 'iec', -174.1, -10.0],
    [4, 'BALANCED R', 'xlrm', -95.8, -8.2], [5, 'UNBAL. R', 'rca', -64.9, -8.2], [6, 'TRIG IN', 'jack', -39.0, 9.7],
    [7, 'TRIG OUT', 'jack', -39.0, -6.5], [8, 'SVC', 'usbc', -39.2, -19.3], [9, 'AES/EBU', 'xlrf', -13.8, -7.2],
    [10, 'COAX.1', 'rca', 13.4, 9.7], [11, 'OPTICAL', 'tos', 13.4, -14.9], [12, 'COAX.2', 'bnc', 37.1, 9.7],
    [13, 'I2S', 'hdmi', 37.1, -17.1], [14, 'USB', 'usbb', 61.4, -15.1], [15, 'LAN', 'rj45', 85.5, -11.5],
    [16, 'UNBAL. L', 'rca', 113.1, -8.2], [17, 'BALANCED L', 'xlrm', 144.3, -8.2],
  ];
  const yc = (-H / 2 + BOT_T + H / 2 - COVER_T) / 2;
  // Beschriftung (Siebdruck) als Textur; Rückansicht: Welt-x = -v
  const lc = document.createElement('canvas'); lc.width = 4096; lc.height = Math.round(4096 * RH / RW);
  const lx = lc.getContext('2d'); const ks = lc.width / RW;
  const holeR = { brk: 4.8, gnd: 3.25, iec: 0, xlrm: 12, xlrf: 12, rca: 5, jack: 3.1, usbc: 0, bnc: 4.85, tos: 0, hdmi: 0, usbb: 0, rj45: 0 };
  const lt = new THREE.CanvasTexture(lc); lt.anisotropy = 8;
  rearLabels = ([bg, fg]) => {
  lx.fillStyle = bg; lx.fillRect(0, 0, lc.width, lc.height);
  lx.fillStyle = fg; lx.textAlign = 'center'; lx.font = `600 ${2.1 * ks}px "Helvetica Neue", Arial, sans-serif`;
  for (const [, name, type, v, y] of jacks) {
    // Canvas liegt in Rückansicht: u = v (von hinten links -> rechts)
    const off = (type.startsWith('xlr') ? 15.5 : type === 'iec' ? 13.5 : type === 'rca' || type === 'bnc' ? 7.5 : 6.2);
    lx.fillText(name, (v + RW / 2) * ks, (yc + RH / 2 - (y + off)) * ks);
  }
  lx.font = `700 ${3.2 * ks}px "Helvetica Neue", Arial, sans-serif`; lx.textAlign = 'left';
  lx.textAlign = 'right'; lx.fillText('RD160  ·  DIY', (RW - 12) * ks, 0.2 * lc.height);
  lt.needsUpdate = true;
  };
  const rearMat = fin(new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0.55, roughness: 0.8, map: lt, roughnessMap: brushH, bumpMap: brushH, bumpScale: 0.3 }), 'rear');
  // Platte mit Ausschnitten
  const s = rrectShape(RW, RH, 0.5, 0, yc);
  const X = (v) => -v;
  for (const [, , type, v, y] of jacks) {
    if (holeR[type]) s.holes.push(circlePath(X(v), y, holeR[type]));
    else {
      const d = { iec: [27.8, 20], usbc: [9.6, 3.9], tos: [9.5, 10], hdmi: [16, 7], usbb: [12.5, 11], rj45: [16.5, 14] }[type];
      s.holes.push(rrectPath(d[0], d[1], type === 'usbc' ? 1.9 : 0.6, X(v), y));
    }
  }
  const g = extrude(s, RT, 0.3);
  // UV: Rückansicht (gespiegeltes x)
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (-p.getX(i) + RW / 2) / RW, (p.getY(i) - yc + RH / 2) / RH);
  const plate = mesh(g, rearMat); plate.position.z = zR - RT; G.rear.add(plate);
  // Innenraum dunkel
  const inner = mesh(new THREE.PlaneGeometry(RW, RH), matBlack, false, false); inner.position.set(0, yc, zR + 30); inner.rotation.y = Math.PI; G.rear.add(inner);

  const zf = zR - RT; // Außenfläche Rückwand
  const cyl = (r, l, mat, x, y, z, seg = 48) => { const c = new THREE.CylinderGeometry(r, r, l, seg); c.rotateX(Math.PI / 2); const m = mesh(c, mat); m.position.set(x, y, z - l / 2); G.rear.add(m); return m; };
  const box = (w, h, d, mat, x, y, z) => { const m = mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(0.5, w / 4, h / 4)), mat); m.position.set(x, y, z - d / 2); G.rear.add(m); return m; };
  for (const [, , type, v, y] of jacks) {
    const x = X(v);
    switch (type) {
      case 'xlrm': case 'xlrf': {
        const fl = new THREE.Shape(); fl.absarc(0, 0, 13, 0, Math.PI * 2); fl.holes.push(circlePath(0, 0, 9.5));
        const fm = mesh(extrude(fl, 1.2, 0.3), matChrome); fm.position.set(x, y, zf - 1.2); G.rear.add(fm);
        cyl(9.5, 0.6, matPlastic, x, y, zf - 6);
        for (const a of [Math.PI / 2, Math.PI / 2 + 2.3, Math.PI / 2 - 2.3]) cyl(type === 'xlrm' ? 0.8 : 1.1, type === 'xlrm' ? 5 : 0.3, type === 'xlrm' ? matGold : matBlack, x + Math.cos(a) * 4, y + Math.sin(a) * 4, zf - 1);
        for (const d of [[-9.5, 12], [9.5, -12]]) cyl(1.3, 0.8, matChrome, x + d[0], y + d[1], zf);
        cyl(1.5, 1.6, matBlack, x, y + 10.5, zf - 0.4, 6);
        break;
      }
      case 'rca': cyl(4.2, 1.5, matPlastic, x, y, zf); cyl(4, 9, matGold, x, y, zf - 1.5); cyl(3.1, 9.1, matBlack, x, y, zf - 1.5); cyl(0.8, 8, matGold, x, y, zf - 2); break;
      case 'bnc': cyl(5.5, 1.5, matChrome, x, y, zf, 6); cyl(4.8, 9, matChrome, x, y, zf - 1.5); cyl(3.6, 9.2, matPlastic, x, y, zf - 1.5); cyl(0.6, 6, matGold, x, y, zf - 3); break;
      case 'jack': cyl(4, 2.5, matChrome, x, y, zf, 6); cyl(1.8, 2.6, matBlack, x, y, zf); break;
      case 'gnd': cyl(5, 3, matPlastic, x, y, zf); cyl(4.2, 10, matGold, x, y, zf - 3, 6); cyl(2.2, 3, matGold, x, y, zf - 13); break;
      case 'brk': cyl(6, 2.5, matChrome, x, y, zf, 6); cyl(4.4, 4, matChrome, x, y, zf - 2.5); cyl(3, 9, matBlack, x, y, zf - 6.5); break;
      case 'iec': {
        box(31, 23, 2, matPlastic, x, y, zf); box(24.5, 13.5, 0.5, matBlack, x, y + 2.5, zf - 1.6);
        for (const dx of [-7, 0, 7]) cyl(0.9, 4, matChrome, x + dx, y + (dx ? 2 : 4.5), zf - 1.5, 6);
        box(13, 6, 2.5, matPlastic, x, y - 7, zf - 1.5);
        for (const dx of [-20, 20]) cyl(1.6, 1, matChrome, x + dx, y, zf);
        break;
      }
      case 'usbc': box(9.6, 3.9, 0.6, matChrome, x, y, zf); box(8.2, 2.5, 0.7, matBlack, x, y, zf - 0.1); break;
      case 'tos': box(12, 12, 1.2, matPlastic, x, y, zf); box(5, 4.5, 1.3, matBlack, x, y, zf - 0.1); break;
      case 'hdmi': box(16, 7, 0.5, matChrome, x, y, zf); box(14, 5, 0.6, matBlack, x, y, zf - 0.05); break;
      case 'usbb': box(12.5, 11, 0.5, matChrome, x, y, zf); box(8.5, 7.5, 0.6, matBlack, x, y, zf - 0.05); break;
      case 'rj45': box(16.5, 14, 0.5, matChrome, x, y, zf); box(12, 10, 0.6, matBlack, x, y + 0.5, zf - 0.05); break;
    }
  }
  // Senkschrauben am Rand
  const screwMat = new THREE.MeshPhysicalMaterial({ color: 0x9a9b9e, metalness: 1, roughness: 0.3 });
  const sx = [-200, -120, 0, 120, 200], syT = H / 2 - COVER_T - 4, syB = -H / 2 + BOT_T + 4;
  for (const x of sx) for (const y of [syT, syB]) cyl(2.6, 0.3, screwMat, x, y, zf);
  for (const x of [-205, 205]) cyl(2.6, 0.3, screwMat, x, yc, zf);
}

// ---------- Ausführung umschalten ----------
function setFinish(name) {
  const f = FINISH[name];
  for (const [m, role] of finishMats) {
    if (role === 'rear') { rearLabels(f.rear); m.metalness = f.metal * 0.6; continue; }
    m.color.setHex(f[role]); m.metalness = f.metal; m.roughness = f.rough; m.needsUpdate = true;
  }
  document.querySelectorAll('[data-finish]').forEach((b) => b.classList.toggle('on', b.dataset.finish === name));
}

// ---------- Boden / Studio ----------
{
  const fy = -H / 2 - FOOT_H - 0.8;
  const floor = new THREE.Mesh(new THREE.CircleGeometry(30, 96),
    new THREE.MeshPhysicalMaterial({ color: 0x101113, roughness: 0.95, metalness: 0, specularIntensity: 0.15, envMapIntensity: 0.25 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = mm(fy); floor.receiveShadow = true; scene.add(floor);
  // Kontaktschatten (weich, unter dem Gerät)
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d'); const gr = x.createRadialGradient(128, 128, 20, 128, 128, 128);
  gr.addColorStop(0, 'rgba(0,0,0,0.85)'); gr.addColorStop(0.6, 'rgba(0,0,0,0.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 256, 256);
  const cs = new THREE.Mesh(new THREE.PlaneGeometry(mm(W * 1.35), mm(DEV_D * 1.45)),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  cs.rotation.x = -Math.PI / 2; cs.position.set(0, mm(fy) + 0.002, mm(-DEV_D / 2)); scene.add(cs);
  // Lichtschein der Displays auf dem Boden vor dem Gerät
  const sc = document.createElement('canvas'); sc.width = 512; sc.height = 128;
  const sx = sc.getContext('2d'); const sg = sx.createRadialGradient(256, 0, 10, 256, 0, 256);
  sg.addColorStop(0, 'rgba(255,255,255,0.10)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
  sx.fillStyle = sg; sx.fillRect(0, 0, 512, 128);
  const spill = new THREE.Mesh(new THREE.PlaneGeometry(mm(W * 1.1), mm(110)),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  spill.rotation.x = -Math.PI / 2; spill.position.set(0, mm(fy) + 0.003, mm(55)); scene.add(spill);
  scene.userData.spill = spill;
}

// ---------- Nachbearbeitung ----------
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.18, 0.25, 1.0);
composer.addPass(bloom);
composer.addPass(new OutputPass());

// ---------- Bedienung ----------
const raycaster = new THREE.Raycaster(), pointer = new THREE.Vector2();
const hud = document.getElementById('hud');
function setVol(v) { state.vol = Math.max(0, Math.min(99, v)); state.knobTarget = -state.vol * (Math.PI / 24); }
function pick(e) {
  const r = renderer.domElement.getBoundingClientRect();
  pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects([knob, ...buttons], true);
  if (!hits.length) return null;
  let o = hits[0].object; while (o && o !== knob && !o.userData.kind) o = o.parent;
  return o;
}
function press(b) {
  b.position.z = b.userData.rest - 0.6;
  setTimeout(() => (b.position.z = b.userData.rest), 140);
  if (b.userData.kind === 'pwr') { state.on = !state.on; return; }
  if (!state.on) return;
  const id = b.userData.id;
  if (id < 5) state.input = id;                     // obere Reihe: Eingang
  else if (id < 10) state.filter = id - 5;          // untere Reihe: Filter
}
let downAt = null;
renderer.domElement.addEventListener('pointerdown', (e) => { downAt = [e.clientX, e.clientY]; });
renderer.domElement.addEventListener('pointerup', (e) => {
  if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 5) return;
  const o = pick(e); if (o && o !== knob) press(o);
});
renderer.domElement.addEventListener('pointermove', (e) => {
  const o = pick(e); renderer.domElement.style.cursor = o ? (o === knob ? 'ns-resize' : 'pointer') : 'grab';
});
renderer.domElement.addEventListener('wheel', (e) => {
  if (pick(e) === knob) { e.preventDefault(); e.stopImmediatePropagation(); if (state.on) setVol(state.vol + (e.deltaY < 0 ? 1 : -1)); }
}, { capture: true, passive: false });
addEventListener('keydown', (e) => {
  if (!state.on && e.key !== 'p' && e.key !== 'e') return;
  if (e.key === 'ArrowUp') setVol(state.vol + 1);
  if (e.key === 'ArrowDown') setVol(state.vol - 1);
  if (e.key === 'ArrowRight') state.filter = (state.filter + 1) % 5;
  if (e.key === 'ArrowLeft') state.input = (state.input + 1) % 5;
  if (e.key === 'p') state.on = !state.on;
  if (e.key === 'e') setExplode(state.explodeTarget > 0.5 ? 0 : 1);
});

// Kamerafahrten
const views = {
  front: [[0, 0.05, 6.2], [0, 0, -0.5]],
  iso: [[4.2, 2.6, 7.4], [0, -0.05, -1.2]],
  knob: [[2.6, 0.35, 1.6], [1.55, 0, 0]],
  top: [[-3.6, 4.2, 3.2], [0, 0, -1.6]],
  rear: [[-3.2, 1.4, -8.2], [0, 0, -2.0]],
};
let fly = null;
function goto(name) {
  const [p, t] = views[name];
  fly = { p0: camera.position.clone(), t0: controls.target.clone(), p1: new THREE.Vector3(...p), t1: new THREE.Vector3(...t), k: 0 };
}
document.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', () => goto(b.dataset.view)));
const autoBtn = document.getElementById('auto');
autoBtn.addEventListener('click', () => { controls.autoRotate = !controls.autoRotate; autoBtn.classList.toggle('on', controls.autoRotate); });
controls.autoRotateSpeed = 0.6;
const explodeBtn = document.getElementById('explode'), explodeSlider = document.getElementById('explodeAmt');
function setExplode(v) { state.explodeTarget = v; explodeBtn.classList.toggle('on', v > 0.5); }
explodeBtn.addEventListener('click', () => setExplode(state.explodeTarget > 0.5 ? 0 : 1));
explodeSlider.addEventListener('input', () => { state.explodeTarget = state.explode = +explodeSlider.value - 1e-3; setExplode(+explodeSlider.value); });
document.getElementById('pwr').addEventListener('click', () => (state.on = !state.on));

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight); composer.setSize(innerWidth, innerHeight);
});

// ---------- Schleife ----------
setVol(36);
setFinish('natur');
document.querySelectorAll('[data-finish]').forEach((b) => b.addEventListener('click', () => setFinish(b.dataset.finish)));
const clock = new THREE.Clock();
let lastDraw = 0;
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
  state.fade += ((state.on ? 1 : 0) - state.fade) * Math.min(1, dt * 5);
  state.knobAngle += (state.knobTarget - state.knobAngle) * Math.min(1, dt * 12);
  knob.rotation.z = state.knobAngle;
  if (Math.abs(state.explodeTarget - state.explode) > 1e-4) {
    state.explode += (state.explodeTarget - state.explode) * Math.min(1, dt * 3.5);
    const e = state.explode;
    for (const [k, [x, y, z]] of Object.entries(EXPLODE)) G[k].position.set(x * e, y * e, z * e);
    device.position.y = mm(EXPLODE_LIFT) * e;
    explodeSlider.value = e;
  }
  ringMat.emissiveIntensity = 0.01 + 0.4 * state.fade;
  knob.userData.halo.material.opacity = state.fade;
  scene.userData.spill.material.opacity = state.fade;
  if (t - lastDraw > 1 / 30) { drawDisplays(t); lastDraw = t; }
  if (fly) {
    fly.k = Math.min(1, fly.k + dt * 0.9); const e = fly.k < 0.5 ? 4 * fly.k ** 3 : 1 - (-2 * fly.k + 2) ** 3 / 2;
    camera.position.lerpVectors(fly.p0, fly.p1, e); controls.target.lerpVectors(fly.t0, fly.t1, e);
    if (fly.k >= 1) fly = null;
  }
  controls.update();
  composer.render();
  if (hud) hud.textContent = state.on ? `${INPUTS[state.input]} · ${FILTERS[state.filter]} · VOL ${state.vol}` : 'Standby';
});
document.getElementById('loading')?.remove();
