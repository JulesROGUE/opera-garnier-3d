// Façade principale (place de l'Opéra) : perron, 7 arcades, loggia à 16 grandes colonnes couplées,
// 14 colonnettes et 7 oculi à bustes, attique à masques dorés, avant-corps à fronton cintré et groupes dorés.
import * as THREE from 'three';
import { FACADE as F, OPERA } from './dimensions.js';
import { sub, tf } from './builder.js';
import {
  addColumn, arcRingGeometry, arcadeWallGeometry, balustrade, hipRoofGeometry, oculusPanelGeometry, palmetteGeometry, rowAlong, windowOn,
} from './parts.js';
import { addBust, addGildedGroup, addRelief, addStoneGroup } from './statues.js';

const half = OPERA.bodyHalf;

function pierRanges(x0, x1, arches, h) {
  const out = [];
  let left = x0;
  for (const cx of [...arches].sort((a, b) => a - b)) {
    if (cx - h - left > 0.3) out.push([left, cx - h]);
    left = cx + h;
  }
  if (x1 - left > 0.3) out.push([left, x1]);
  return out;
}

export function buildFacade(b) {
  const zF = F.zFront;
  const zA = F.zAvant;
  const ai = F.avantInner;
  const bays = [-F.bays[3], -F.bays[2], -F.bays[1], 0, F.bays[1], F.bays[2], F.bays[3]];
  const centerBays = bays.slice(1, 6);
  const pairs = F.pairs.flatMap((p) => [-p, p]);
  const isAvant = (x) => Math.abs(x) > ai;
  const colZ = (x) => (isAvant(x) ? zA + 0.35 : zF + 0.15);

  // --- Perron : 8 marches sur toute la largeur.
  for (let i = 0; i < 8; i++) {
    b.span('paving', -half - 1.5, half + 1.5, 0, ((i + 1) * F.podium) / 8, zF - 3.4, zA + 4.6 - i * 0.56);
  }

  // --- Rez-de-chaussée à arcades.
  const gTop = F.groundTop - 1.2;
  b.add('stone', arcadeWallGeometry(-ai, ai, 0, gTop, centerBays, { half: F.archHalf, spring: F.archSpring, depth: 1.2 }), tf(0, 0, zF - 1.2));
  for (const s of [-1, 1]) {
    const x0 = s > 0 ? ai : -half;
    const x1 = s > 0 ? half : -ai;
    b.add('stone', arcadeWallGeometry(x0, x1, 0, gTop, [s * F.bays[3]], { half: F.archHalf, spring: F.archSpring, depth: zA - zF + 1.2 }), tf(0, 0, zF - 1.2));
  }
  // Refends (bossages) sur les piédroits.
  const piers = [
    ...pierRanges(-ai, ai, centerBays, F.archHalf).map((r) => [...r, zF]),
    ...pierRanges(ai, half, [F.bays[3]], F.archHalf).map((r) => [...r, zA]),
    ...pierRanges(-half, -ai, [-F.bays[3]], F.archHalf).map((r) => [...r, zA]),
  ];
  for (const [x0, x1, z] of piers) {
    for (let y = 2.6; y < gTop - 0.5; y += 1.25) b.span('stoneShade', x0 + 0.05, x1 - 0.05, y, y + 0.12, z, z + 0.06);
  }
  // Vestibule : fond sombre et portes vitrées.
  b.span('stoneDark', -half, half, 0, gTop, zF - 3.9, zF - 3.4);
  b.span('stoneDark', -half, half, gTop - 0.3, gTop, zF - 3.4, zF - 1.2);
  for (const cx of bays) b.span('glass', cx - 1.7, cx + 1.7, F.podium, F.podium + 5.4, zF - 3.4, zF - 3.3);
  // Bandeau / sol de la loggia.
  b.span('stone', -ai, ai, gTop, F.groundTop, zF - 3.6, zF + 0.45);
  for (const s of [-1, 1]) b.span('stone', s > 0 ? ai : -half, s > 0 ? half : -ai, gTop, F.groundTop, zF - 3.6, zA + 0.45);

  // Groupes sculptés au pied des avant-corps (La Poésie, La Musique instrumentale, La Danse, Le Drame lyrique).
  for (const s of [-1, 1]) {
    for (const cx of [s * 23.05, s * 32.6]) {
      b.span('stone', cx - 1.6, cx + 1.6, 0, F.podium + 1.7, zA, zA + 1.9);
      addStoneGroup(b, sub(null, cx, F.podium + 1.7, zA + 1.0));
    }
  }

  // --- Loggia.
  b.span('stone', -ai, ai, F.groundTop, F.colTop, zF - 3.6, zF - 3.0); // mur du fond
  for (const s of [-1, 1]) b.span('stone', s > 0 ? ai : -half, s > 0 ? half : -ai, F.groundTop, F.colTop, zF - 3.6, zA - 0.4);
  for (const p of pairs) {
    const z = colZ(p);
    if (!isAvant(p)) b.span('stone', p - 1.5, p + 1.5, F.groundTop, F.colTop, zF - 3.0, zF - 0.4);
    b.span('stone', p - 1.55, p + 1.55, F.groundTop, F.colBase, z - 0.85, z + 0.85);
    for (const dx of [-0.8, 0.8]) addColumn(b, 'stoneLight', p + dx, F.colBase, z, F.colTop - F.colBase, 1.05, 'corinthian');
  }
  for (const bx of bays) {
    const av = isAvant(bx);
    const z = colZ(bx);
    const bayW = av ? 11.2 : 8.88;
    const L = bayW - 3.1;
    // Fenêtre (au fond de la loggia au centre, en façade sur les avant-corps).
    windowOn(b, sub(null, bx, 0, av ? zA - 0.4 : zF - 3.0), { w: 2.5, h: 5.2, y: F.colBase + 0.2, frame: 0.3 });
    balustrade(b, 'stoneLight', L, 1.1, sub(null, bx, F.groundTop, z));
    for (const dx of [-1.75, 1.75]) addColumn(b, 'marble', bx + dx, F.colBase, z, 5.8, 0.5, 'corinthian');
    b.span('stone', bx - L / 2, bx + L / 2, 16.4, 17.2, z - 0.7, z + 0.45);
    // Oculus et buste de bronze.
    b.add('stone', oculusPanelGeometry(L, F.colTop - 17.2, 1.05, 1.6, 0.9), tf(bx, 17.2, z - 0.55));
    b.add('stoneDark', new THREE.CircleGeometry(1.1, 16), tf(bx, 18.8, z - 0.5));
    addBust(b, 'bronze', sub(null, bx, 17.75, z - 0.25), 1.3);
    b.add('gold', new THREE.TorusGeometry(1.2, 0.11, 5, 20), tf(bx, 18.8, z + 0.38));
    b.add('gold', new THREE.TorusGeometry(1.55, 0.1, 4, 14, Math.PI), tf(bx, 18.6, z + 0.42, 0, 0, Math.PI));
  }

  // Entablement de la loggia.
  const ent = (x0, x1, zf) => {
    b.span('stone', x0, x1, F.colTop, 21.0, zF - 3.6, zf + 0.7);
    b.span('stone', x0, x1, 21.0, 21.9, zF - 3.6, zf + 0.55);
    b.span('stone', x0, x1, 21.9, F.entTop, zF - 3.6, zf + 1.2);
  };
  ent(-ai, ai, zF);
  ent(ai, half, zA);
  ent(-half, -ai, zA);

  // --- Attique.
  b.span('stone', -ai, ai, F.entTop, 30.2, zF - 3.6, zF + 0.2);
  for (const s of [-1, 1]) b.span('stone', s > 0 ? ai : -half, s > 0 ? half : -ai, F.entTop, 30.2, zF - 3.6, zA + 0.2);
  b.span('stone', -half, half, 0, 30.2, F.zBack, zF - 3.6); // masse du corps de façade
  b.span('stone', -half - 0.7, half + 0.7, 30.2, F.atticTop, F.zBack - 0.7, zF - 3.6);
  b.span('stone', -ai, ai, 30.2, F.atticTop, zF - 3.6, zF + 1.0);
  for (const s of [-1, 1]) b.span('stone', s > 0 ? ai : -half - 0.7, s > 0 ? half + 0.7 : -ai, 30.2, F.atticTop, zF - 3.6, zA + 1.0);
  // Masques dorés au-dessus des travées centrales, reliefs au droit des paires de colonnes.
  for (const bx of centerBays) {
    b.span('stoneShade', bx - 2.2, bx + 2.2, 24.0, 28.8, zF + 0.15, zF + 0.32);
    b.add('gold', new THREE.SphereGeometry(1, 10, 8), tf(bx, 26.9, zF + 0.4, 0, 0, 0, 0.42, 0.55, 0.26));
    b.add('gold', new THREE.TorusGeometry(1.75, 0.1, 5, 16, Math.PI), tf(bx, 26.9, zF + 0.42, 0, 0, Math.PI, 1, 0.55, 1));
    for (const dx of [-1.75, 1.75]) b.add('gold', new THREE.ConeGeometry(0.14, 1.2, 5), tf(bx + dx, 26.3, zF + 0.45, 0, 0, Math.PI));
  }
  for (const p of [-13.32, -4.44, 4.44, 13.32]) addRelief(b, sub(null, p, 23.4, zF + 0.25, 0, 0, 0, 0.75, 0.75, 0.6), 3.2);
  // Avant-corps : fronton cintré sculpté et groupe doré.
  for (const s of [-1, 1]) {
    const bx = s * F.bays[3];
    b.span('stone', bx - 6.2, bx + 6.2, 23.4, 23.9, zA, zA + 0.7);
    b.add('stone', arcRingGeometry(5.7, 4.8, 0, Math.PI, 0.9), tf(bx, 23.9, zA + 0.15));
    b.add('stoneShade', new THREE.CircleGeometry(4.8, 20, 0, Math.PI), tf(bx, 23.9, zA + 0.24));
    addRelief(b, sub(null, bx, 23.9, zA + 0.4, 0, 0, 0, 0.9, 0.9, 0.6), 7);
    b.span('stone', bx - 2.3, bx + 2.3, F.atticTop, F.atticTop + 1.6, zA - 3.2, zA + 0.3);
    addGildedGroup(b, sub(null, bx, F.atticTop + 1.6, zA - 1.4), { mirror: s });
  }
  // Crête dorée continue au-dessus de la corniche.
  const pal = palmetteGeometry(0.85);
  b.span('gold', -ai, ai, F.atticTop, F.atticTop + 0.16, zF + 0.75, zF + 0.95);
  rowAlong(b, 'gold', pal, 2 * ai, 0.9, sub(null, 0, F.atticTop, zF + 0.72));
  for (const s of [-1, 1]) {
    const cx = (s * (ai + half)) / 2;
    b.span('gold', cx - (half - ai) / 2, cx + (half - ai) / 2, F.atticTop, F.atticTop + 0.16, zA + 0.75, zA + 0.95);
    rowAlong(b, 'gold', pal, half - ai, 0.9, sub(null, cx, F.atticTop, zA + 0.72));
    rowAlong(b, 'gold', pal, zA - F.zBack, 0.9, sub(null, s * (half + 0.55), F.atticTop, (zA + F.zBack) / 2, 0, (s * Math.PI) / 2, 0));
  }
  // Toit du grand foyer derrière l'attique.
  b.add('zinc', hipRoofGeometry(60, 16, 3.2, 3.5), tf(0, F.atticTop, 65.2));
  b.span('zinc', -3.5, 3.5, F.atticTop + 3.2, F.atticTop + 4.6, 63.6, 66.8);

  // --- Retours latéraux du corps de façade.
  for (const s of [-1, 1]) {
    for (const z of [60.2, 66.6, 73.0]) {
      const P = sub(null, s * half, 0, z, 0, (s * Math.PI) / 2, 0);
      windowOn(b, P, { w: 2.5, h: 5.8, y: F.podium + 0.3, arch: true });
      windowOn(b, P, { w: 2.3, h: 5.0, y: 11.2, pediment: true });
      windowOn(b, P, { w: 1.7, h: 1.8, y: 25.8 });
    }
    b.span('stone', s > 0 ? half : -half - 0.35, s > 0 ? half + 0.35 : -half, gTop, F.groundTop, F.zBack, zA);
  }
}

