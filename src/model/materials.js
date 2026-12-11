// Matériaux : couleurs relevées sur les photos de référence (pierre blonde d'Euville, cuivre vert-de-gris,
// dorures, zinc, bronze). Les matériaux « nuit » ne changent que l'émission (fenêtres, lampes, dorures).
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const std = (o) => new THREE.MeshStandardMaterial(o);

export function createMaterials() {
  const m = {
    stone: std({ color: '#d9cdb2', roughness: 0.9 }),
    stoneShade: std({ color: '#c2b498', roughness: 0.92 }),
    stoneLight: std({ color: '#ebe4d4', roughness: 0.85 }),
    stoneDark: std({ color: '#6f6556', roughness: 0.95 }),
    marble: std({ color: '#c79a8e', roughness: 0.4 }),
    marbleGreen: std({ color: '#5f7d6c', roughness: 0.4 }),
    gold: std({ color: '#e2b13c', metalness: 0.9, roughness: 0.3, emissive: '#000000' }),
    bronze: std({ color: '#5a8a7a', metalness: 0.55, roughness: 0.5 }),
    copper: std({ color: '#5fa894', metalness: 0.3, roughness: 0.55 }),
    copperRib: std({ color: '#7fc2ad', metalness: 0.3, roughness: 0.5 }),
    zinc: std({ color: '#56616c', metalness: 0.1, roughness: 0.75 }),
    terrace: std({ color: '#a39b8d', roughness: 0.95 }),
    glass: std({ color: '#242c36', metalness: 0.5, roughness: 0.2, emissive: '#ffb45a', emissiveIntensity: 0 }),
    iron: std({ color: '#26282c', metalness: 0.6, roughness: 0.45 }),
    lamp: std({ color: '#f4efe2', roughness: 0.3, emissive: '#ffd690', emissiveIntensity: 0 }),
    paving: std({ color: '#cdc4b4', roughness: 0.95 }),
    pavingDark: std({ color: '#a9a296', roughness: 0.95 }),
    asphalt: std({ color: '#5d6066', roughness: 0.98 }),
    marking: std({ color: '#e9e7e0', roughness: 0.9 }),
    trunk: std({ color: '#5a4636', roughness: 1 }),
    foliage: std({ color: '#5f8a45', roughness: 0.95 }),
  };
  return m;
}

// Carte d'environnement générée en code (aucun fichier) pour que les métaux (or, cuivre, bronze) aient des reflets.
export function applyEnvironment(renderer, materials) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  for (const key of ['gold', 'bronze', 'copper', 'copperRib', 'zinc', 'glass', 'iron', 'marble']) {
    materials[key].envMap = env;
    materials[key].needsUpdate = true;
  }
  return env;
}

export function setMaterialsNight(m, night) {
  m.glass.emissiveIntensity = night ? 1.0 : 0;
  m.glass.emissive.set('#ffa94d');
  m.glass.color.set(night ? '#2a1d12' : '#242c36');
  m.lamp.emissiveIntensity = night ? 3 : 0;
  m.gold.emissive.set(night ? '#6b4600' : '#000000');
  for (const key of ['gold', 'bronze', 'copper', 'copperRib', 'zinc', 'glass', 'iron', 'marble']) {
    m[key].envMapIntensity = night ? 0.18 : 1;
  }
}
