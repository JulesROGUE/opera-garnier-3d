// Points de vue nommés, proches des angles des photos de référence :
// façade (place de l'Opéra, au téléobjectif), ouest (pavillon de l'Empereur), toits (depuis le nord-est, comme la vue
// prise des Galeries Lafayette) et coupole (depuis la terrasse de la façade).
export const VIEWPOINTS = {
  facade: { label: 'Façade', key: '1', position: [0, 6, 262], target: [0, 24, 40], fov: 28 },
  ouest: { label: 'Ouest', key: '2', position: [-112, 3, 12], target: [-40, 19, 4], fov: 55 },
  toits: { label: 'Toits', key: '3', position: [108, 62, -164], target: [0, 30, -6], fov: 38 },
  coupole: { label: 'Coupole', key: '4', position: [40, 42, 74], target: [6, 47, 0], fov: 38 },
};

export const DEFAULT_VIEW = 'facade';

export function viewFromHash() {
  const name = decodeURIComponent(location.hash.replace('#', ''));
  return VIEWPOINTS[name] ? name : DEFAULT_VIEW;
}

// Visite : tour lent autour du monument (lancée par un bouton).
export const TOUR = { target: [0, 26, 0], radius: 205, height: 58, speed: 0.11 };
