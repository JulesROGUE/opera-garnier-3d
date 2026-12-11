// Coupole de la salle : tambour, calotte de cuivre vert-de-gris à 16 côtes, 8 lucarnes ovales à cadres sculptés,
// pots à feu dorés à la base et couronne dorée au sommet (photos « roof » et façade).
import * as THREE from 'three';
import { AUDITORIUM as A } from './dimensions.js';
import { sub, tf } from './builder.js';

const V = (x, y) => new THREE.Vector2(x, y);

// Profil de la calotte : ellipse légèrement surbaissée.
export function domeProfile(R, rise, n = 18, top = 0) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * (Math.PI / 2);
    pts.push(V(Math.max(top, R * Math.cos(t)), rise * Math.sin(t)));
  }
  pts.push(V(0, rise));
  return pts;
}

// Ajoute côtes et lucarnes sur une calotte (centre cx, y0, cz).
export function dressDome(b, { cx, y0, cz, R, rise, ribs, dormers, dormerSize, ribKey = 'copperRib', ribR = 0.3, topR = 0 }) {
  for (let i = 0; i < ribs; i++) {
    const phi = (i / ribs) * Math.PI * 2;
    const pts = [];
    for (let k = 0; k <= 12; k++) {
      const t = (k / 12) * (Math.PI / 2) * 0.96;
      const r = R * Math.cos(t) + ribR * 0.6;
      if (r < topR) break;
      pts.push(new THREE.Vector3(cx + Math.sin(phi) * r, y0 + rise * Math.sin(t) + ribR * 0.3, cz + Math.cos(phi) * r));
    }
    if (pts.length > 2) b.add(ribKey, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, ribR, 5, false));
  }
  for (let i = 0; i < dormers; i++) {
    const phi = ((i + 0.5) / dormers) * Math.PI * 2;
    const t = 0.22;
    const r = R * Math.cos(t) + 0.1;
    const y = y0 + rise * Math.sin(t);
    const slope = Math.atan2(R * Math.sin(t), rise * Math.cos(t)) * 0.5;
    const P = sub(null, cx + Math.sin(phi) * r, y, cz + Math.cos(phi) * r, 0, phi, 0).multiply(tf(0, 0, 0, -slope));
    const s = dormerSize;
    b.add('stoneLight', new THREE.TorusGeometry(s, s * 0.2, 6, 18), sub(P, 0, s * 0.9, 0.2, 0, 0, 0, 1, 1.25, 1));
    b.add('glass', new THREE.CircleGeometry(s * 0.92, 14), sub(P, 0, s * 0.9, 0.15, 0, 0, 0, 1, 1.25, 1));
    b.add('stoneLight', new THREE.BoxGeometry(s * 2.8, s * 0.5, s * 1.2), sub(P, 0, -s * 0.45, 0));
    b.add('stoneLight', new THREE.SphereGeometry(s * 0.42, 8, 6), sub(P, 0, s * 2.3, 0.1, 0, 0, 0, 1.2, 0.7, 0.6));
    for (const sx of [-1, 1]) {
      b.add('stoneLight', new THREE.SphereGeometry(s * 0.3, 6, 5), sub(P, sx * s * 1.25, s * 0.3, 0.2, 0, 0, 0, 0.8, 1.6, 0.8));
    }
    b.add('gold', new THREE.TorusGeometry(s * 1.05, s * 0.08, 4, 12, Math.PI), sub(P, 0, s * 0.3, 0.45, 0, 0, Math.PI));
  }
}

export function buildDome(b) {
  const cx = 0;
  const cz = A.z;
  const R = A.domeRadius;
  // Tambour.
  b.add('stone', new THREE.CylinderGeometry(R + 1.0, R + 1.2, A.domeBase - A.drumBase, 48), tf(cx, (A.drumBase + A.domeBase) / 2, cz));
  b.add('stone', new THREE.CylinderGeometry(R + 1.5, R + 1.5, 0.55, 48), tf(cx, A.domeBase - 0.2, cz));
  b.add('gold', new THREE.TorusGeometry(R + 0.35, 0.22, 5, 64), tf(cx, A.domeBase + 0.1, cz, Math.PI / 2));
  // Calotte.
  const top = 4.4;
  b.add('copper', new THREE.LatheGeometry(domeProfile(R, A.domeRise, 20, top), 48), tf(cx, A.domeBase, cz));
  dressDome(b, { cx, y0: A.domeBase, cz, R, rise: A.domeRise, ribs: 16, dormers: 8, dormerSize: 1.15, topR: top + 0.2 });
  // Pots à feu dorés à la base, entre les lucarnes.
  for (let i = 0; i < 8; i++) {
    const phi = (i / 8) * Math.PI * 2;
    const x = cx + Math.sin(phi) * (R + 0.9);
    const z = cz + Math.cos(phi) * (R + 0.9);
    b.add('gold', new THREE.CylinderGeometry(0.45, 0.3, 0.9, 8), tf(x, A.domeBase + 0.55, z));
    b.add('gold', new THREE.SphereGeometry(0.4, 8, 6), tf(x, A.domeBase + 1.25, z));
    b.add('gold', new THREE.ConeGeometry(0.22, 0.9, 6), tf(x, A.domeBase + 1.95, z));
  }
  // Couronne sommitale.
  const yTop = A.domeBase + A.domeRise;
  b.add('copper', new THREE.CylinderGeometry(4.7, 5.0, 1.2, 32), tf(cx, yTop - 0.2, cz));
  b.add('gold', new THREE.TorusGeometry(4.75, 0.2, 5, 40), tf(cx, yTop + 0.35, cz, Math.PI / 2));
  for (let i = 0; i < 24; i++) {
    const phi = (i / 24) * Math.PI * 2;
    const tall = i % 2 === 0;
    const h = tall ? 2.6 : 1.7;
    b.add(tall ? 'gold' : 'copperRib', new THREE.ConeGeometry(tall ? 0.36 : 0.3, h, 5), tf(cx + Math.sin(phi) * 4.25, yTop + 0.4 + h / 2, cz + Math.cos(phi) * 4.25));
  }
  b.add('copper', new THREE.CylinderGeometry(2.6, 3.0, 2.4, 24), tf(cx, yTop + 1.4, cz));
  b.add('copper', new THREE.SphereGeometry(2.6, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2), tf(cx, yTop + 2.6, cz));
  b.add('gold', new THREE.SphereGeometry(0.55, 10, 8), tf(cx, yTop + 5.4, cz));
  b.add('gold', new THREE.CylinderGeometry(0.12, 0.2, 1.2, 6), tf(cx, yTop + 6.2, cz));
}
