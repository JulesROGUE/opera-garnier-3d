// Statues stylisées (silhouettes simples) : groupes dorés de la façade, Apollon à la lyre, Pégases, bustes.
// Toutes regardent vers +z local, pied à y = 0.
import * as THREE from 'three';
import { sub } from './builder.js';

const V = (x, y) => new THREE.Vector2(x, y);
const Y = new THREE.Vector3(0, 1, 0);

// Cylindre (membre, barre…) entre deux points du repère local.
export function addSegment(b, key, P, a, c, r0, r1 = r0, seg = 6) {
  const A = new THREE.Vector3(...a);
  const C = new THREE.Vector3(...c);
  const d = C.clone().sub(A);
  const len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(Y, d.normalize());
  const m = new THREE.Matrix4().compose(A.add(C).multiplyScalar(0.5), q, new THREE.Vector3(1, 1, 1));
  b.add(key, new THREE.CylinderGeometry(r1, r0, len, seg), P ? P.clone().multiply(m) : m);
}

function wingGeometry(H, side) {
  const pts = [
    [0, 0], [0.12, 0.16], [0.3, 0.42], [0.42, 0.8], [0.33, 0.66], [0.3, 0.72], [0.22, 0.52], [0.18, 0.58], [0.1, 0.36], [0.02, 0.14],
  ];
  // ExtrudeGeometry remet le contour dans le bon sens : le miroir (side = -1) ne retourne pas les faces.
  const s = new THREE.Shape(pts.map(([x, y]) => V(side * x * H, y * H)));
  return new THREE.ExtrudeGeometry(s, { depth: 0.05 * H, bevelEnabled: false });
}

export function addWings(b, key, P, H, { y = 0.74, spread = 0.55 } = {}) {
  for (const side of [-1, 1]) {
    b.add(key, wingGeometry(H, side), sub(P, side * 0.06 * H, y * H, -0.08 * H, -0.25, side * spread, 0));
  }
}

// Figure debout drapée. arms : 'up' (bras levés), 'raise' (un bras levé), 'down'.
export function addStandingFigure(b, key, P, H, { arms = 'down', wings = false, wingKey = key } = {}) {
  const prof = [
    [0, 0], [0.15, 0], [0.14, 0.08], [0.105, 0.32], [0.08, 0.52], [0.09, 0.66], [0.115, 0.76], [0.07, 0.83], [0.035, 0.86], [0, 0.87],
  ].map(([r, y]) => V(r * H, y * H));
  b.add(key, new THREE.LatheGeometry(prof, 10), sub(P, 0, 0, 0, 0, 0, 0, 1, 1, 0.72));
  b.add(key, new THREE.SphereGeometry(0.068 * H, 8, 6), sub(P, 0, 0.92 * H, 0.01 * H));
  const sh = 0.77 * H;
  const r = 0.03 * H;
  const hand = {
    up: [[-0.16, 1.12, 0.06], [0.16, 1.12, 0.06]],
    raise: [[-0.3, 0.5, 0.12], [0.12, 1.16, 0.04]],
    down: [[-0.17, 0.45, 0.08], [0.17, 0.45, 0.08]],
  }[arms];
  hand.forEach(([x, y, z], i) => {
    const s = i ? 1 : -1;
    addSegment(b, key, P, [s * 0.1 * H, sh, 0], [x * H, y * H, z * H], r, r * 0.8);
  });
  if (wings) addWings(b, wingKey, P, H);
}

// Figure assise (environ 0,6 H de haut).
export function addSeatedFigure(b, key, P, H, { lean = 0 } = {}) {
  b.add(key, new THREE.SphereGeometry(1, 10, 6), sub(P, 0, 0.12 * H, 0.06 * H, 0, 0, 0, 0.2 * H, 0.13 * H, 0.22 * H));
  const prof = [[0, 0], [0.1, 0], [0.085, 0.12], [0.1, 0.22], [0.06, 0.28], [0, 0.3]].map(([r, y]) => V(r * H, y * H));
  const T = sub(P, 0, 0.16 * H, -0.02 * H, 0, 0, lean);
  b.add(key, new THREE.LatheGeometry(prof, 8), T.clone().multiply(new THREE.Matrix4().makeScale(1, 1, 0.75)));
  b.add(key, new THREE.SphereGeometry(0.065 * H, 8, 6), sub(T, 0, 0.36 * H, 0.01 * H));
  addSegment(b, key, T, [0.09 * H, 0.25 * H, 0], [0.16 * H, 0.02 * H, 0.12 * H], 0.028 * H);
}

