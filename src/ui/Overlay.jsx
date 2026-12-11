// Surcouche : carte d'identité du monument, barre des points de vue / jour-nuit / visite, aide discrète.
import { VIEWPOINTS } from '../viewpoints.js';
import './overlay.css';

const FIGURES = [
  { value: '154,9 m', label: 'de long' },
  { value: '56 m', label: 'au faîte de la scène' },
  { value: '1 979', label: 'places' },
  { value: '7,5 m', label: "groupe d'Apollon" },
];

export default function Overlay({ view, night, touring, onView, onNight, onTour }) {
  return (
    <div className="og-overlay">
      <section className="og-card" aria-label="Palais Garnier">
        <p className="og-kicker">Paris 9ᵉ · France</p>
        <h1 className="og-title">Palais Garnier</h1>
        <p className="og-sub">Charles Garnier · inauguré le 5 janvier 1875</p>
        <dl className="og-stats">
          {FIGURES.map((f) => (
            <div key={f.label}>
              <dt>{f.value}</dt>
              <dd>{f.label}</dd>
            </div>
          ))}
        </dl>
        <p className="og-note">Reproduction stylisée, modélisée uniquement en code</p>
      </section>

      <nav className="og-bar" aria-label="Commandes">
        {Object.entries(VIEWPOINTS).map(([name, v]) => (
          <button key={name} type="button" className={`og-btn${view === name ? ' is-active' : ''}`} onClick={() => onView(name)} title={`Touche ${v.key}`}>
            <span className="og-key">{v.key}</span>
            {v.label}
          </button>
        ))}
        <span className="og-sep" />
        <button type="button" className="og-btn" onClick={onNight} title="Changer d'ambiance">
          <span className="material-symbols-outlined">{night ? 'light_mode' : 'dark_mode'}</span>
          {night ? 'Jour' : 'Nuit'}
        </button>
        <button type="button" className={`og-btn${touring ? ' is-active' : ''}`} onClick={onTour} title="Rotation lente autour du monument">
          <span className="material-symbols-outlined">{touring ? 'pause' : '360'}</span>
          Visite
        </button>
      </nav>

      <p className="og-help">Glisser : tourner · Molette : zoomer · Clic droit : déplacer</p>
    </div>
  );
}
