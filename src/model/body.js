// Corps du bâtiment : avant-corps du grand escalier, corps de la salle, galeries latérales, bloc de l'administration.
import { AUDITORIUM, BACK, FACADE, OPERA, STAGE } from './dimensions.js';
import { sub, tf } from './builder.js';
import { balustrade, hipRoofGeometry, windowOn } from './parts.js';

const half = OPERA.bodyHalf;
const CORNICE = 25;

// Façade latérale (x = ±35,1) : arcades au rez-de-chaussée, fenêtres à fronton, mezzanine, pilastres, corniche.
function lateralFacade(b, s, zs, { cornice = CORNICE } = {}) {
  const x = s * half;
  for (const z of zs) {
    const P = sub(null, x, 0, z, 0, (s * Math.PI) / 2, 0);
    windowOn(b, P, { w: 2.4, h: 5.6, y: 1.4, arch: true });
    windowOn(b, P, { w: 2.2, h: 4.6, y: 11.0, pediment: true });
    windowOn(b, P, { w: 1.6, h: 1.6, y: cornice - 4.4 });
  }
  const z0 = Math.min(...zs) - 3.25;
  const z1 = Math.max(...zs) + 3.25;
  const xo = s > 0 ? [half, half + 0.4] : [-half - 0.4, -half];
  b.span('stone', xo[0], xo[1], 8.8, 9.5, z0, z1);
  b.span('stone', s > 0 ? half : -half - 0.8, s > 0 ? half + 0.8 : -half, cornice - 0.8, cornice, z0, z1);
  for (let i = 0; i <= zs.length; i++) {
    const z = Math.min(...zs) - 3.25 + i * 6.5;
    b.span('stoneShade', xo[0], xo[1], 9.5, cornice - 0.8, z - 0.55, z + 0.55);
  }
}

