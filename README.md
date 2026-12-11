<p align="center">
  <img src="docs/banner.png" alt="Opéra Garnier 3D — le Palais Garnier reproduit en 3D uniquement en code" width="100%">
</p>

<p align="center">
  <a href="https://github.com/JulesROGUE/opera-garnier-3d/releases/latest"><img src="https://img.shields.io/github/v/release/JulesROGUE/opera-garnier-3d?label=version&color=6750A4" alt="Version"></a>
  <img src="https://img.shields.io/badge/Windows%20%C2%B7%20Linux-desktop-2ea44f" alt="Windows · Linux">
  <img src="https://img.shields.io/badge/Three.js%20%2B%20Electron-0.187.0-000000?logo=threedotjs" alt="Three.js + Electron">
  <img src="https://img.shields.io/badge/licence-MIT-f2cf73" alt="Licence MIT">
</p>

<p align="center"><b>Le Palais Garnier, modélisé de A à Z en code : façade, loggia, coupole de cuivre, Apollon à la lyre… de jour comme de nuit.</b></p>

<p align="center"><a href="https://github.com/JulesROGUE/opera-garnier-3d/releases/latest"><b>⬇️ Télécharger (Windows / Linux)</b></a></p>

---

## L'idée

Le défi : reproduire l'opéra de Paris **uniquement avec du code**, avec l'aide de l'IA. Aucun modèle 3D, aucune texture, aucune image téléchargée : chaque colonne, chaque arcade, la coupole, les statues et même les immeubles haussmanniens autour sont construits avec des géométries Three.js (Box, Cylinder, Lathe, Extrude, Tube…) et quelques `CanvasTexture` dessinées à la volée.

