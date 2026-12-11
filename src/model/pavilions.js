// Pavillons latéraux : rotonde, coupole côtelée à lucarnes, lanterne.
// Ouest : pavillon de l'Empereur avec sa double rampe et ses colonnes rostrales. Est : pavillon des Abonnés et ses obélisques.
import * as THREE from 'three';
import { PAVILION as P } from './dimensions.js';
import { sub, tf } from './builder.js';
import { addColumn, balustrade, windowOn } from './parts.js';
import { domeProfile, dressDome } from './dome.js';

function rotunda(b, s) {
  const cx = s * P.x1;
  const cz = P.zc;
  const t0 = s > 0 ? 0 : Math.PI;
  // Corps rectangulaire.
  b.span('stone', s > 0 ? P.x0 : -P.x1, s > 0 ? P.x1 : -P.x0, 0, P.cornice, P.zMin, P.zMax);
  b.span('stone', s > 0 ? P.x0 : -P.x1 - 0.8, s > 0 ? P.x1 + 0.8 : -P.x0, P.cornice - 0.9, P.cornice, P.zMin - 0.8, P.zMax + 0.8);
  b.span('terrace', s > 0 ? P.x0 : -P.x1, s > 0 ? P.x1 : -P.x0, P.cornice, P.cornice + 0.12, P.zMin, P.zMax);
  for (const z of [P.zMin - 0.3, P.zMax + 0.3]) {
    balustrade(b, 'stone', P.x1 - P.x0, 1.1, sub(null, (s * (P.x0 + P.x1)) / 2, P.cornice, z));
  }
  // Rotonde en demi-cercle.
  b.add('stone', new THREE.CylinderGeometry(P.rotundaR, P.rotundaR, P.cornice, 32, 1, false, t0, Math.PI), tf(cx, P.cornice / 2, cz));
  b.add('stone', new THREE.CylinderGeometry(P.rotundaR + 0.8, P.rotundaR + 0.8, 0.9, 32, 1, false, t0, Math.PI), tf(cx, P.cornice - 0.45, cz));
  b.add('stone', new THREE.CylinderGeometry(P.rotundaR + 0.35, P.rotundaR + 0.35, 0.6, 32, 1, false, t0, Math.PI), tf(cx, 9.4, cz));
  // Fenêtres et colonnes de la rotonde.
  for (const a of [-0.62, 0, 0.62]) {
    const phi = (s * Math.PI) / 2 + a;
    const W = sub(null, cx + Math.sin(phi) * P.rotundaR, 0, cz + Math.cos(phi) * P.rotundaR, 0, phi, 0);
    windowOn(b, W, { w: 2.4, h: 6.2, y: 11.2, arch: true });
    windowOn(b, W, { w: 2.6, h: 5.6, y: 1.2, arch: true });
  }
  for (const a of [-0.95, -0.33, 0.33, 0.95]) {
    for (const d of [-0.07, 0.07]) {
      const phi = (s * Math.PI) / 2 + a + d;
      const r = P.rotundaR + 0.75;
      addColumn(b, 'stoneLight', cx + Math.sin(phi) * r, 9.7, cz + Math.cos(phi) * r, 10.4, 0.75, 'corinthian');
    }
  }
  // Fenêtres du corps rectangulaire.
  for (const z of [P.zMin + 3.5, P.zMax - 3.5]) {
    const W = sub(null, s * P.x1, 0, z, 0, (s * Math.PI) / 2, 0);
    windowOn(b, W, { w: 2.2, h: 5.0, y: 11.5, pediment: true });
    windowOn(b, W, { w: 2.4, h: 5.4, y: 1.4, arch: true });
  }
  for (const z of [P.zMin, P.zMax]) {
    const face = z > 0 ? 0 : Math.PI;
    for (const dx of [2.2, 5.8]) {
      const W = sub(null, s * (P.x0 + dx), 0, z, 0, face, 0);
      windowOn(b, W, { w: 2.0, h: 4.6, y: 11.5, pediment: true });
    }
  }
  // Tambour, coupole, lanterne.
  const dx = s * (P.x1 - 0.3);
  b.add('stone', new THREE.CylinderGeometry(P.domeR + 0.5, P.domeR + 0.7, P.domeBase - P.cornice, 32), tf(dx, (P.domeBase + P.cornice) / 2, cz));
  b.add('stone', new THREE.CylinderGeometry(P.domeR + 0.9, P.domeR + 0.9, 0.45, 32), tf(dx, P.domeBase - 0.2, cz));
  for (let i = 0; i < 8; i++) {
    const phi = ((i + 0.5) / 8) * Math.PI * 2;
    const W = sub(null, dx + Math.sin(phi) * (P.domeR + 0.65), 0, cz + Math.cos(phi) * (P.domeR + 0.65), 0, phi, 0);
    windowOn(b, W, { w: 1.1, h: 1.1, y: P.cornice + 1.6, frame: 0.2 });
  }
  b.add('copper', new THREE.LatheGeometry(domeProfile(P.domeR, P.domeRise, 16, 1.1), 32), tf(dx, P.domeBase, cz));
  dressDome(b, { cx: dx, y0: P.domeBase, cz, R: P.domeR, rise: P.domeRise, ribs: 12, dormers: 4, dormerSize: 0.85, ribR: 0.2, topR: 1.3 });
  const yt = P.domeBase + P.domeRise;
  b.add('copper', new THREE.CylinderGeometry(1.1, 1.3, 1.8, 12), tf(dx, yt + 0.5, cz));
  b.add('copper', new THREE.ConeGeometry(1.3, 1.2, 12), tf(dx, yt + 2.0, cz));
  b.add('gold', new THREE.SphereGeometry(0.35, 8, 6), tf(dx, yt + 2.8, cz));
  b.add('gold', new THREE.CylinderGeometry(0.06, 0.12, 1.2, 5), tf(dx, yt + 3.5, cz));
}