// L'Harmonie / La Poésie (Gumery) : Renommée ailée dorée entre deux figures, 7,5 m.
export function addGildedGroup(b, P, { mirror = 1 } = {}) {
  const H = 5.6;
  const C = sub(P, 0, 0.9, 0);
  addStandingFigure(b, 'gold', C, H, { arms: 'raise', wings: true });
  b.add('gold', new THREE.TorusGeometry(0.42, 0.09, 5, 12), sub(C, 0.75 * mirror, 6.6, 0.3));
  addSeatedFigure(b, 'gold', sub(P, -1.5, 0, 0.6, 0, 0.5, 0), 4.2, { lean: 0.25 });
  addSeatedFigure(b, 'gold', sub(P, 1.5, 0, 0.6, 0, -0.5, 0), 4.2, { lean: -0.25 });
  b.add('gold', new THREE.CylinderGeometry(1.6, 1.9, 0.9, 10), sub(P, 0, 0.45, 0, 0, 0, 0, 1, 1, 0.65));
}

// Lyre dorée (deux montants courbes + traverse + cordes).
export function addLyre(b, P, h) {
  const curve = (s) =>
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.12 * h, 0, 0),
      new THREE.Vector3(s * 0.42 * h, 0.35 * h, 0),
      new THREE.Vector3(s * 0.3 * h, 0.75 * h, 0),
      new THREE.Vector3(s * 0.42 * h, h, 0),
    ]);
  for (const s of [-1, 1]) b.add('gold', new THREE.TubeGeometry(curve(s), 12, 0.05 * h, 5, false), P);
  addSegment(b, 'gold', P, [-0.36 * h, 0.82 * h, 0], [0.36 * h, 0.82 * h, 0], 0.04 * h);
  addSegment(b, 'gold', P, [-0.14 * h, 0, 0], [0.14 * h, 0, 0], 0.06 * h);
  for (const x of [-0.12, 0, 0.12]) addSegment(b, 'gold', P, [x * h, 0, 0], [x * h, 0.82 * h, 0], 0.01 * h, 0.01 * h, 3);
}

// Apollon, la Poésie et la Musique (Aimé Millet) : bronze, seule la lyre est dorée. 7,5 m.
export function addApolloGroup(b, P) {
  const H = 5.4;
  const C = sub(P, 0, 0.8, 0);
  addStandingFigure(b, 'bronze', C, H, { arms: 'up' });
  addLyre(b, sub(C, 0, 1.12 * H - 0.15, 0.3), 1.6);
  addSeatedFigure(b, 'bronze', sub(P, -1.6, 0, 0.3, 0, 0.6, 0), 4, { lean: 0.2 });
  addSeatedFigure(b, 'bronze', sub(P, 1.6, 0, 0.3, 0, -0.6, 0), 4, { lean: -0.2 });
  b.add('bronze', new THREE.CylinderGeometry(1.8, 2, 0.8, 10), sub(P, 0, 0.4, 0, 0, 0, 0, 1, 1, 0.7));
}

