// Lumières : ciel (HemisphereLight) + soleil avec ombres. La nuit, le « soleil » devient l'éclairage chaud
// de la façade depuis la place, et une lune bleutée éclaire les toits.
import * as THREE from 'three';

export function createLights(scene) {
  const hemi = new THREE.HemisphereLight('#d6e6ff', '#75694f', 1.15);
  const sun = new THREE.DirectionalLight('#fff0d8', 3.0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const cam = sun.shadow.camera;
  cam.left = -150;
  cam.right = 150;
  cam.top = 150;
  cam.bottom = -150;
  cam.near = 20;
  cam.far = 900;
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.05;
  sun.target.position.set(0, 0, 5);
  const moon = new THREE.DirectionalLight('#9db2ff', 0);
  moon.position.set(-260, 420, -320);
  // Lumière d'appoint sans ombre (rebond du ciel) pour que les faces à l'ombre restent lisibles.
  const fill = new THREE.DirectionalLight('#d9e4ff', 0.9);
  fill.position.set(260, 160, -240);
  scene.add(hemi, sun, sun.target, moon, fill);

  function setNight(night) {
    if (night) {
      hemi.color.set('#2c3a66');
      hemi.groundColor.set('#2a2016');
      hemi.intensity = 0.7;
      sun.color.set('#ffb36b');
      sun.intensity = 2.0;
      sun.position.set(25, 150, 320);
      moon.intensity = 0.45;
      fill.intensity = 0.12;
    } else {
      hemi.color.set('#d6e6ff');
      hemi.groundColor.set('#75694f');
      hemi.intensity = 1.3;
      sun.color.set('#fff0d8');
      sun.intensity = 2.8;
      sun.position.set(-210, 260, 300);
      moon.intensity = 0;
      fill.intensity = 0.9;
    }
  }
  return { hemi, sun, moon, fill, setNight };
}