Pour rester fidèle, le modèle a été **calé sur des images de référence réelles** (photos et dessins d'architecture de Wikimedia Commons) : proportions des étages mesurées sur la coupe de la façade, largeur des pavillons et hauteur du pignon relevées sur la coupe transversale, puis comparaison capture par capture avec des photos prises sous le même angle.

C'est une reproduction **stylisée** : on reconnaît le monument au premier coup d'œil, mais les sculptures sont simplifiées en silhouettes.

## Aperçu

<p>
  <img src="docs/screenshots/facade.png" alt="La façade principale vue depuis l'avenue de l'Opéra" width="49%">
  <img src="docs/screenshots/nuit.png" alt="La façade de nuit, éclairée depuis la place" width="49%">
</p>
<p>
  <img src="docs/screenshots/ouest.png" alt="Le pavillon de l'Empereur et sa double rampe" width="49%">
  <img src="docs/screenshots/toits.png" alt="Vue plongeante depuis le nord-est sur la cage de scène" width="49%">
</p>
<p>
  <img src="docs/screenshots/coupole.png" alt="La coupole de cuivre, sa couronne et Apollon à la lyre" width="49%">
</p>

## Références visuelles

Ces images ont servi uniquement à mesurer et à comparer ; elles **ne sont pas redistribuées** dans ce dépôt ni dans l'application.

| Image (Wikimedia Commons) | Ce qu'on en a tiré |
| --- | --- |
| [Façade principale](https://commons.wikimedia.org/wiki/File:Facade_opera_Garnier.jpg) | Rapport largeur / hauteur (≈ 2,45), 7 travées, 16 grandes colonnes couplées, 7 oculi à bustes, groupes dorés, coupole visible juste au-dessus de l'attique et Apollon au faîte du pignon |
| [Coupe de la façade (Steinhauser, 1969)](https://commons.wikimedia.org/wiki/File:Palais_Garnier_transverse_section_at_the_portico_and_loggia_-_Steinhauser_1969_plate18.jpg) | Hauteurs des niveaux : rez-de-chaussée ≈ 9,3 m, loggia ≈ 12,6 m, attique ≈ 9,8 m (sommet ≈ 31,7 m), toit derrière l'attique |
| [Coupe transversale salle / pavillons (Mead, 1991)](https://commons.wikimedia.org/wiki/File:Palais_Garnier_transverse_section_at_the_auditorium_and_pavilions_-_Mead_1991_p102.jpg) | Pavillons (corniche ≈ 21 m, coupole de 13,5 m), galeries latérales ≈ 25 m, pignon de la cage de scène (≈ 45 → 56 m), Pégases, coupole de la salle |
| [Plan d'ensemble (Nuitter, 1875)](https://commons.wikimedia.org/wiki/File:Palais_Garnier_plan_d%27ensemble_-_Nuitter_1875_p196_-_Google_Books.jpg) | Implantation : corps de 70 m, pavillons à rotonde centrés sur la salle, position de la cage de scène et du bloc arrière |
| [Flanc ouest (2014)](https://commons.wikimedia.org/wiki/File:Fa%C3%A7ade_Ouest_de_l%27Op%C3%A9ra_Garnier_%282014%29.jpg) | Pavillon de l'Empereur : rotonde, double rampe à balustres, colonnes rostrales, coupole côtelée ; rythme des fenêtres latérales |
| [Vue depuis les Galeries Lafayette](https://commons.wikimedia.org/wiki/File:Op%C3%A9ra_Garnier_from_Galeries_Lafayette.jpg) | Pignon nord, pinacles d'angle, buste au faîte, toits en zinc et souches de cheminée, immeubles haussmanniens autour |
| [Coupole et Apollon](https://commons.wikimedia.org/wiki/File:Paris_Opera_Garnier_roof.jpg) | Côtes de la coupole, lucarnes ovales à cadres sculptés, couronne, lyre dorée d'Apollon, couleurs du cuivre et du bronze |

## Ce qui est modélisé

| Élément | Construction | Dimensions retenues |
| --- | --- | --- |
| Façade principale | 7 arcades (Shape extrudée), 16 colonnes corinthiennes (Lathe fusionnés), 14 colonnettes de marbre rosé, 7 oculi à bustes, balustrades | 70,2 m de large, ≈ 32 m de haut |
| Attique et avant-corps | Frontons cintrés sculptés, masques et guirlandes dorés, crête de palmettes, inscriptions en `CanvasTexture` | Attique de 22,6 à 31,2 m |
| Groupes dorés | L'Harmonie et La Poésie : Renommées ailées stylisées (Lathe, Extrude) | 7,5 m |
| Coupole de la salle | Calotte en Lathe, 16 côtes en TubeGeometry, 8 lucarnes ovales, pots à feu et couronne dorée | Ø ≈ 35 m, calotte jusqu'à ≈ 47,5 m |
| Cage de scène | Murs, pignons extrudés, toit à deux pans, oculi, pinacles, buste de Minerve | 54 × 34 m, faîte à 56 m |
| Apollon à la lyre | Figure stylisée en bronze, lyre dorée en TubeGeometry | Groupe de 7,5 m au-dessus du faîte |
| Pégases | Chevaux ailés cabrés aux extrémités du pignon sud | Socles à 45 m |
| Pavillons | Rotondes, colonnes, coupoles côtelées à lanternes ; rampes et colonnes rostrales (ouest), obélisques (est) | Jusqu'à 101,2 m de large, coupoles de 13,8 m |
| Bloc arrière | Mansardes en zinc, 20 souches de cheminée, fenêtres | ≈ 35 m de profondeur |
| Quartier | Place, boulevards plantés (InstancedMesh), îlots haussmanniens à façades dessinées en `CanvasTexture`, candélabres | ≈ 1,2 km de côté |

Toutes les pièces d'un même matériau sont fusionnées (`mergeGeometries`) : quelques dizaines de draw calls pour toute la scène. Le rendu se fait **à la demande** (au chargement, quand on bouge la caméra, pendant les transitions) : aucune boucle d'animation permanente.

## Commandes

| Action | Souris / clavier |
| --- | --- |
| Tourner autour du monument | Glisser avec le clic gauche |
| Zoomer | Molette |
| Déplacer la vue | Glisser avec le clic droit |
| Points de vue | Touches **1** Façade · **2** Ouest · **3** Toits · **4** Coupole (ou les boutons en bas) |
| Jour / nuit | Bouton « Nuit » / « Jour » |
| Visite | Bouton « Visite » : rotation lente autour de l'opéra (un clic dans la scène l'arrête) |

Les points de vue s'ouvrent aussi par l'adresse : `#facade`, `#ouest`, `#toits`, `#coupole`.

## Installation

Télécharge la dernière version sur la page [Releases](https://github.com/JulesROGUE/opera-garnier-3d/releases/latest).

- **Windows** : l'exécutable portable `…-portable.exe` se lance directement, sans installation. L'exécutable n'étant pas signé, Windows SmartScreen peut afficher un avertissement : clique sur « Informations complémentaires » puis « Exécuter quand même ».
- **Linux** : l'`AppImage` (rends-la exécutable avec `chmod +x`, puis lance-la) ou le paquet `.deb` (`sudo apt install ./fichier.deb`).

## Développement

```bash
npm install
npm start        # build Vite + lancement Electron
npm run dist     # exécutables dans release/
```

| Outil | Rôle |
| --- | --- |
| [Three.js](https://threejs.org) 0.187.0 | Rendu WebGL, géométries, OrbitControls |
| Electron | Application de bureau Windows / Linux |
| Vite + React | Build et petite surcouche HTML |
| GitHub Actions | Compilation des exécutables à chaque tag |

Structure : `src/scene/` (moteur, caméra, lumières, ciel, sol et quartier), `src/model/` (une partie du bâtiment par fichier, et `dimensions.js` qui cite les références), `src/ui/` (surcouche), `src/viewpoints.js`.

## Sources

- [Palais Garnier — Wikipédia (en)](https://en.wikipedia.org/wiki/Palais_Garnier) : 154,9 m de long, 70,2 m / 101,2 m de large, 56 m au faîte de la cage de scène, 32 m au sommet de la façade, 1 979 places, inauguration le 5 janvier 1875 (d'après Nuitter, 1875)
- [Opéra Garnier — Wikipédia (fr)](https://fr.wikipedia.org/wiki/Op%C3%A9ra_Garnier) : groupes dorés de Gumery et groupe d'Apollon de Millet (7,50 m), coupole de la rotonde des Abonnés, matériaux et couleurs
- [Opéra de Paris — Structurae](https://structurae.net/fr/ouvrages/opera-de-paris) : dimensions de la salle et de la scène
- Dessins et photos de Wikimedia Commons listés dans « Références visuelles »

## Licence

Code sous licence **MIT** © Jules ROGUE. Police Roboto sous licence SIL Open Font License.

Reproduction 3D **stylisée et non officielle**, réalisée avec l'aide de l'IA à partir de sources publiques : ce projet n'a aucun lien avec l'Opéra national de Paris ni avec le gestionnaire du Palais Garnier.
