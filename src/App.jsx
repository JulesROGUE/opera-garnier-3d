// Monte la scène Three.js plein écran et sa petite surcouche HTML.
import { useCallback, useEffect, useRef, useState } from 'react';
import { createOperaScene } from './scene/index.js';
import Overlay from './ui/Overlay.jsx';
import { VIEWPOINTS, viewFromHash } from './viewpoints.js';
import { getThemeMode, setThemeMode } from './lib/theme.js';

// Jour par défaut ; nuit si ?theme=dark (captures) ou si l'utilisateur l'a choisie.
function initialNight() {
  const forced = new URLSearchParams(location.search).get('theme');
  const night = forced ? forced === 'dark' : getThemeMode() === 'dark';
  document.documentElement.dataset.theme = night ? 'dark' : 'light';
  return night;
}

export default function App() {
  const canvasRef = useRef(null);
  const apiRef = useRef(null);
  const [view, setView] = useState(viewFromHash);
  const [night, setNight] = useState(initialNight);
  const [touring, setTouring] = useState(false);

  useEffect(() => {
    const api = createOperaScene(canvasRef.current, {
      view: viewFromHash(),
      night: document.documentElement.dataset.theme === 'dark',
      onTourChange: setTouring,
    });
    apiRef.current = api;
    const onHash = () => {
      const v = viewFromHash();
      setView(v);
      api.goTo(v, true);
    };
    const onKey = (e) => {
      const entry = Object.entries(VIEWPOINTS).find(([, v]) => v.key === e.key);
      if (entry) {
        if (location.hash === `#${entry[0]}`) api.goTo(entry[0], true);
        else location.hash = entry[0];
      }
    };
    // La nuit suit data-theme (réglé par ?theme=dark ou par le bouton).
    const observer = new MutationObserver(() => {
      const n = document.documentElement.dataset.theme === 'dark';
      setNight(n);
      api.setNight(n);
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    window.addEventListener('hashchange', onHash);
    window.addEventListener('keydown', onKey);
    return () => {
      observer.disconnect();
      window.removeEventListener('hashchange', onHash);
      window.removeEventListener('keydown', onKey);
      api.dispose();
      apiRef.current = null;
    };
  }, []);

  const goView = useCallback((name) => {
    if (location.hash === `#${name}`) apiRef.current?.goTo(name, true);
    else location.hash = name;
  }, []);
  const toggleNight = useCallback(() => setThemeMode(night ? 'light' : 'dark'), [night]);
  const toggleTour = useCallback(() => apiRef.current?.toggleTour(), []);

  return (
    <div className="og-root">
      <canvas ref={canvasRef} aria-label="Palais Garnier en 3D" />
      <Overlay view={view} night={night} touring={touring} onView={goView} onNight={toggleNight} onTour={toggleTour} />
    </div>
  );
}
