// Cage de scène : 54 × 34 m, pignon à 56 m, Apollon à la lyre au faîte sud, Pégases aux angles,
// pinacles et buste de Minerve au nord, oculi et frise de masques sur les flancs.
import * as THREE from 'three';
import { STAGE as S } from './dimensions.js';
import { sub, tf } from './builder.js';
import { oculusOn, windowOn } from './parts.js';
import { addApolloGroup, addBust, addPegasus } from './statues.js';

export function buildFlytower(b) {
  const hw = S.halfW;
  const zs = S.zSouth;
  const zn = S.zNorth;
  const zc = (zs + zn) / 2;
  const depth = zs - zn;
  // Murs et corniche.
  b.span('stone', -hw, hw, 0, S.eaves - 0.8, zn, zs);
  b.span('stone', -hw - 0.8, hw + 0.8, S.eaves - 0.8, S.eaves, zn - 0.8, zs + 0.8);
  b.span('stoneLight', -hw - 0.25, hw + 0.25, S.eaves - 2.6, S.eaves - 1.1, zn - 0.25, zs + 0.25);
  // Frise de masques et oculi dorés sur les flancs.
  for (const s of [-1, 1]) {
    for (let i = 0; i < 8; i++) {
      const z = zs - 2.6 - i * ((depth - 5.2) / 7);
      const P = sub(null, s * hw, 0, z, 0, (s * Math.PI) / 2, 0);
      oculusOn(b, P, { r: 1.05, y: 39.6, gold: true });
      b.add('stoneLight', new THREE.SphereGeometry(0.5, 8, 6), sub(P, 0, S.eaves - 1.85, 0.3, 0, 0, 0, 1, 1.1, 0.6));
      windowOn(b, P, { w: 1.6, h: 5.2, y: 28.5, arch: true, frame: 0.25 });
    }
    for (let i = 0; i <= 8; i++) {
      const z = zs - 0.6 - i * ((depth - 1.2) / 8);
      b.span('stoneShade', s > 0 ? hw : -hw - 0.35, s > 0 ? hw + 0.35 : -hw, 26, S.eaves - 2.6, z - 0.5, z + 0.5);
    }
  }
  // Face sud (visible au-dessus de la salle) : oculi.
  for (const x of [-21, -14, 14, 21]) oculusOn(b, sub(null, x, 0, zs), { r: 1.05, y: 39.6, gold: true });
  // Face nord : grande baie cintrée.
  windowOn(b, sub(null, 0, 0, zn, 0, Math.PI, 0), { w: 9, h: 11.5, y: 30.5, arch: true, frame: 0.7 });
  for (const x of [-15, 15]) windowOn(b, sub(null, x, 0, zn, 0, Math.PI, 0), { w: 3, h: 7, y: 32, arch: true, frame: 0.4 });

  // Toiture à deux pans et pignons.
  const rise = S.apex - S.eaves;
  const run = hw + 0.8;
  const L = Math.hypot(run, rise);
  const ang = Math.atan2(rise, run);
  for (const s of [-1, 1]) {
    b.add('zinc', new THREE.BoxGeometry(L, 0.5, depth + 1.6), tf((s * run) / 2, S.eaves + rise / 2 + 0.25, zc, 0, 0, -s * ang));
  }
  const gable = new THREE.Shape();
  gable.moveTo(-run, 0);
  gable.lineTo(run, 0);
  gable.lineTo(0, rise);
  gable.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gable, { depth: 1.2, bevelEnabled: false });
  b.add('stone', gableGeo, tf(0, S.eaves, zs - 0.4));
  b.add('stone', gableGeo, tf(0, S.eaves, zn - 0.8));
  for (const z of [zs + 0.8, zn - 0.8]) {
    for (const s of [-1, 1]) {
      b.add('stone', new THREE.BoxGeometry(L + 0.6, 0.95, 1.2), tf((s * run) / 2, S.eaves + rise / 2 + 0.3, z, 0, 0, -s * ang));
    }
  }
  // Tympan sud : médaillon et palmes.
  b.add('stoneLight', new THREE.CylinderGeometry(2.2, 2.2, 0.5, 20), tf(0, S.eaves + 4.2, zs + 0.85, Math.PI / 2));
  b.add('gold', new THREE.TorusGeometry(2.25, 0.14, 5, 24), tf(0, S.eaves + 4.2, zs + 1.15));

  // Apollon au faîte du pignon sud.
  b.span('stone', -2.4, 2.4, S.apex - 0.8, S.apex + 1.1, zs - 1.1, zs + 1.3);
  addApolloGroup(b, sub(null, 0, S.apex + 1.1, zs + 0.1));
  // Pégases aux extrémités du pignon sud.
  for (const s of [-1, 1]) {
    b.span('stone', s * (hw - 0.6) - 2.0, s * (hw - 0.6) + 2.0, S.eaves, S.eaves + 1.8, zs - 1.6, zs + 1.6);
    addPegasus(b, sub(null, s * (hw - 0.6), S.eaves + 1.8, zs), s);
  }
  // Nord : pinacles d'angle et buste de Minerve.
  for (const s of [-1, 1]) {
    const x = s * (hw - 0.4);
    b.span('stone', x - 1.4, x + 1.4, S.eaves, S.eaves + 3.2, zn - 1.0, zn + 1.8);
    b.add('stone', new THREE.CylinderGeometry(0.35, 1.05, 9, 4), tf(x, S.eaves + 7.7, zn + 0.4, 0, Math.PI / 4, 0));
    b.add('gold', new THREE.SphereGeometry(0.45, 8, 6), tf(x, S.eaves + 12.5, zn + 0.4));
  }
  b.span('stone', -1.6, 1.6, S.apex - 0.6, S.apex + 1.0, zn - 1.2, zn + 0.6);
  addBust(b, 'bronze', sub(null, 0, S.apex + 1.0, zn - 0.3, 0, Math.PI, 0), 4.2, { helmet: true });
}