// Renommée retenant Pégase (Lequesne) : cheval ailé cabré + figure.
export function addPegasus(b, P, side = 1) {
  const key = 'bronze';
  // Le cheval se cabre vers l'extérieur ; la Renommée reste côté façade (+z).
  const H = sub(P, 0, 0, 0, 0, side > 0 ? 0 : Math.PI, 0);
  const body = sub(H, 0, 2.3, 0, 0, 0, 0.55);
  b.add(key, new THREE.SphereGeometry(1, 10, 7), body.clone().multiply(new THREE.Matrix4().makeScale(1.25, 0.55, 0.5)));
  addSegment(b, key, body, [0.9, 0.2, 0], [1.5, 1.25, 0], 0.32, 0.22);
  b.add(key, new THREE.BoxGeometry(0.75, 0.34, 0.3), sub(body, 1.78, 1.25, 0, 0, 0, -0.5));
  for (const z of [-0.25, 0.25]) {
    addSegment(b, key, body, [-0.9, -0.2, z], [-1.3, -1.25, z * 1.2], 0.14, 0.1);
    addSegment(b, key, body, [0.8, -0.2, z], [1.35, -0.6, z], 0.12, 0.09);
  }
  addSegment(b, key, body, [-1.15, 0.1, 0], [-1.6, -0.9, 0], 0.08, 0.05);
  for (const s of [-1, 1]) {
    const wing = new THREE.Shape();
    wing.moveTo(0, 0);
    wing.lineTo(0.6, 0.5);
    wing.lineTo(0.5, 2.0);
    wing.lineTo(0.2, 1.4);
    wing.lineTo(-0.1, 1.7);
    wing.lineTo(-0.15, 0.9);
    wing.lineTo(-0.5, 1.0);
    wing.closePath();
    b.add(key, new THREE.ExtrudeGeometry(wing, { depth: 0.08, bevelEnabled: false }), sub(body, 0.1, 0.35, s * 0.3, s * 0.45, 0, 0));
  }
  addStandingFigure(b, key, sub(H, -0.2, 0.6, 0.9 * side, 0, side > 0 ? 0.3 : Math.PI - 0.3, 0), 3.6, { arms: 'raise', wings: false });
  b.add(key, new THREE.BoxGeometry(3.6, 0.6, 2.4), sub(H, 0, 0.3, 0.2));
}

// Buste sur piédouche (oculi de la loggia, buste de Minerve).
export function addBust(b, key, P, h, { helmet = false } = {}) {
  const prof = [[0, 0], [0.22, 0], [0.18, 0.12], [0.12, 0.2], [0.34, 0.36], [0.4, 0.5], [0.3, 0.6], [0.12, 0.66], [0, 0.68]].map(([r, y]) =>
    V(r * h, y * h),
  );
  b.add(key, new THREE.LatheGeometry(prof, 10), sub(P, 0, 0, 0, 0, 0, 0, 1, 1, 0.6));
  b.add(key, new THREE.SphereGeometry(0.17 * h, 8, 6), sub(P, 0, 0.8 * h, 0.02 * h, 0, 0, 0, 1, 1.15, 1));
  if (helmet) {
    b.add(key, new THREE.SphereGeometry(0.19 * h, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), sub(P, 0, 0.84 * h, 0));
    b.add(key, new THREE.BoxGeometry(0.05 * h, 0.22 * h, 0.4 * h), sub(P, 0, 1.06 * h, -0.02 * h));
  }
}

// Groupe sculpté en pierre (pied des avant-corps) : une figure debout et deux figures assises.
export function addStoneGroup(b, P) {
  addStandingFigure(b, 'stoneLight', sub(P, 0, 0, -0.2), 3.1, { arms: 'raise' });
  addSeatedFigure(b, 'stoneLight', sub(P, -0.9, 0, 0.3, 0, 0.5, 0), 2.6, { lean: 0.2 });
  addSeatedFigure(b, 'stoneLight', sub(P, 0.95, 0, 0.35, 0, -0.4, 0), 2.4, { lean: -0.25 });
}

// Relief de tympan : quelques volumes doux.
export function addRelief(b, P, w) {
  addSeatedFigure(b, 'stoneLight', sub(P, -w * 0.22, 0, 0, 0, 0.6, 0, 1, 1, 0.5), 2.6, { lean: 0.3 });
  addSeatedFigure(b, 'stoneLight', sub(P, w * 0.22, 0, 0, 0, -0.6, 0, 1, 1, 0.5), 2.6, { lean: -0.3 });
  addBust(b, 'stoneLight', sub(P, 0, 0.3, 0), 1.6);
}