// Inscriptions de la frise (texte du monument, dessiné dans une CanvasTexture).
export function buildInscriptions() {
  const group = new THREE.Group();
  const make = (text, w, x, z) => {
    const c = document.createElement('canvas');
    c.width = Math.round(w * 100);
    c.height = 72;
    const g = c.getContext('2d');
    g.clearRect(0, 0, c.width, c.height);
    g.font = '600 52px Georgia, "Times New Roman", serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.letterSpacing = '16px';
    g.lineWidth = 6;
    g.strokeStyle = 'rgba(80, 58, 20, 0.55)';
    g.strokeText(text, c.width / 2, c.height / 2 + 2, c.width - 40);
    g.fillStyle = '#f0c95c';
    g.fillText(text, c.width / 2, c.height / 2 + 2, c.width - 40);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    const mat = new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.25, roughness: 0.4, metalness: 0.2 });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.72), mat);
    mesh.position.set(x, 21.45, z);
    group.add(mesh);
    return mat;
  };
  const mats = [
    make('ACADÉMIE NATIONALE DE MUSIQUE', 26, 0, F.zFront + 0.57),
    make('CHORÉGRAPHIE', 9.5, -F.bays[3], F.zAvant + 0.57),
    make('POÉSIE LYRIQUE', 9.5, F.bays[3], F.zAvant + 0.57),
  ];
  group.userData.materials = mats;
  return group;
}
