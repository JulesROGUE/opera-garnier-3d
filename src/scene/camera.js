// Caméra et OrbitControls bornés : jamais sous le sol, distances minimale et maximale.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export function createCamera(aspect) {
  return new THREE.PerspectiveCamera(38, aspect, 0.5, 6000);
}

export function createControls(camera, dom) {
  const controls = new OrbitControls(camera, dom);
  controls.enableDamping = false; // rendu à la demande : pas de boucle permanente
  controls.minDistance = 14;
  controls.maxDistance = 700;
  controls.maxPolarAngle = Math.PI * 0.6; // on peut regarder vers le haut ; le garde-fou ci-dessous garde la caméra au-dessus du sol
  controls.zoomSpeed = 1.1;
  controls.rotateSpeed = 0.7;
  controls.screenSpacePanning = true;
  controls.target.set(0, 24, 20);

  // Garde-fous : la cible reste près du bâtiment, la caméra au-dessus du sol.
  const clamp = () => {
    const t = controls.target;
    t.x = THREE.MathUtils.clamp(t.x, -320, 320);
    t.y = THREE.MathUtils.clamp(t.y, 0, 90);
    t.z = THREE.MathUtils.clamp(t.z, -320, 320);
    if (camera.position.y < 2) camera.position.y = 2;
  };
  controls.addEventListener('change', clamp);
  return controls;
}
