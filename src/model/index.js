// Assemble le Palais Garnier : chaque partie remplit le même Builder, fusionné par matériau à la fin.
import { Builder } from './builder.js';
import { buildFacade, buildInscriptions } from './facade.js';
import { buildBody } from './body.js';
import { buildDome } from './dome.js';
import { buildFlytower } from './flytower.js';
import { buildPavilions } from './pavilions.js';

export function buildOpera(materials) {
  const b = new Builder();
  buildFacade(b);
  buildBody(b);
  buildDome(b);
  buildFlytower(b);
  buildPavilions(b);
  const group = b.build(materials, { noCast: ['glass', 'lamp'] });
  const inscriptions = buildInscriptions();
  group.add(inscriptions);
  group.userData.inscriptions = inscriptions.userData.materials;
  group.name = 'palais-garnier';
  return group;
}
