// Scène complète, rendue À LA DEMANDE : au chargement, sur 'change' des OrbitControls, au redimensionnement
// et pendant les courtes transitions de caméra. La visite (rotation lente) ne tourne que si on la lance.
import * as THREE from 'three';
import { createRenderer } from './renderer.js';
import { createCamera, createControls } from './camera.js';
import { createLights } from './lights.js';
import { createSky } from './sky.js';
import { buildGround } from './ground.js';
import { createMaterials, applyEnvironment, setMaterialsNight } from '../model/materials.js';
import { buildOpera } from '../model/index.js';
import { TOUR, VIEWPOINTS } from '../viewpoints.js';

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function createOperaScene(canvas, { view = 'facade', night = false, onTourChange = () => {} } = {}) {
  const host = canvas.parentElement;
  const renderer = createRenderer(canvas);
  const width = () => host.clientWidth || window.innerWidth;
  const height = () => host.clientHeight || window.innerHeight;
  renderer.setSize(width(), height(), false);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog('#c8d8e5', 380, 1700);
  const camera = createCamera(width() / height());
  const controls = createControls(camera, canvas);

  const materials = createMaterials();
  applyEnvironment(renderer, materials);
  const lights = createLights(scene);
  const sky = createSky();
  scene.add(sky.group);
  scene.add(buildGround(materials));
  const opera = buildOpera(materials);
  scene.add(opera);

  let pending = 0;
  const renderNow = () => {
    pending = 0;
    renderer.render(scene, camera);
  };
  const requestRender = () => {
    if (!pending) pending = requestAnimationFrame(renderNow);
  };
  controls.addEventListener('change', requestRender);

  function applyNight(n) {
    sky.setNight(n, scene);
    lights.setNight(n);
    setMaterialsNight(materials, n);
    materials.blocks.emissiveIntensity = n ? 1.1 : 0;
    materials.blocks.color.set(n ? '#8a8494' : '#ffffff');
    materials.foliage.color.set(n ? '#2c3d2a' : '#5f8a45');
    for (const m of opera.userData.inscriptions) m.emissive?.set(n ? '#5a3c00' : '#000000');
    renderer.toneMappingExposure = n ? 1.15 : 1.0;
  }

  function setView(name) {
    const v = VIEWPOINTS[name] || VIEWPOINTS.facade;
    camera.position.set(...v.position);
    controls.target.set(...v.target);
    camera.fov = v.fov ?? 38;
    camera.updateProjectionMatrix();
    controls.update();
  }

  // Transition de caméra (1,2 s) qui s'arrête seule.
  let tween = 0;
  function goTo(name, animate = true) {
    stopTour();
    cancelAnimationFrame(tween);
    const v = VIEWPOINTS[name];
    if (!v) return;
    if (!animate) {
      setView(name);
      requestRender();
      return;
    }
    const p0 = camera.position.clone();
    const t0 = controls.target.clone();
    const p1 = new THREE.Vector3(...v.position);
    const t1 = new THREE.Vector3(...v.target);
    const f0 = camera.fov;
    const f1 = v.fov ?? 38;
    const start = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - start) / 1200);
      const e = ease(k);
      camera.position.lerpVectors(p0, p1, e);
      controls.target.lerpVectors(t0, t1, e);
      camera.fov = f0 + (f1 - f0) * e;
      camera.updateProjectionMatrix();
      controls.update();
      requestRender();
      tween = k < 1 ? requestAnimationFrame(step) : 0;
    };
    tween = requestAnimationFrame(step);
  }

  // Visite guidée : rotation lente, désactivée par défaut.
  let tour = 0;
  let angle = 0;
  let last = 0;
  function startTour() {
    cancelAnimationFrame(tween);
    const dx = camera.position.x - TOUR.target[0];
    const dz = camera.position.z - TOUR.target[2];
    angle = Math.atan2(dz, dx);
    last = performance.now();
    const step = (now) => {
      angle += ((now - last) / 1000) * TOUR.speed;
      last = now;
      camera.position.set(TOUR.target[0] + Math.cos(angle) * TOUR.radius, TOUR.height, TOUR.target[2] + Math.sin(angle) * TOUR.radius);
      controls.target.set(...TOUR.target);
      controls.update();
      requestRender();
      tour = requestAnimationFrame(step);
    };
    tour = requestAnimationFrame(step);
    onTourChange(true);
  }
  function stopTour() {
    if (!tour) return;
    cancelAnimationFrame(tour);
    tour = 0;
    onTourChange(false);
  }
  controls.addEventListener('start', () => {
    stopTour();
    cancelAnimationFrame(tween);
  });

  const resize = () => {
    renderer.setSize(width(), height(), false);
    camera.aspect = width() / height();
    camera.updateProjectionMatrix();
    renderNow();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(host);

  // Première image complète, tout de suite.
  applyNight(night);
  setView(view);
  renderNow();

  return {
    goTo,
    setNight(n) {
      applyNight(n);
      requestRender();
    },
    toggleTour() {
      if (tour) stopTour();
      else startTour();
    },
    dispose() {
      stopTour();
      cancelAnimationFrame(tween);
      cancelAnimationFrame(pending);
      ro.disconnect();
      controls.dispose();
      renderer.dispose();
    },
  };
}
