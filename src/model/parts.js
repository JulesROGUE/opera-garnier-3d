// Pièces réutilisables : colonnes, balustres, fenêtres, oculi, crête dorée.
import * as THREE from 'three';
import { mergeParts, sub, tf } from './builder.js';

const V = (x, y) => new THREE.Vector2(x, y);
const cache = new Map();
const memo = (key, fn) => {
  if (!cache.has(key)) cache.set(key, fn());
  return cache.get(key);
};

// Colonne corinthienne (base, fût galbé, chapiteau en corbeille + abaque). Pied à y = 0.
export function columnGeometry(height, diameter, order = 'corinthian') {
  return memo(`col-${height}-${diameter}-${order}`, () => {
    const r = diameter / 2;
    const seg = 14;
    const baseH = diameter * 0.5;
    const capH = order === 'corinthian' ? diameter * 1.15 : diameter * 0.45;
    const shaftH = height - baseH - capH;
    const parts = [];
    parts.push([new THREE.BoxGeometry(r * 2.8, baseH * 0.35, r * 2.8), tf(0, baseH * 0.175, 0)]);
    const b = baseH * 0.65;
    parts.push([
      new THREE.LatheGeometry(
        [V(0, 0), V(r * 1.3, 0), V(r * 1.32, b * 0.25), V(r * 1.12, b * 0.5), V(r * 1.18, b * 0.72), V(r * 1.02, b), V(0, b)],
        seg,
      ),
      tf(0, baseH * 0.35, 0),
    ]);
    parts.push([
      new THREE.LatheGeometry([V(r, 0), V(r * 1.01, shaftH * 0.33), V(r * 0.95, shaftH * 0.7), V(r * 0.86, shaftH)], seg),
      tf(0, baseH, 0),
    ]);
    const y0 = baseH + shaftH;
    if (order === 'corinthian') {
      const c = capH;
      parts.push([
        new THREE.LatheGeometry(
          [V(0, 0), V(r * 0.9, 0), V(r * 0.98, c * 0.25), V(r * 1.12, c * 0.55), V(r * 1.34, c * 0.82), V(r * 1.36, c * 0.85), V(0, c * 0.85)],
          seg,
        ),
        tf(0, y0, 0),
      ]);
      parts.push([new THREE.TorusGeometry(r * 0.98, r * 0.16, 5, seg), tf(0, y0 + c * 0.24, 0, Math.PI / 2)]);
      parts.push([new THREE.TorusGeometry(r * 1.12, r * 0.18, 5, seg), tf(0, y0 + c * 0.52, 0, Math.PI / 2)]);
      for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        parts.push([new THREE.SphereGeometry(r * 0.24, 6, 5), tf(sx * r * 1.15, y0 + c * 0.76, sz * r * 1.15)]);
      }
      parts.push([new THREE.BoxGeometry(r * 3.0, c * 0.15, r * 3.0), tf(0, y0 + c * 0.925, 0)]);
    } else {
      parts.push([new THREE.TorusGeometry(r * 0.95, r * 0.14, 5, seg), tf(0, y0 + capH * 0.2, 0, Math.PI / 2)]);
      parts.push([new THREE.BoxGeometry(r * 2.6, capH * 0.6, r * 2.6), tf(0, y0 + capH * 0.7, 0)]);
    }
    return mergeParts(parts);
  });
}

export function addColumn(b, key, x, y, z, height, diameter, order, parent) {
  b.add(key, columnGeometry(height, diameter, order), sub(parent, x, y, z));
}

export function balusterGeometry(h) {
  return memo(`bal-${h}`, () =>
    new THREE.LatheGeometry(
      [V(0, 0), V(0.1, 0), V(0.1, h * 0.1), V(0.055, h * 0.2), V(0.12, h * 0.5), V(0.05, h * 0.82), V(0.09, h * 0.9), V(0.09, h), V(0, h)],
      6,
    ),
  );
}

// Balustrade le long de l'axe x local (de -len/2 à len/2), pied à y = 0.
export function balustrade(b, key, len, h, parent, { spacing = 0.36, depth = 0.5 } = {}) {
  b.add(key, new THREE.BoxGeometry(len, 0.2, depth), sub(parent, 0, 0.1, 0));
  b.add(key, new THREE.BoxGeometry(len, 0.18, depth + 0.12), sub(parent, 0, h - 0.09, 0));
  const n = Math.max(1, Math.floor(len / spacing));
  const geo = balusterGeometry(+(h - 0.38).toFixed(2));
  for (let i = 0; i < n; i++) {
    const x = -len / 2 + ((i + 0.5) * len) / n;
    b.add(key, geo, sub(parent, x, 0.2, 0));
  }
}

