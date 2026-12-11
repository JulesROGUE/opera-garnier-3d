// Ciel en dégradé (shader), étoiles et lune pour la nuit.
import * as THREE from 'three';

const PALETTES = {
  day: { top: '#3f7fc8', horizon: '#cfe0ee', bottom: '#b9c3c9', fog: '#c8d8e5' },
  night: { top: '#060a1c', horizon: '#2b2c48', bottom: '#14141c', fog: '#1d2036' },
};

export function createSky() {
  const group = new THREE.Group();
  const uniforms = {
    top: { value: new THREE.Color() },
    horizon: { value: new THREE.Color() },
    bottom: { value: new THREE.Color() },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 top;
      uniform vec3 horizon;
      uniform vec3 bottom;
      varying vec3 vDir;
      void main() {
        float h = vDir.y;
        vec3 c = h > 0.0 ? mix(horizon, top, pow(clamp(h * 1.15, 0.0, 1.0), 0.55)) : mix(horizon, bottom, clamp(-h * 6.0, 0.0, 1.0));
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(2400, 32, 16), material);
  dome.renderOrder = -1;
  dome.frustumCulled = false;
  group.add(dome);

  // Étoiles.
  const count = 900;
  const pos = new Float32Array(count * 3);
  let seed = 17;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < count; i++) {
    const phi = rnd() * Math.PI * 2;
    const y = 0.08 + rnd() * 0.92;
    const r = Math.sqrt(1 - y * y);
    pos.set([Math.cos(phi) * r * 2200, y * 2200, Math.sin(phi) * r * 2200], i * 3);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: '#dfe6ff', size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.85 }));
  stars.frustumCulled = false;
  group.add(stars);

  // Lune.
  const moon = new THREE.Mesh(new THREE.SphereGeometry(38, 20, 14), new THREE.MeshBasicMaterial({ color: '#fff3d6', fog: false }));
  moon.position.set(-760, 820, -1300);
  group.add(moon);

  function setNight(night, scene) {
    const p = night ? PALETTES.night : PALETTES.day;
    uniforms.top.value.set(p.top);
    uniforms.horizon.value.set(p.horizon);
    uniforms.bottom.value.set(p.bottom);
    stars.visible = night;
    moon.visible = night;
    if (scene) {
      scene.fog.color.set(p.fog);
      scene.fog.near = night ? 260 : 380;
      scene.fog.far = night ? 1300 : 1700;
    }
  }
  return { group, setNight };
}
