// Sol et quartier : place de l'Opéra, boulevards plantés, avenue de l'Opéra, îlots haussmanniens stylisés
// (façades dessinées dans une CanvasTexture, fenêtres éclairées la nuit), candélabres.
import * as THREE from 'three';
import { Builder, tf } from '../model/builder.js';
import { hipRoofGeometry } from '../model/parts.js';

const FLOOR_H = 3.6;
const FLOORS = 6;
const BAY = 4.2;
const BAYS = 8;
const BLOCK_H = FLOOR_H * FLOORS;

function rng(seed) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

function facadeTextures() {
  const W = 512;
  const H = 512;
  const day = document.createElement('canvas');
  const night = document.createElement('canvas');
  day.width = night.width = W;
  day.height = night.height = H;
  const g = day.getContext('2d');
  const n = night.getContext('2d');
  const rnd = rng(11);
  g.fillStyle = '#d8ccb1';
  g.fillRect(0, 0, W, H);
  n.fillStyle = '#000';
  n.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(110, 90, 60, 0.13)';
  for (let y = 0; y < H; y += 9) g.fillRect(0, y, W, 1);
  const bw = W / BAYS;
  const fh = H / FLOORS;
  for (let f = 0; f < FLOORS; f++) {
    const top = H - (f + 1) * fh;
    for (let i = 0; i < BAYS; i++) {
      const x = i * bw;
      if (f === 0) {
        g.fillStyle = '#3a342f';
        g.fillRect(x + 5, top + fh * 0.22, bw - 10, fh * 0.78);
        if (rnd() < 0.55) {
          g.fillStyle = ['#8c2f2a', '#2f5d4a', '#2c3f6b', '#7a5a2a'][Math.floor(rnd() * 4)];
          g.fillRect(x + 3, top + fh * 0.14, bw - 6, fh * 0.11);
        }
        n.fillStyle = `rgba(255, ${190 + Math.floor(rnd() * 40)}, ${110 + Math.floor(rnd() * 50)}, ${0.6 + rnd() * 0.4})`;
        n.fillRect(x + 5, top + fh * 0.3, bw - 10, fh * 0.7);
      } else {
        const wx = x + bw * 0.3;
        const ww = bw * 0.4;
        const wy = top + fh * (f === 5 ? 0.3 : 0.2);
        const wh = fh * (f === 5 ? 0.5 : 0.62);
        g.fillStyle = '#efe7d4';
        g.fillRect(wx - 3, wy - 4, ww + 6, wh + 6);
        g.fillStyle = '#3a414b';
        g.fillRect(wx, wy, ww, wh);
        g.fillStyle = 'rgba(255,255,255,0.13)';
        g.fillRect(wx, wy, ww * 0.45, wh);
        if (rnd() < 0.45) {
          n.fillStyle = `rgba(255, ${170 + Math.floor(rnd() * 60)}, ${90 + Math.floor(rnd() * 70)}, ${0.55 + rnd() * 0.45})`;
          n.fillRect(wx, wy, ww, wh);
        }
      }
    }
    if (f === 2 || f === 5) {
      g.fillStyle = '#26272a';
      g.fillRect(0, top + fh * 0.8, W, 4);
      for (let x = 0; x < W; x += 5) g.fillRect(x, top + fh * 0.7, 1, fh * 0.1);
    }
    if (f === 1) {
      g.fillStyle = '#c9bb9d';
      g.fillRect(0, top + fh - 5, W, 5);
    }
  }
  g.fillStyle = '#bfae8e';
  g.fillRect(0, 0, W, 8);
  const mk = (c) => {
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  };
  return { day: mk(day), night: mk(night) };
}

// Boîte dont les UV suivent les mètres réels (une tuile = 8 travées × 6 niveaux).
function blockGeometry(w, h, d) {
  const g = new THREE.BoxGeometry(w, h, d);
  const pos = g.attributes.position;
  const nor = g.attributes.normal;
  const uv = g.attributes.uv;
  const tile = BAY * BAYS;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const nx = nor.getX(i);
    const nz = nor.getZ(i);
    let u;
    let v = (y + h / 2) / BLOCK_H;
    if (Math.abs(nx) > 0.5) u = (nx > 0 ? -z : z) / tile;
    else if (Math.abs(nz) > 0.5) u = (nz > 0 ? x : -x) / tile;
    else {
      u = 0.01;
      v = 0.995;
    }
    uv.setXY(i, u, v);
  }
  return g;
}

const NEAR_ISLANDS = [
  [-150, -84, -95, -30],
  [-150, -84, 46, 112],
  [-84, -68, 90, 112],
  [80, 150, -95, -14],
  [80, 150, 4, 112],
  [66, 80, 90, 112],
  [-150, -62, -205, -128],
  [-46, 44, -205, -128],
  [60, 150, -205, -128],
  [-150, -30, 172, 250],
  [30, 150, 172, 250],
];

function islands() {
  const list = NEAR_ISLANDS.map((r) => [...r]);
  const rnd = rng(3);
  for (let gx = -6; gx < 6; gx++) {
    for (let gz = -6; gz <= 6; gz++) {
      const cx = (gx + 0.5) * 95;
      const cz = gz * 95 + 20;
      if (Math.abs(cx) < 170 && cz > -230 && cz < 265) continue;
      if (Math.hypot(cx, cz) > 640) continue;
      const hw = 34 + rnd() * 4;
      const hd = 32 + rnd() * 6;
      list.push([cx - hw, cx + hw, cz - hd, cz + hd]);
    }
  }
  return list;
}