export function buildBody(b) {
  // Corps du grand escalier et du foyer (entre la façade et la salle).
  b.span('stone', -half, half, 0, CORNICE, 24, FACADE.zBack);
  b.span('terrace', -half + 0.5, half - 0.5, CORNICE, CORNICE + 0.15, 24, FACADE.zBack);
  b.add('zinc', hipRoofGeometry(44, 28, 6.4, 9.5), tf(0, CORNICE + 0.15, 40.5));
  b.span('glass', -5, 5, CORNICE + 6.5, CORNICE + 8, 35, 46);
  b.add('zinc', hipRoofGeometry(11, 12.5, 1.4, 4), tf(0, CORNICE + 8, 40.5));
  for (const s of [-1, 1]) {
    lateralFacade(b, s, [27.5, 34, 40.5, 47, 53.5]);
    balustrade(b, 'stone', FACADE.zBack - 24, 1.2, sub(null, s * (half + 0.2), CORNICE, (24 + FACADE.zBack) / 2, 0, Math.PI / 2, 0));
  }

  // Corps de la salle, socle carré de la coupole.
  b.span('stone', -half, half, 0, CORNICE, STAGE.zSouth, 24);
  b.span('terrace', -half + 0.5, half - 0.5, CORNICE, CORNICE + 0.15, STAGE.zSouth, 24);
  b.span('stone', -20, 20, CORNICE, AUDITORIUM.drumBase, AUDITORIUM.z - 18, AUDITORIUM.z + 18.5);
  b.span('stone', -20.7, 20.7, AUDITORIUM.drumBase - 0.8, AUDITORIUM.drumBase, AUDITORIUM.z - 18.7, AUDITORIUM.z + 19.2);
  b.span('stoneShade', -20.15, 20.15, 29.6, 30.2, AUDITORIUM.z - 18.15, AUDITORIUM.z + 18.65);
  for (const s of [-1, 1]) {
    for (const z of [AUDITORIUM.z - 9, AUDITORIUM.z, AUDITORIUM.z + 9]) {
      windowOn(b, sub(null, s * 20, 0, z, 0, (s * Math.PI) / 2, 0), { w: 2.0, h: 2.6, y: 26.2, arch: true });
    }
    windowOn(b, sub(null, s * 9, 0, AUDITORIUM.z + 18.5), { w: 2.0, h: 2.6, y: 26.2, arch: true });
  }
  windowOn(b, sub(null, 0, 0, AUDITORIUM.z + 18.5), { w: 2.0, h: 2.6, y: 26.2, arch: true });

  // Galeries autour de la cage de scène.
  b.span('stone', -half, half, 0, CORNICE, STAGE.zNorth, STAGE.zSouth);
  b.span('terrace', -half + 0.5, half - 0.5, CORNICE, CORNICE + 0.15, STAGE.zNorth, STAGE.zSouth);
  for (const s of [-1, 1]) {
    lateralFacade(b, s, [-15.5, -22, -28.5, -35]);
    b.add('zinc', hipRoofGeometry(7.4, 33, 3, 2.2), tf(s * 31.3, CORNICE + 0.15, (STAGE.zNorth + STAGE.zSouth) / 2));
  }

  // Bloc de l'administration (arrière, côté boulevard Haussmann).
  const w = BACK.halfW;
  b.span('stone', -w, w, 0, BACK.cornice, -70, BACK.zFront);
  b.span('stone', -w, -11, 0, BACK.cornice, BACK.zBack, -70);
  b.span('stone', 11, w, 0, BACK.cornice, BACK.zBack, -70);
  b.span('stone', -w - 0.7, w + 0.7, BACK.cornice, BACK.cornice + 0.8, -70.7, BACK.zFront);
  for (const s of [-1, 1]) {
    b.span('stone', s > 0 ? 10.3 : -w - 0.7, s > 0 ? w + 0.7 : -10.3, BACK.cornice, BACK.cornice + 0.8, BACK.zBack - 0.7, -70);
    b.add('zinc', hipRoofGeometry(w - 11 + 1.2, 8.6, 4.6, 1.6), tf((s * (w + 11)) / 2, BACK.cornice + 0.8, -73.7));
  }
  b.add('zinc', hipRoofGeometry(2 * w + 1.2, 28.6, 4.8, 2.0), tf(0, BACK.cornice + 0.8, -56));
  // Souches de cheminée (une vingtaine sur les photos aériennes).
  for (let i = 0; i < 20; i++) {
    const side = i % 2 ? 1 : -1;
    const k = Math.floor(i / 2);
    const x = side * (4 + (k % 5) * 6.2);
    const z = k < 5 ? -46.5 : -65.5;
    b.span('stoneShade', x - 0.7, x + 0.7, BACK.cornice + 2, BACK.cornice + 7.2, z - 0.45, z + 0.45);
    b.span('stoneDark', x - 0.8, x + 0.8, BACK.cornice + 7.2, BACK.cornice + 7.5, z - 0.55, z + 0.55);
  }
  // Fenêtres de l'administration.
  const floors = [1.6, 6.4, 11.2, 15.8];
  for (const y of floors) {
    for (let x = -w + 3; x <= -12; x += 4.6) for (const s of [-1, 1]) windowOn(b, sub(null, s * x, 0, BACK.zBack, 0, Math.PI, 0), { w: 1.7, h: 3.0, y, frame: 0.25 });
    for (let x = -8; x <= 8; x += 4) windowOn(b, sub(null, x, 0, -70, 0, Math.PI, 0), { w: 1.7, h: 3.0, y, frame: 0.25 });
    for (let z = -46; z >= -75; z -= 4.6) for (const s of [-1, 1]) windowOn(b, sub(null, s * w, 0, z, 0, (s * Math.PI) / 2, 0), { w: 1.7, h: 3.0, y, frame: 0.25 });
  }
  for (const s of [-1, 1]) {
    b.span('stone', s > 0 ? w : -w - 0.4, s > 0 ? w + 0.4 : -w, 5.2, 5.6, BACK.zBack, BACK.zFront);
  }
  b.span('stone', -w, w, 5.2, 5.6, BACK.zBack - 0.4, BACK.zBack);

  // Petit retour entre le corps (±35,1) et le bloc arrière (±33).
  b.span('stone', -half, half, 0, CORNICE, BACK.zFront - 0.5, STAGE.zNorth);
}
