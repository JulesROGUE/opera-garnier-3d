// Dimensions du Palais Garnier, 1 unité = 1 mètre.
// Repère : x vers l'est, y vers le haut, z vers le sud (la façade principale regarde la place de l'Opéra, +z).
//
// Sources :
// - Wikipédia (en), « Palais Garnier », d'après Nuitter (1875) : longueur 154,9 m ; largeur 70,2 m aux galeries
//   latérales et 101,2 m aux pavillons ; 56 m du sol au faîte de la cage de scène ; 32 m au sommet de la façade.
// - Wikipédia (fr), « Opéra Garnier » : groupes dorés de Gumery et groupe d'Apollon de Millet, 7,50 m chacun ;
//   coupole de la rotonde des Abonnés, 13,5 à 14 m ; salle de 31 m de large ; inauguration le 5 janvier 1875.
// - Wikimedia Commons : coupe de la façade (Steinhauser, 1969), coupe transversale salle/pavillons (Mead, 1991),
//   plan d'ensemble (Nuitter, 1875). Les hauteurs intermédiaires ci-dessous ont été mesurées sur ces dessins
//   et recalées sur les photos (façade, flanc ouest, toits).

export const OPERA = {
  length: 154.9,
  bodyHalf: 35.1, // 70,2 m
  pavilionHalf: 50.6, // 101,2 m
  front: 77.5, // nu de la façade centrale
  back: -77.4,
};

export const FACADE = {
  zFront: 77.5,
  zAvant: 79.0, // avant-corps en saillie de 1,5 m
  zBack: 56.5,
  avantInner: 20.6, // les avant-corps vont de ±20,6 à ±35,1
  podium: 1.4, // perron
  groundTop: 9.6, // rez-de-chaussée à arcades (≈ 9,3 m sur la coupe)
  colBase: 10.6,
  colTop: 20.4,
  entTop: 22.6, // haut de l'entablement de la loggia
  atticTop: 31.2, // attique (≈ 31,7 m sur la coupe, 32 m avec la crête dorée)
  crest: 32.0,
  pairs: [4.44, 13.32, 22.2, 33.4], // axes des paires de grandes colonnes (16 colonnes)
  bays: [0, 8.88, 17.76, 27.8], // axes des 7 travées
  archHalf: 2.3,
  archSpring: 6.0,
  groupHeight: 7.5, // L'Harmonie et La Poésie
};

export const AUDITORIUM = {
  z: 10, // centre de la salle et de la coupole (≈ 67 m derrière la façade)
  drumBase: 33, // socle carré de la coupole
  domeBase: 36.5, // tambour à anneau doré
  domeRadius: 17.5, // ≈ 35 m : salle de 31 m + épaisseur ; calé sur la photo de façade (coupole ≈ 0,74 × le pignon)
  domeRise: 11, // calotte jusqu'à ≈ 47,5 m
  crownTop: 53.5, // couronne juste sous le socle d'Apollon, comme sur la photo de façade
};

export const STAGE = {
  halfW: 27, // cage de scène ≈ 54 m (mur nord de 52 m + corniches)
  zSouth: -8,
  zNorth: -42,
  eaves: 45,
  apex: 56, // 56 m au faîte
  apolloHeight: 7.5,
};

export const PAVILION = {
  x0: 35.1,
  x1: 43,
  zMin: -12,
  zMax: 24,
  zc: 6,
  rotundaR: 7.6, // la rotonde atteint ±50,6 m
  cornice: 21,
  domeR: 6.9, // coupole de 13,5 à 14 m
  domeBase: 25,
  domeRise: 7.5,
};

export const BACK = { halfW: 33, zFront: -42, zBack: -77.4, cornice: 22, roofTop: 27.5 };