function addCandelabra(b, x, z, big = false) {
  const h = big ? 7 : 5.6;
  b.add('iron', new THREE.CylinderGeometry(0.42, 0.55, 1.0, 10), tf(x, 0.5, z));
  b.add('iron', new THREE.CylinderGeometry(0.12, 0.22, h, 8), tf(x, h / 2 + 0.6, z));
  b.add('iron', new THREE.BoxGeometry(2.6, 0.1, 0.1), tf(x, h - 0.2, z));
  b.add('iron', new THREE.BoxGeometry(0.1, 0.1, big ? 2.6 : 0.1), tf(x, h - 0.2, z));
  const globes = big ? [[1.25, 0], [-1.25, 0], [0, 1.25], [0, -1.25], [0, 0]] : [[1.25, 0], [-1.25, 0], [0, 0]];
  for (const [dx, dz] of globes) {
    const top = dx === 0 && dz === 0;
    b.add('lamp', new THREE.SphereGeometry(0.34, 10, 8), tf(x + dx, h + (top ? 0.95 : 0.25), z + dz));
  }
}

export function buildGround(materials) {
  const group = new THREE.Group();
  const b = new Builder();

  // Sol et voirie.
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(2600, 2600), materials.asphalt);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);

  // Îlot de l'Opéra (trottoirs) et refuge central de la place.
  b.span('paving', -72, 63, 0, 0.14, -90, 87);
  b.span('paving', -14, 14, 0, 0.18, 103, 113);
  b.span('pavingDark', -56, 56, 0, 0.16, 84.5, 87);
  // Passages piétons et marquages.
  const stripes = (x0, x1, z0, z1, along) => {
    const n = Math.floor((along === 'x' ? x1 - x0 : z1 - z0) / 1.2);
    for (let i = 0; i < n; i++) {
      if (along === 'x') b.span('marking', x0 + i * 1.2, x0 + i * 1.2 + 0.6, 0.02, 0.05, z0, z1);
      else b.span('marking', x0, x1, 0.02, 0.05, z0 + i * 1.2, z0 + i * 1.2 + 0.6);
    }
  };
  stripes(-12, 12, 92, 97, 'x');
  stripes(-12, 12, 119, 124, 'x');
  for (let z = -95; z < 110; z += 12) {
    b.span('marking', -76.15, -75.85, 0.02, 0.05, z, z + 6);
    b.span('marking', 69.35, 69.65, 0.02, 0.05, z, z + 6);
  }
  for (let z = 170; z < 640; z += 12) b.span('marking', -0.15, 0.15, 0.02, 0.05, z, z + 6);
  for (let x = 70; x < 640; x += 12) for (const s of [-1, 1]) b.span('marking', s * x, s * (x + 6), 0.02, 0.05, 134.85, 135.15);

  // Îlots haussmanniens.
  const tex = facadeTextures();
  const blockMat = new THREE.MeshStandardMaterial({ map: tex.day, emissiveMap: tex.night, emissive: '#ffffff', emissiveIntensity: 0, roughness: 0.9 });
  materials.blocks = blockMat;
  const blocks = new Builder();
  const rnd = rng(5);
  for (const [x0, x1, z0, z1] of islands()) {
    const w = x1 - x0;
    const d = z1 - z0;
    blocks.add('blocks', blockGeometry(w, BLOCK_H, d), tf((x0 + x1) / 2, BLOCK_H / 2, (z0 + z1) / 2));
    const mh = 4 + rnd() * 2;
    blocks.add('roofs', hipRoofGeometry(w + 0.6, d + 0.6, mh, Math.min(w, d) / 2 - 0.8 < 3 ? 1.5 : 3.2), tf((x0 + x1) / 2, BLOCK_H, (z0 + z1) / 2));
    b.span('paving', x0 - 4, x1 + 4, 0, 0.12, z0 - 4, z1 + 4);
  }
  group.add(blocks.build({ blocks: blockMat, roofs: materials.zinc }));

  // Arbres des boulevards (platanes) : deux InstancedMesh.
  const trees = [];
  for (let x = 72; x < 520; x += 10) {
    for (const s of [-1, 1]) {
      trees.push([s * x, 114.5], [s * x, 155.5]);
    }
  }
  for (let x = -515; x < 520; x += 10) {
    trees.push([x, -125.5]);
    if (Math.abs(x) > 86) trees.push([x, -97.5]);
  }
  const trunkGeo = new THREE.CylinderGeometry(0.25, 0.35, 5, 6);
  trunkGeo.translate(0, 2.5, 0);
  const leafGeo = new THREE.IcosahedronGeometry(1, 1);
  const trunks = new THREE.InstancedMesh(trunkGeo, materials.trunk, trees.length);
  const leaves = new THREE.InstancedMesh(leafGeo, materials.foliage, trees.length);
  const m = new THREE.Matrix4();
  const tr = rng(9);
  trees.forEach(([x, z], i) => {
    trunks.setMatrixAt(i, m.makeTranslation(x, 0, z));
    const r = 3.4 + tr() * 1.1;
    m.compose(new THREE.Vector3(x, 7.4 + tr(), z), new THREE.Quaternion(), new THREE.Vector3(r, r * 0.9, r));
    leaves.setMatrixAt(i, m);
  });
  trunks.castShadow = leaves.castShadow = true;
  leaves.receiveShadow = true;
  group.add(trunks, leaves);

  // Candélabres.
  for (const x of [-16, 16, -38, 38]) addCandelabra(b, x, 86, true);
  for (const x of [-6, 6]) addCandelabra(b, x, 108);
  for (const z of [-60, -20, 30, 70]) {
    addCandelabra(b, -70, z);
    addCandelabra(b, 61, z);
  }
  for (const x of [-40, 0, 40]) addCandelabra(b, x, -88);

  group.add(b.build(materials, { noCast: ['marking', 'paving', 'pavingDark', 'lamp', 'iron'] }));
  return group;
}
