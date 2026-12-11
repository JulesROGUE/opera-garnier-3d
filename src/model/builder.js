// Petit outil de fusion : chaque pièce est rangée par matériau puis toutes les pièces d'un même matériau
// sont fusionnées en un seul maillage (mergeGeometries) → quelques dizaines de draw calls pour tout le bâtiment.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const KEEP = ['position', 'normal', 'uv'];
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();

export function tf(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  _e.set(rx, ry, rz);
  _q.setFromEuler(_e);
  return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), _q.clone(), new THREE.Vector3(sx, sy, sz));
}

// Matrice enfant exprimée dans le repère d'un parent.
export function sub(parent, ...args) {
  const local = tf(...args);
  return parent ? parent.clone().multiply(local) : local;
}

export function prep(geometry) {
  const g = geometry.index ? geometry.toNonIndexed() : geometry.clone();
  for (const name of Object.keys(g.attributes)) if (!KEEP.includes(name)) g.deleteAttribute(name);
  if (!g.attributes.normal) g.computeVertexNormals();
  if (!g.attributes.uv) {
    g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
  }
  g.morphAttributes = {};
  g.clearGroups();
  return g;
}

// Fusionne une liste [geometry, matrix] en une seule géométrie (pièce réutilisable : colonne, statue…).
export function mergeParts(parts) {
  const list = parts.map(([geo, m]) => {
    const g = prep(geo);
    if (m) g.applyMatrix4(m);
    return g;
  });
  return mergeGeometries(list, false);
}

export class Builder {
  constructor() {
    this.buckets = new Map();
  }

  add(key, geometry, matrix) {
    const g = prep(geometry);
    if (matrix) g.applyMatrix4(matrix);
    if (!this.buckets.has(key)) this.buckets.set(key, []);
    this.buckets.get(key).push(g);
    return this;
  }

  // Boîte définie par ses bornes (x0..x1, y0..y1, z0..z1), dans le repère d'un parent éventuel.
  span(key, x0, x1, y0, y1, z0, z1, parent) {
    const w = Math.abs(x1 - x0);
    const h = Math.abs(y1 - y0);
    const d = Math.abs(z1 - z0);
    const m = sub(parent, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    return this.add(key, new THREE.BoxGeometry(w, h, d), m);
  }

  build(materials, { noCast = [], noReceive = [] } = {}) {
    const group = new THREE.Group();
    for (const [key, list] of this.buckets) {
      if (!list.length) continue;
      const geo = mergeGeometries(list, false);
      geo.computeBoundingSphere();
      const mesh = new THREE.Mesh(geo, materials[key]);
      mesh.name = key;
      mesh.castShadow = !noCast.includes(key);
      mesh.receiveShadow = !noReceive.includes(key);
      group.add(mesh);
    }
    this.buckets.clear();
    return group;
  }
}