// Double rampe du pavillon de l'Empereur (ouest) : plate-forme et deux rampes à balustres.
function emperorRamps(b) {
  const top = 4.6;
  const L = 30;
  const x0 = -59;
  const x1 = -50.2;
  b.span('stone', x0, x1, 0, top, P.zc - 12, P.zc + 12);
  b.span('paving', x0, x1, top, top + 0.1, P.zc - 12, P.zc + 12);
  balustrade(b, 'stone', 24, 1.1, sub(null, x0 + 0.25, top, P.zc, 0, Math.PI / 2, 0));
  const wedge = new THREE.Shape();
  wedge.moveTo(0, 0);
  wedge.lineTo(L, 0);
  wedge.lineTo(0, top);
  wedge.closePath();
  const geo = new THREE.ExtrudeGeometry(wedge, { depth: x1 - x0, bevelEnabled: false });
  const slope = -Math.atan2(top, L);
  const len = Math.hypot(L, top);
  const ramps = [
    sub(null, x0, 0, P.zc - 12, 0, Math.PI / 2, 0), // vers le nord
    sub(null, x1, 0, P.zc + 12, 0, -Math.PI / 2, 0), // vers le sud
  ];
  for (const R of ramps) {
    b.add('stone', geo, R);
    for (const z of [0.25, x1 - x0 - 0.25]) {
      balustrade(b, 'stone', len, 1.05, sub(R, L / 2, top / 2, z, 0, 0, slope), { spacing: 0.45 });
    }
  }
  // Colonnes rostrales.
  for (const z of [P.zc - 14.5, P.zc + 14.5]) {
    const x = -62.5;
    b.span('stone', x - 1.2, x + 1.2, 0, 2.6, z - 1.2, z + 1.2);
    addColumn(b, 'marbleGreen', x, 2.6, z, 9.5, 0.9, 'plain');
    for (let k = 0; k < 3; k++) {
      for (const a of [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2]) {
        b.add('bronze', new THREE.ConeGeometry(0.22, 0.9, 5), tf(x + Math.sin(a) * 0.6, 4.6 + k * 2.4, z + Math.cos(a) * 0.6, Math.PI / 2, a, 0));
      }
    }
    b.add('iron', new THREE.CylinderGeometry(0.1, 0.12, 1.4, 6), tf(x, 12.8, z));
    b.add('lamp', new THREE.SphereGeometry(0.55, 10, 8), tf(x, 13.9, z));
    b.add('bronze', new THREE.ConeGeometry(0.6, 0.6, 8), tf(x, 14.55, z));
  }
}

// Obélisques des entrées nord et sud du pavillon des Abonnés (est).
function subscriberObelisks(b) {
  for (const z of [P.zMin - 4.5, P.zMax + 4.5]) {
    for (const x of [P.x0 + 6.5, P.x1 + 5.5]) {
      b.span('stone', x - 0.9, x + 0.9, 0, 2.0, z - 0.9, z + 0.9);
      b.add('stoneShade', new THREE.CylinderGeometry(0.3, 0.62, 6.5, 4), tf(x, 5.25, z, 0, Math.PI / 4, 0));
      b.add('gold', new THREE.ConeGeometry(0.32, 0.6, 4), tf(x, 8.8, z, 0, Math.PI / 4, 0));
      b.add('lamp', new THREE.SphereGeometry(0.34, 8, 6), tf(x, 9.4, z));
    }
  }
}

export function buildPavilions(b) {
  rotunda(b, -1);
  rotunda(b, 1);
  emperorRamps(b);
  subscriberObelisks(b);
}