// Fenêtre plaquée sur un mur dont la normale est +z local : vitrage + chambranle (+ fronton ou cintre).
export function windowOn(b, parent, { w, h, y, arch = false, pediment = false, frame = 0.3, frameKey = 'stoneLight' }) {
  const glassH = arch ? h - w / 2 : h;
  b.add('glass', new THREE.BoxGeometry(w, glassH, 0.12), sub(parent, 0, y + glassH / 2, 0.06));
  if (arch) {
    b.add('glass', new THREE.CylinderGeometry(w / 2, w / 2, 0.12, 12, 1, false, -Math.PI / 2, Math.PI), sub(parent, 0, y + glassH, 0.06, -Math.PI / 2, 0, 0));
    b.add(frameKey, new THREE.TorusGeometry(w / 2 + frame / 2, frame / 2, 4, 12, Math.PI), sub(parent, 0, y + glassH, 0.12));
  } else {
    b.add(frameKey, new THREE.BoxGeometry(w + frame * 2, frame, 0.3), sub(parent, 0, y + h + frame / 2, 0.12));
  }
  b.add(frameKey, new THREE.BoxGeometry(frame, glassH, 0.3), sub(parent, -w / 2 - frame / 2, y + glassH / 2, 0.12));
  b.add(frameKey, new THREE.BoxGeometry(frame, glassH, 0.3), sub(parent, w / 2 + frame / 2, y + glassH / 2, 0.12));
  b.add(frameKey, new THREE.BoxGeometry(w + frame * 3, frame * 0.8, 0.45), sub(parent, 0, y - frame * 0.4, 0.18));
  if (pediment) {
    const s = new THREE.Shape();
    const pw = w / 2 + frame * 1.8;
    s.moveTo(-pw, 0);
    s.lineTo(pw, 0);
    s.lineTo(0, w * 0.32);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.45, bevelEnabled: false });
    b.add(frameKey, g, sub(parent, 0, y + h + frame, 0));
  }
}

// Oculus : anneau de pierre, fond sombre, guirlande dorée optionnelle. Normale +z local.
export function oculusOn(b, parent, { r, y, gold = true, glass = false }) {
  b.add('stoneLight', new THREE.TorusGeometry(r, r * 0.22, 6, 18), sub(parent, 0, y, 0.15));
  b.add(glass ? 'glass' : 'stoneDark', new THREE.CircleGeometry(r * 0.95, 18), sub(parent, 0, y, 0.05));
  if (gold) b.add('gold', new THREE.TorusGeometry(r * 1.25, r * 0.09, 4, 18, Math.PI), sub(parent, 0, y, 0.25, 0, 0, Math.PI));
}

// Ornement doré de la crête (palmette), pied à y = 0.
export function palmetteGeometry(h) {
  return memo(`pal-${h}`, () => {
    const s = new THREE.Shape();
    const w = h * 0.42;
    s.moveTo(-w * 0.3, 0);
    s.quadraticCurveTo(-w, h * 0.45, -w * 0.35, h * 0.8);
    s.quadraticCurveTo(-w * 0.15, h * 0.6, 0, h);
    s.quadraticCurveTo(w * 0.15, h * 0.6, w * 0.35, h * 0.8);
    s.quadraticCurveTo(w, h * 0.45, w * 0.3, 0);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: false, curveSegments: 3 });
  });
}

// Rangée d'éléments le long de l'axe x local.
export function rowAlong(b, key, geo, len, step, parent, y = 0, z = 0) {
  const n = Math.max(1, Math.round(len / step));
  for (let i = 0; i < n; i++) b.add(key, geo, sub(parent, -len / 2 + ((i + 0.5) * len) / n, y, z));
}

// Toit à quatre pans (tronc de pyramide rectangulaire), base centrée en (0, 0, 0).
export function hipRoofGeometry(w, d, h, inset) {
  const hw = w / 2;
  const hd = d / 2;
  const tw = Math.max(0.05, hw - inset);
  const td = Math.max(0.05, hd - inset);
  const p = [
    [-hw, 0, -hd], [hw, 0, -hd], [hw, 0, hd], [-hw, 0, hd],
    [-tw, h, -td], [tw, h, -td], [tw, h, td], [-tw, h, td],
  ];
  const quads = [[3, 2, 6, 7], [2, 1, 5, 6], [1, 0, 4, 5], [0, 3, 7, 4], [7, 6, 5, 4]];
  const pos = [];
  const uv = [];
  for (const [a, bb, c, d2] of quads) {
    for (const i of [a, bb, c, a, c, d2]) pos.push(...p[i]);
    uv.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}

// Mur percé d'arcades en plein cintre. Construit en deux temps (piédroits + bandeau découpé)
// pour éviter les trous qui touchent le bord. Face avant à z = depth.
export function arcadeWallGeometry(x0, x1, y0, y1, arches, { half, spring, depth = 1.2 }) {
  const sorted = [...arches].sort((a, c) => a - c);
  const s = new THREE.Shape();
  s.moveTo(x0, spring);
  for (const cx of sorted) {
    s.lineTo(cx - half, spring);
    s.absarc(cx, spring, half, Math.PI, 0, true);
  }
  s.lineTo(x1, spring);
  s.lineTo(x1, y1);
  s.lineTo(x0, y1);
  s.closePath();
  const parts = [[new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 10 }), null]];
  let left = x0;
  for (const cx of [...sorted, x1 + half]) {
    const right = cx - half;
    if (right - left > 0.01) {
      parts.push([new THREE.BoxGeometry(right - left, spring - y0, depth), tf((left + right) / 2, (y0 + spring) / 2, depth / 2)]);
    }
    left = cx + half;
  }
  return mergeParts(parts);
}

// Panneau percé d'un trou rond (oculus), centré en x = 0.
export function oculusPanelGeometry(w, h, r, cy, depth) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0);
  s.lineTo(w / 2, 0);
  s.lineTo(w / 2, h);
  s.lineTo(-w / 2, h);
  s.closePath();
  const hole = new THREE.Path();
  hole.absarc(0, cy, r, 0, Math.PI * 2, true);
  s.holes.push(hole);
  return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 14 });
}

// Arc segmentaire (fronton cintré des avant-corps), centré en (0, 0).
export function arcRingGeometry(rOut, rIn, a0, a1, depth) {
  const s = new THREE.Shape();
  s.absarc(0, 0, rOut, a0, a1, false);
  s.absarc(0, 0, rIn, a1, a0, true);
  s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 16 });
}
